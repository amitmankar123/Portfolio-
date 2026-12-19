import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/device'

/** Fallback for low-end devices / reduced motion: a soft gradient blob that trails the pointer. */
export default function BlobCursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = prefersReducedMotion()
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const pos = { ...target }
    let raf = 0

    const render = () => {
      const k = reduced ? 1 : 0.08
      pos.x += (target.x - pos.x) * k
      pos.y += (target.y - pos.y) * k
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      if (Math.abs(target.x - pos.x) > 0.1 || Math.abs(target.y - pos.y) > 0.1) raf = requestAnimationFrame(render)
      else raf = 0
    }
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      el.style.opacity = '1'
      if (!raf) raf = requestAnimationFrame(render)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[80] h-[340px] w-[340px] rounded-full opacity-0 blur-[70px] transition-opacity duration-700 mix-blend-multiply dark:mix-blend-screen"
      style={{
        background:
          'radial-gradient(circle at 30% 30%, var(--fluid-1), transparent 60%), radial-gradient(circle at 70% 60%, var(--fluid-2), transparent 55%), radial-gradient(circle at 50% 80%, var(--fluid-3), transparent 50%)',
        opacity: 0,
      }}
    />
  )
}
