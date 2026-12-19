import { useRef, type ComponentPropsWithoutRef, type PointerEvent } from 'react'

/** Sets --mx / --my on an element so `.spotlight` can draw a glow that follows the cursor. */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const onPointerMove = (e: PointerEvent<T>) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return { ref, onPointerMove }
}

/** <SpotlightCard /> — glass card with a glowing border that tracks the cursor. */
export default function SpotlightCard({ className = '', children, ...rest }: ComponentPropsWithoutRef<'div'>) {
  const { ref, onPointerMove } = useSpotlight<HTMLDivElement>()
  return (
    <div ref={ref} onPointerMove={onPointerMove} className={`spotlight glass rounded-[1.75rem] ${className}`} {...rest}>
      {children}
    </div>
  )
}
