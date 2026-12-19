import { motion, useScroll, useSpring } from 'framer-motion'

/** Thin accent-gradient bar at the very top showing page scroll progress. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="bg-gradient fixed inset-x-0 top-0 z-[110] h-[3px] origin-left"
    />
  )
}
