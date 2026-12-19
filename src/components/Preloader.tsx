import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useAppReady } from '../hooks/useAppReady'
import { useLenis } from '../hooks/useLenis'
import { prefersReducedMotion } from '../lib/device'
import { site } from '../data/config'

const curtain = [0.76, 0, 0.24, 1] as const

/** Counter 0 → 100 (≤ 2s), then a two-layer curtain wipe reveals the hero. */
export default function Preloader() {
  const { setReady } = useAppReady()
  const { lenis } = useLenis()
  const [count, setCount] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    lenis?.stop()
    return () => {
      lenis?.start()
    }
  }, [lenis])

  useEffect(() => {
    const duration = prefersReducedMotion() ? 300 : 1500
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      // ease-in-out with a little hesitation in the middle — feels like real loading
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      setCount(Math.round(eased * 100))
      if (t < 1) raf = requestAnimationFrame(tick)
      else window.setTimeout(() => setDone(true), 180)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => {
      setReady(true)
      lenis?.start()
    }, 250)
    return () => clearTimeout(id)
  }, [done, setReady, lenis])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="curtain-accent"
          className="bg-gradient fixed inset-0 z-[199]"
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 1, ease: curtain, delay: 0.12 } }}
        />
      )}
      {!done && (
        <motion.div
          key="curtain"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${count}%`}
          className="fixed inset-0 z-[200] flex flex-col justify-between bg-bg p-6 md:p-10"
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.9, ease: curtain } }}
        >
          <div className="flex items-center justify-between">
            <span className="label-mono">Portfolio ©{new Date().getFullYear()}</span>
            <span className="label-mono">{site.role}</span>
          </div>

          <div className="overflow-hidden">
            <motion.p
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(2.5rem,8vw,7rem)] font-semibold leading-none tracking-[-0.03em]"
            >
              {site.name}
            </motion.p>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="h-px flex-1 bg-line">
              <div className="bg-gradient h-px origin-left" style={{ transform: `scaleX(${count / 100})` }} />
            </div>
            <span className="font-display text-[clamp(4rem,14vw,12rem)] font-semibold leading-[0.8] tabular-nums tracking-[-0.04em]">
              {String(count).padStart(3, '0')}
              <span className="text-gradient">%</span>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
