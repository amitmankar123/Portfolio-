/** Small, SSR-safe capability checks used to decide how much eye-candy to render. */

const mq = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches

/** Touch-first devices (phones, tablets) — no custom cursor, no heavy WebGL. */
export const isTouchDevice = () => mq('(hover: none), (pointer: coarse)')

export const prefersReducedMotion = () => mq('(prefers-reduced-motion: reduce)')

/** Rough heuristic for low-power hardware. */
export const isLowEndDevice = () => {
  if (typeof navigator === 'undefined') return false
  const n = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  return (
    (n.hardwareConcurrency !== undefined && n.hardwareConcurrency <= 2) ||
    (n.deviceMemory !== undefined && n.deviceMemory < 4) ||
    n.connection?.saveData === true
  )
}

/** True when WebGL2 + float render targets are available (needed by the fluid sim). */
export const supportsFluid = () => {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    if (!gl) return false
    const ok = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return ok
  } catch {
    return false
  }
}

/** Can we afford the "rich" experience (fluid cursor, 3D orb, image distortion)? */
export const canUseRichEffects = () => !isTouchDevice() && !prefersReducedMotion() && !isLowEndDevice()

export const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.trim().replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export const cssVar = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()
