import { useRef } from 'react'
import { experience, headings } from '../data/config'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/device'
import SectionHeading from '../components/SectionHeading'

export default function Experience() {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      // The progress line draws itself as you scroll through the timeline
      gsap.fromTo(
        '[data-line]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
        },
      )
      gsap.utils.toArray<HTMLElement>('[data-entry]').forEach((el) => {
        gsap.from(el.querySelectorAll('[data-reveal]'), {
          opacity: 0,
          y: 30,
          stagger: 0.08,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 75%', once: true },
        })
        // light the node once the line reaches it
        ScrollTrigger.create({
          trigger: el,
          start: 'top 65%',
          toggleClass: { targets: el.querySelector('[data-node]')!, className: 'is-active' },
        })
      })
    },
    { scope },
  )

  return (
    <section id="experience" aria-labelledby="experience-title" className="section-y container-x relative">
      <SectionHeading id="experience-title" index="05" label="Experience" title={headings.experience} />

      <div ref={scope} className="relative">
        {/* track + drawn line */}
        <div aria-hidden="true" className="absolute bottom-0 left-[7px] top-2 w-px bg-line md:left-[calc(30%+7px)]" />
        <div
          aria-hidden="true"
          data-line
          className="bg-gradient absolute bottom-0 left-[7px] top-2 w-px origin-top md:left-[calc(30%+7px)]"
          style={{ background: 'linear-gradient(var(--a1), var(--a2), var(--a3))' }}
        />

        <ol className="space-y-16 md:space-y-24">
          {experience.map((e) => (
            <li key={e.org + e.period} data-entry className="relative grid gap-4 pl-10 md:grid-cols-[30%_1fr] md:gap-0 md:pl-0">
              <span
                data-node
                aria-hidden="true"
                className="absolute left-0 top-2 h-[15px] w-[15px] scale-75 rounded-full border-2 border-line-strong bg-bg transition-all duration-500 md:left-[30%] [&.is-active]:scale-100 [&.is-active]:border-a1 [&.is-active]:bg-a1 [&.is-active]:shadow-[0_0_0_6px_color-mix(in_srgb,var(--a1)_20%,transparent)]"
              />
              <p data-reveal className="font-mono text-sm text-muted md:pr-10 md:pt-1 md:text-right">
                {e.period}
              </p>
              <div className="md:pl-14">
                <h3 data-reveal className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-semibold leading-tight tracking-[-0.02em]">
                  {e.role}
                </h3>
                <p data-reveal className="text-gradient mt-1 w-fit text-lg font-medium">
                  {e.org}
                </p>
                <ul className="mt-5 max-w-[60ch] space-y-2.5">
                  {e.points.map((p) => (
                    <li data-reveal key={p} className="relative pl-5 leading-relaxed text-muted before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-current">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
