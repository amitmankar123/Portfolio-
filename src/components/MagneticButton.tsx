import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useRef, type ComponentPropsWithoutRef, type PointerEvent, type ReactNode } from 'react'

type Common = {
  children: ReactNode
  /** How far (0–1) the element follows the pointer. */
  strength?: number
  className?: string
  innerClassName?: string
}
type AsButton = Common & { href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, 'children' | keyof Common | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'>
type AsLink = Common & { href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'children' | keyof Common | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'>

const spring = { stiffness: 220, damping: 16, mass: 0.4 }

/**
 * <MagneticButton /> — pulls toward the cursor while hovered, springs back on leave.
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export default function MagneticButton(props: AsButton | AsLink) {
  const { children, strength = 0.35, className = '', innerClassName = '', ...rest } = props
  const ref = useRef<HTMLElement>(null)
  const x = useSpring(useMotionValue(0), spring)
  const y = useSpring(useMotionValue(0), spring)
  const ix = useSpring(useMotionValue(0), spring)
  const iy = useSpring(useMotionValue(0), spring)

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    x.set(dx * strength)
    y.set(dy * strength)
    ix.set(dx * strength * 0.35)
    iy.set(dy * strength * 0.35)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
    ix.set(0)
    iy.set(0)
  }

  const inner = (
    <motion.span style={{ x: ix, y: iy }} className={`relative z-10 inline-flex items-center gap-2 ${innerClassName}`}>
      {children}
    </motion.span>
  )

  if ('href' in rest && rest.href !== undefined) {
    const linkProps = rest as Omit<AsLink, keyof Common>
    return (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        style={{ x, y }}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className={`relative inline-flex items-center justify-center ${className}`}
        {...linkProps}
      >
        {inner}
      </motion.a>
    )
  }
  const buttonProps = rest as Omit<AsButton, keyof Common>
  return (
    <motion.button
      ref={ref as React.Ref<HTMLButtonElement>}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      type={buttonProps.type ?? 'button'}
      className={`relative inline-flex items-center justify-center ${className}`}
      {...buttonProps}
    >
      {inner}
    </motion.button>
  )
}
