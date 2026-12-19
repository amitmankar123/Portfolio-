import { useEffect, useRef } from 'react'
import { cssVar, hexToRgb } from '../../lib/device'
import { useAppReady } from '../../hooks/useAppReady'
import type { FluidSimulation } from '../../lib/fluid'

/**
 * Full-screen WebGL fluid layer. The simulation module is code-split and only
 * downloaded on capable desktop devices.
 */
export default function FluidCanvas({ onFail }: { onFail: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const simRef = useRef<FluidSimulation | null>(null)
  const { ready } = useAppReady()
  const introDone = useRef(false)

  useEffect(() => {
    let cancelled = false
    const syncTheme = () => {
      const sim = simRef.current
      if (!sim) return
      const theme = document.documentElement.classList.contains('light') ? 'light' : 'dark'
      sim.setTheme([cssVar('--fluid-1'), cssVar('--fluid-2'), cssVar('--fluid-3')].map(hexToRgb), theme)
    }

    import('../../lib/fluid')
      .then(({ FluidSimulation }) => {
        if (cancelled || !canvasRef.current) return
        try {
          simRef.current = new FluidSimulation(canvasRef.current)
          syncTheme()
          canvasRef.current.style.opacity = '1'
        } catch {
          onFail()
        }
      })
      .catch(onFail)

    window.addEventListener('themechange', syncTheme)
    return () => {
      cancelled = true
      window.removeEventListener('themechange', syncTheme)
      simRef.current?.destroy()
      simRef.current = null
    }
  }, [onFail])

  // A splash of ink as the preloader lifts — the "wow" in the first 3 seconds
  useEffect(() => {
    if (!ready || introDone.current) return
    const id = window.setTimeout(() => {
      if (simRef.current) {
        simRef.current.intro()
        introDone.current = true
      }
    }, 350)
    return () => clearTimeout(id)
  }, [ready])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] h-full w-full opacity-0 transition-opacity duration-700 mix-blend-multiply dark:mix-blend-screen"
    />
  )
}
