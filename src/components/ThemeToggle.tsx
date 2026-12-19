import { motion } from 'framer-motion'
import { useId, type MouseEvent } from 'react'
import { useTheme } from '../hooks/useTheme'

const t = { type: 'spring', stiffness: 260, damping: 22 } as const

/** <ThemeToggle /> — sun ↔ moon morph; the theme switch expands as a circle from this button. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const maskId = useId()

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      data-cursor-label={dark ? 'Light' : 'Dark'}
      className={`grid h-10 w-10 place-items-center rounded-full text-fg transition-colors hover:bg-[var(--card-hover)] ${className}`}
    >
      <motion.svg width="20" height="20" viewBox="0 0 24 24" animate={{ rotate: dark ? 40 : 90 }} transition={t}>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <motion.circle animate={{ cx: dark ? 17 : 30, cy: dark ? 7 : 0 }} r="7" fill="black" transition={t} />
        </mask>
        <motion.circle cx="12" cy="12" fill="currentColor" mask={`url(#${maskId})`} animate={{ r: dark ? 9 : 5 }} transition={t} />
        <motion.g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.4 : 1 }}
          style={{ originX: '12px', originY: '12px' }}
          transition={t}
        >
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.6" y1="4.6" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.4" y2="19.4" />
          <line x1="4.6" y1="19.4" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.4" y2="4.6" />
        </motion.g>
      </motion.svg>
    </button>
  )
}
