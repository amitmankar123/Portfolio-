import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useRichEffects } from '../hooks/useMediaQuery'

type Props = {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  imgClassName?: string
  /** Start grayscale and bloom into color on hover. */
  grayscale?: boolean
  /** Eager-load (above the fold). */
  priority?: boolean
  /** Externally controlled hover (e.g. when the whole card is hovered). */
  hovered?: boolean
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform float uTime;
uniform float uHover;
uniform vec2 uMouse;
uniform vec2 uScale;
void main(){
  vec2 uv = (vUv - 0.5) * uScale * (1.0 - 0.05 * uHover) + 0.5;
  float d = distance(vUv, uMouse);
  float falloff = smoothstep(0.75, 0.0, d);
  vec2 dir = normalize(vUv - uMouse + 0.0001);
  uv += dir * sin(d * 26.0 - uTime * 5.0) * 0.012 * uHover * falloff;
  uv.y += sin(uv.x * 9.0 + uTime * 1.8) * 0.004 * uHover;
  float shift = 0.014 * uHover * falloff;
  float r = texture2D(uTex, uv + vec2(shift, 0.0)).r;
  float g = texture2D(uTex, uv).g;
  float b = texture2D(uTex, uv - vec2(shift, 0.0)).b;
  gl_FragColor = vec4(r, g, b, 1.0);
}`

/**
 * <DistortImage /> — a normal lazy <img>, plus a WebGL liquid ripple + RGB split
 * that is created only while hovered (and only on capable desktop devices).
 */
export default function DistortImage({ src, alt, width, height, className = '', imgClassName = '', grayscale, priority, hovered }: Props) {
  const rich = useRichEffects()
  const wrapRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [selfHover, setSelfHover] = useState(false)
  const [glActive, setGlActive] = useState(false)
  const target = useRef({ hover: 0, mx: 0.5, my: 0.5 })

  const isHover = hovered ?? selfHover

  useEffect(() => {
    target.current.hover = isHover ? 1 : 0
    if (isHover && rich) setGlActive(true)
  }, [isHover, rich])

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = wrapRef.current!.getBoundingClientRect()
    target.current.mx = (e.clientX - r.left) / r.width
    target.current.my = 1 - (e.clientY - r.top) / r.height
  }

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden ${className}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setSelfHover(true)}
      onPointerLeave={() => setSelfHover(false)}
      onPointerMove={onMove}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover transition-[filter,transform] duration-700 ease-[var(--ease-expo)] ${
          grayscale ? (isHover ? 'grayscale-0' : 'grayscale') : ''
        } ${isHover && !glActive ? 'scale-[1.04]' : ''} ${imgClassName}`}
      />
      {glActive && (
        <DistortLayer
          imgRef={imgRef}
          wrapRef={wrapRef}
          target={target}
          grayscale={!!grayscale}
          onDone={() => setGlActive(false)}
        />
      )}
    </div>
  )
}

function DistortLayer({
  imgRef,
  wrapRef,
  target,
  onDone,
}: {
  imgRef: React.RefObject<HTMLImageElement | null>
  wrapRef: React.RefObject<HTMLDivElement | null>
  target: React.RefObject<{ hover: number; mx: number; my: number }>
  grayscale: boolean
  onDone: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Keep the latest callback without re-running the GL setup effect
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const onDone = () => doneRef.current()
    const canvas = canvasRef.current
    const img = imgRef.current
    const wrap = wrapRef.current
    if (!canvas || !img || !wrap) return
    if (!img.complete || !img.naturalWidth) {
      onDone()
      return
    }
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false })
    if (!gl) {
      onDone()
      return
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = wrap.clientWidth
    const h = wrap.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)

    // object-fit: cover in UV space
    const ca = w / h
    const ia = img.naturalWidth / img.naturalHeight
    const scale = ca > ia ? [1, ia / ca] : [ca / ia, 1]

    const u = (n: string) => gl.getUniformLocation(prog, n)
    const uTime = u('uTime'), uHover = u('uHover'), uMouse = u('uMouse')
    gl.uniform2f(u('uScale'), scale[0], scale[1])

    const state = { hover: 0, mx: target.current.mx, my: target.current.my }
    const start = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const t = target.current
      state.hover += (t.hover - state.hover) * 0.08
      state.mx += (t.mx - state.mx) * 0.1
      state.my += (t.my - state.my) * 0.1
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.uniform1f(uHover, state.hover)
      gl.uniform2f(uMouse, state.mx, state.my)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      canvas.style.opacity = String(Math.min(state.hover * 3, 1))
      if (t.hover === 0 && state.hover < 0.01) {
        onDone()
        return
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [imgRef, wrapRef, target])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />
}
