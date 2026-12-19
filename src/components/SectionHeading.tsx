import { useRef, type ReactNode } from 'react'
import { gsap, SplitText, useGSAP } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/device'

type Props = {
  index: string
  label: string
  title: ReactNode
  /** Small extra on the right of the label, e.g. a project count. */
  aside?: ReactNode
  className?: string
  id?: string
}

/**
 * <SectionHeading /> — mono label "(01) — About" + a big heading whose lines
 * slide up from behind a mask as it scrolls into view (GSAP SplitText + ScrollTrigger).
 */
export default function SectionHeading({ index, label, title, aside, className = '', id }: Props) {
  const scope = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion() || !headingRef.current) return
      const split = SplitText.create(headingRef.current, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.09,
            scrollTrigger: { trigger: headingRef.current, start: 'top 88%', once: true },
          }),
      })
      gsap.from(scope.current!.querySelector('[data-label]'), {
        opacity: 0,
        x: -16,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: scope.current, start: 'top 90%', once: true },
      })
      return () => split.revert()
    },
    { scope },
  )

  return (
    <div ref={scope} className={`mb-12 md:mb-20 ${className}`}>
      <div data-label className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-4">
        <span className="label-mono">
          ({index}) — {label}
        </span>
        {aside && <span className="label-mono">{aside}</span>}
      </div>
      <h2
        id={id}
        ref={headingRef}
        className="max-w-[16ch] font-display text-[clamp(2.6rem,7vw,7rem)] font-semibold leading-[0.95] tracking-[-0.03em]"
      >
        {title}
      </h2>
    </div>
  )
}
