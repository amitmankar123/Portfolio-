/**
 * Lightweight WebGL2 fluid simulation (stable-fluids / Navier–Stokes on the GPU).
 * Inspired by Pavel Dobryakov's MIT-licensed WebGL-Fluid-Simulation, rewritten
 * and trimmed for a cursor effect.
 *
 * The canvas is drawn opaque and composited with CSS `mix-blend-mode`:
 *   dark theme  → `screen`   (black = no change, ink glows)
 *   light theme → `multiply` (white = no change, ink tints like watercolor)
 */

export type FluidConfig = {
  simResolution: number
  dyeResolution: number
  densityDissipation: number
  velocityDissipation: number
  pressure: number
  pressureIterations: number
  curl: number
  splatRadius: number
  splatForce: number
  maxDpr: number
}

const DEFAULTS: FluidConfig = {
  simResolution: 128,
  dyeResolution: 720,
  densityDissipation: 1.4,
  velocityDissipation: 0.6,
  pressure: 0.8,
  pressureIterations: 18,
  curl: 22,
  splatRadius: 0.22,
  splatForce: 5200,
  maxDpr: 1.5,
}

type RGB = [number, number, number]

type FBO = {
  texture: WebGLTexture
  fbo: WebGLFramebuffer
  width: number
  height: number
  texelX: number
  texelY: number
  attach: (id: number) => number
}
type DoubleFBO = { read: FBO; write: FBO; swap: () => void; width: number; height: number; texelX: number; texelY: number }

/* ------------------------------ shaders ------------------------------ */

const VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB;
out vec4 fragColor;
`

const CLEAR = HEAD + `
uniform sampler2D uTexture; uniform float value;
void main () { fragColor = value * texture(uTexture, vUv); }`

const SPLAT = HEAD + `
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`

const ADVECTION = HEAD + `
uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = texture(uSource, coord);
  float decay = 1.0 + dissipation * dt;
  fragColor = result / decay;
}`

const DIVERGENCE = HEAD + `
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`

const CURL = HEAD + `
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`

const VORTICITY = HEAD + `
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * dt;
  vel = clamp(vel, -1000.0, 1000.0);
  fragColor = vec4(vel, 0.0, 1.0);
}`

const PRESSURE = HEAD + `
uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float div = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}`

const GRADIENT = HEAD + `
uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}`

// uMode 0 = dark (glow on black, screen-blended), 1 = light (absorption on white, multiply-blended)
const DISPLAY = HEAD + `
uniform sampler2D uTexture; uniform float uMode;
void main () {
  vec3 c = texture(uTexture, vUv).rgb;
  c = 1.0 - exp(-c * 1.6); // soft tone-map so dense ink never clips harshly
  vec3 col = mix(c, 1.0 - c, uMode);
  fragColor = vec4(col, 1.0);
}`

/* ------------------------------ program ------------------------------ */

class Program {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation> = {}
  constructor(private gl: WebGL2RenderingContext, vs: WebGLShader, fsSource: string) {
    const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource)
    const p = gl.createProgram()!
    gl.attachShader(p, vs)
    gl.attachShader(p, fs)
    gl.bindAttribLocation(p, 0, 'aPosition')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link failed')
    this.program = p
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i)!.name
      this.uniforms[name] = gl.getUniformLocation(p, name)!
    }
  }
  bind() {
    this.gl.useProgram(this.program)
  }
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'compile failed')
  return s
}

/* ------------------------------ simulation ------------------------------ */

export class FluidSimulation {
  private gl: WebGL2RenderingContext
  private cfg: FluidConfig
  private progs!: Record<'clear' | 'splat' | 'advection' | 'divergence' | 'curl' | 'vorticity' | 'pressure' | 'gradient' | 'display', Program>
  private dye!: DoubleFBO
  private velocity!: DoubleFBO
  private divergence!: FBO
  private curlFbo!: FBO
  private pressureFbo!: DoubleFBO
  private raf = 0
  private last = performance.now()
  private running = false
  private idleSimTime = 0
  private pointer = { x: 0, y: 0, px: 0, py: 0, moved: false, down: false, init: false }
  private colors: RGB[] = [[0.5, 0.3, 1], [0, 0.9, 1], [1, 0.3, 0.6]]
  private mode = 0
  private colorIndex = 0
  private colorT = 0
  private disposers: (() => void)[] = []

  constructor(private canvas: HTMLCanvasElement, cfg: Partial<FluidConfig> = {}) {
    this.cfg = { ...DEFAULTS, ...cfg }
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    })
    if (!gl) throw new Error('WebGL2 not supported')
    this.gl = gl
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) {
      throw new Error('Float render targets not supported')
    }
    gl.getExtension('OES_texture_float_linear')
    this.init()
  }

  /** Theme palette (hex → rgb 0..1) and blend mode. */
  setTheme(colors: RGB[], mode: 'dark' | 'light') {
    this.colors = colors
    this.mode = mode === 'light' ? 1 : 0
    this.render()
  }

  private init() {
    const gl = this.gl
    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    this.progs = {
      clear: new Program(gl, vs, CLEAR),
      splat: new Program(gl, vs, SPLAT),
      advection: new Program(gl, vs, ADVECTION),
      divergence: new Program(gl, vs, DIVERGENCE),
      curl: new Program(gl, vs, CURL),
      vorticity: new Program(gl, vs, VORTICITY),
      pressure: new Program(gl, vs, PRESSURE),
      gradient: new Program(gl, vs, GRADIENT),
      display: new Program(gl, vs, DISPLAY),
    }
    // Full-screen quad
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const vb = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vb)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
    const ib = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(0)

    this.resizeCanvas()
    this.initFramebuffers()
    this.bindEvents()
  }

  private resolution(res: number) {
    const gl = this.gl
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight
    if (aspect < 1) aspect = 1 / aspect
    const min = Math.round(res)
    const max = Math.round(res * aspect)
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max }
  }

  private createFBO(w: number, h: number, filter: number): FBO {
    const gl = this.gl
    gl.activeTexture(gl.TEXTURE0)
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    const fbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelX: 1 / w,
      texelY: 1 / h,
      attach: (id: number) => {
        gl.activeTexture(gl.TEXTURE0 + id)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        return id
      },
    }
  }

  private createDoubleFBO(w: number, h: number, filter: number): DoubleFBO {
    let a = this.createFBO(w, h, filter)
    let b = this.createFBO(w, h, filter)
    return {
      width: w,
      height: h,
      texelX: 1 / w,
      texelY: 1 / h,
      get read() { return a },
      set read(v) { a = v },
      get write() { return b },
      set write(v) { b = v },
      swap() { const t = a; a = b; b = t },
    }
  }

  private initFramebuffers() {
    const gl = this.gl
    const sim = this.resolution(this.cfg.simResolution)
    const dye = this.resolution(this.cfg.dyeResolution)
    gl.disable(gl.BLEND)
    this.dye = this.createDoubleFBO(dye.width, dye.height, gl.LINEAR)
    this.velocity = this.createDoubleFBO(sim.width, sim.height, gl.LINEAR)
    this.divergence = this.createFBO(sim.width, sim.height, gl.NEAREST)
    this.curlFbo = this.createFBO(sim.width, sim.height, gl.NEAREST)
    this.pressureFbo = this.createDoubleFBO(sim.width, sim.height, gl.NEAREST)
  }

  private resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, this.cfg.maxDpr)
    const w = Math.floor(this.canvas.clientWidth * dpr)
    const h = Math.floor(this.canvas.clientHeight * dpr)
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
      return true
    }
    return false
  }

  private blit(target: FBO | null) {
    const gl = this.gl
    if (target) {
      gl.viewport(0, 0, target.width, target.height)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }

  /* ---------- input ---------- */

  private bindEvents() {
    const onMove = (e: PointerEvent) => {
      const p = this.pointer
      const x = e.clientX / window.innerWidth
      const y = 1 - e.clientY / window.innerHeight
      if (!p.init) {
        p.px = x
        p.py = y
        p.init = true
      }
      p.x = x
      p.y = y
      p.moved = true
      this.wake()
    }
    const onDown = (e: PointerEvent) => {
      this.burst(e.clientX, e.clientY)
    }
    let resizeTimer = 0
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (this.resizeCanvas()) {
          this.initFramebuffers()
          this.render() // a resized canvas is cleared to black, which would show in multiply mode
        }
      }, 150)
    }
    const onVisibility = () => {
      if (document.hidden) this.stop()
      else this.start()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    this.disposers.push(() => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      clearTimeout(resizeTimer)
    })
  }

  private nextColor(intensity: number): RGB {
    // Slowly cycle through the theme palette, blending between neighbours
    this.colorT += 0.02
    if (this.colorT >= 1) {
      this.colorT = 0
      this.colorIndex = (this.colorIndex + 1) % this.colors.length
    }
    const a = this.colors[this.colorIndex]
    const b = this.colors[(this.colorIndex + 1) % this.colors.length]
    const t = this.colorT
    const c: RGB = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    // In light mode we splat "absorption" (1 - color) so multiply-blend shows the pastel hue
    return this.mode === 1
      ? [(1 - c[0]) * intensity, (1 - c[1]) * intensity, (1 - c[2]) * intensity]
      : [c[0] * intensity, c[1] * intensity, c[2] * intensity]
  }

  private splat(x: number, y: number, dx: number, dy: number, color: RGB, radiusScale = 1) {
    const gl = this.gl
    const aspect = this.canvas.width / this.canvas.height
    let radius = (this.cfg.splatRadius * radiusScale) / 100
    if (aspect > 1) radius *= aspect
    const s = this.progs.splat
    s.bind()
    gl.uniform1i(s.uniforms.uTarget, this.velocity.read.attach(0))
    gl.uniform1f(s.uniforms.aspectRatio, aspect)
    gl.uniform2f(s.uniforms.point, x, y)
    gl.uniform3f(s.uniforms.color, dx, dy, 0)
    gl.uniform1f(s.uniforms.radius, radius)
    this.blit(this.velocity.write)
    this.velocity.swap()

    gl.uniform1i(s.uniforms.uTarget, this.dye.read.attach(0))
    gl.uniform3f(s.uniforms.color, color[0], color[1], color[2])
    this.blit(this.dye.write)
    this.dye.swap()
  }

  /** A strong radial splash (used on mouse down). Coordinates in CSS px. */
  burst(clientX: number, clientY: number) {
    const x = clientX / window.innerWidth
    const y = 1 - clientY / window.innerHeight
    const n = 8
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.3
      const f = 900 + Math.random() * 500
      this.splat(x, y, Math.cos(a) * f, Math.sin(a) * f, this.nextColor(this.mode ? 0.35 : 0.5), 1.1)
    }
    this.wake()
  }

  /** A few gentle random splats — an attention-grabbing intro. */
  intro() {
    for (let i = 0; i < 5; i++) {
      const x = 0.15 + Math.random() * 0.7
      const y = 0.25 + Math.random() * 0.5
      const a = Math.random() * Math.PI * 2
      this.splat(x, y, Math.cos(a) * 700, Math.sin(a) * 700, this.nextColor(this.mode ? 0.4 : 0.55), 1.6)
    }
    this.wake()
  }

  private applyInput() {
    const p = this.pointer
    if (!p.moved) return
    p.moved = false
    const aspect = this.canvas.width / this.canvas.height
    let dx = p.x - p.px
    let dy = p.y - p.py
    if (aspect < 1) dx *= aspect
    if (aspect > 1) dy /= aspect
    p.px = p.x
    p.py = p.y
    const speed = Math.hypot(dx, dy)
    if (speed < 0.00005) return
    const intensity = Math.min(0.12 + speed * 6, 0.32) * (this.mode ? 0.85 : 1)
    this.splat(p.x, p.y, dx * this.cfg.splatForce, dy * this.cfg.splatForce, this.nextColor(intensity))
  }

  /* ---------- simulation step ---------- */

  private step(dt: number) {
    const gl = this.gl
    const { progs: P, velocity, cfg } = this
    gl.disable(gl.BLEND)

    P.curl.bind()
    gl.uniform2f(P.curl.uniforms.texelSize, velocity.texelX, velocity.texelY)
    gl.uniform1i(P.curl.uniforms.uVelocity, velocity.read.attach(0))
    this.blit(this.curlFbo)

    P.vorticity.bind()
    gl.uniform2f(P.vorticity.uniforms.texelSize, velocity.texelX, velocity.texelY)
    gl.uniform1i(P.vorticity.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(P.vorticity.uniforms.uCurl, this.curlFbo.attach(1))
    gl.uniform1f(P.vorticity.uniforms.curl, cfg.curl)
    gl.uniform1f(P.vorticity.uniforms.dt, dt)
    this.blit(velocity.write)
    velocity.swap()

    P.divergence.bind()
    gl.uniform2f(P.divergence.uniforms.texelSize, velocity.texelX, velocity.texelY)
    gl.uniform1i(P.divergence.uniforms.uVelocity, velocity.read.attach(0))
    this.blit(this.divergence)

    P.clear.bind()
    gl.uniform1i(P.clear.uniforms.uTexture, this.pressureFbo.read.attach(0))
    gl.uniform1f(P.clear.uniforms.value, cfg.pressure)
    this.blit(this.pressureFbo.write)
    this.pressureFbo.swap()

    P.pressure.bind()
    gl.uniform2f(P.pressure.uniforms.texelSize, velocity.texelX, velocity.texelY)
    gl.uniform1i(P.pressure.uniforms.uDivergence, this.divergence.attach(0))
    for (let i = 0; i < cfg.pressureIterations; i++) {
      gl.uniform1i(P.pressure.uniforms.uPressure, this.pressureFbo.read.attach(1))
      this.blit(this.pressureFbo.write)
      this.pressureFbo.swap()
    }

    P.gradient.bind()
    gl.uniform2f(P.gradient.uniforms.texelSize, velocity.texelX, velocity.texelY)
    gl.uniform1i(P.gradient.uniforms.uPressure, this.pressureFbo.read.attach(0))
    gl.uniform1i(P.gradient.uniforms.uVelocity, velocity.read.attach(1))
    this.blit(velocity.write)
    velocity.swap()

    P.advection.bind()
    gl.uniform2f(P.advection.uniforms.texelSize, velocity.texelX, velocity.texelY)
    const vId = velocity.read.attach(0)
    gl.uniform1i(P.advection.uniforms.uVelocity, vId)
    gl.uniform1i(P.advection.uniforms.uSource, vId)
    gl.uniform1f(P.advection.uniforms.dt, dt)
    gl.uniform1f(P.advection.uniforms.dissipation, cfg.velocityDissipation)
    this.blit(velocity.write)
    velocity.swap()

    gl.uniform1i(P.advection.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(P.advection.uniforms.uSource, this.dye.read.attach(1))
    gl.uniform1f(P.advection.uniforms.dissipation, cfg.densityDissipation)
    this.blit(this.dye.write)
    this.dye.swap()
  }

  private render() {
    const gl = this.gl
    const d = this.progs.display
    d.bind()
    gl.uniform1i(d.uniforms.uTexture, this.dye.read.attach(0))
    gl.uniform1f(d.uniforms.uMode, this.mode)
    this.blit(null)
  }

  private loop = (now: number) => {
    if (!this.running) return
    const dt = Math.min((now - this.last) / 1000, 0.016667)
    this.last = now
    this.applyInput()
    this.step(dt)
    this.render()
    // Go idle once the ink has faded — zero GPU cost while the mouse rests.
    // Measured in *simulation* time so slow devices (capped dt) still finish fading.
    this.idleSimTime += dt
    if (this.idleSimTime > 6) {
      this.running = false
      return
    }
    this.raf = requestAnimationFrame(this.loop)
  }

  private wake() {
    this.idleSimTime = 0
    if (!this.running && !document.hidden) this.start()
  }

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  /** Render one frame (e.g. after a theme switch while idle). */
  redraw() {
    this.render()
  }

  destroy() {
    this.stop()
    this.disposers.forEach((d) => d())
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
