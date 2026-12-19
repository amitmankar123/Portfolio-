import type { CSSProperties } from 'react'
import type { Skill } from '../data/config'
import BrandIcon from './BrandIcon'

/** Brand colors that are too dark/light to glow on our backgrounds fall back to the accent. */
function glowColor(hex?: string) {
  if (!hex) return 'var(--a1)'
  const n = parseInt(hex, 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum < 0.18 || lum > 0.92 ? 'var(--a1)' : `#${hex}`
}

/** Skill chip — lifts, glows in its brand color, and shows a tooltip on hover / focus. */
export default function SkillChip({ skill, size = 'md', focusable = true }: { skill: Skill; size?: 'md' | 'lg'; focusable?: boolean }) {
  const glow = glowColor(skill.icon?.hex)
  return (
    <span
      tabIndex={focusable ? 0 : undefined}
      className={`group/chip relative inline-flex items-center gap-2.5 rounded-full border border-line bg-[var(--card)] font-medium shadow-[var(--card-shadow)] outline-none transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-expo)] hover:-translate-y-1 hover:border-[var(--glow)] hover:shadow-[0_10px_30px_-8px_var(--glow)] focus-visible:-translate-y-1 focus-visible:border-[var(--glow)] ${
        size === 'lg' ? 'px-5 py-3 text-base' : 'px-4 py-2 text-sm'
      }`}
      style={{ ['--glow' as string]: glow } as CSSProperties}
    >
      <span className="text-muted transition-colors duration-300 group-hover/chip:text-[var(--glow)] group-focus-visible/chip:text-[var(--glow)]">
        <BrandIcon icon={skill.icon} size={size === 'lg' ? 20 : 16} />
      </span>
      {skill.name}
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-fg px-2.5 py-1 font-mono text-[11px] text-bg opacity-0 transition-all duration-300 group-hover/chip:-translate-y-[115%] group-hover/chip:opacity-100 group-focus-visible/chip:-translate-y-[115%] group-focus-visible/chip:opacity-100"
      >
        {skill.note}
      </span>
    </span>
  )
}
