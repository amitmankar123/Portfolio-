import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap'

type LenisCtx = {
  lenis: Lenis | null
  /** Smooth-scroll to a selector, element or pixel offset (falls back to native scroll). */
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void
}

const Ctx = createContext<LenisCtx>({ lenis: null, scrollTo: () => {} })

export function LenisProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const ref = useRef<Lenis | null>(null)

  useEffect(() => {
    // Lenis honours prefers-reduced-motion itself (respectReducedMotion defaults to true)
    const instance = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, anchors: false })
    ref.current = instance
    setLenis(instance)

    // Drive Lenis from GSAP's ticker so ScrollTrigger and Lenis stay in sync
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      ref.current = null
    }
  }, [])

  const scrollTo = useCallback((target: string | number | HTMLElement, offset = 0) => {
    const l = ref.current
    if (l) {
      l.scrollTo(target, { offset, duration: 1.4 })
      return
    }
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (typeof el === 'number') window.scrollTo({ top: el })
    else el?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return <Ctx.Provider value={{ lenis, scrollTo }}>{children}</Ctx.Provider>
}

export const useLenis = () => useContext(Ctx)
