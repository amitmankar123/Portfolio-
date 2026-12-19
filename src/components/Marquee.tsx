import type { CSSProperties, ReactNode } from 'react'

type Props = {
  children: ReactNode
  reverse?: boolean
  /** Seconds per loop */
  duration?: number
  pauseOnHover?: boolean
  gap?: string
  className?: string
  ariaLabel?: string
}

/** <Marquee /> — seamless CSS infinite scroller (content duplicated once, hidden from AT). */
export default function Marquee({ children, reverse, duration = 30, pauseOnHover, gap = '2.5rem', className = '', ariaLabel }: Props) {
  return (
    <div
      className={`marquee ${className}`}
      data-reverse={reverse ? 'true' : undefined}
      data-pause={pauseOnHover ? 'true' : undefined}
      style={{ ['--duration' as string]: `${duration}s`, ['--gap' as string]: gap } as CSSProperties}
      role={ariaLabel ? 'region' : undefined}
      aria-label={ariaLabel}
    >
      <div className="marquee__track">{children}</div>
      <div className="marquee__track" aria-hidden="true">
        {children}
      </div>
    </div>
  )
}
