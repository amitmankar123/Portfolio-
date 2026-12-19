import { useRef } from 'react'
import { Hammer, MapPin, Sparkles } from 'lucide-react'
import { about, site } from '../data/config'
import { gsap, SplitText, useGSAP } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/device'
import { useLocalTime, timeZoneOffsetLabel } from '../hooks/useLocalTime'
import SectionHeading from '../components/SectionHeading'
import SpotlightCard from '../components/SpotlightCard'
import DistortImage from '../components/DistortImage'
import Counter from '../components/Counter'

/** Bio that brightens word by word as you scroll through it (scrubbed). */
function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return
      const split = SplitText.create(ref.current, { type: 'words' })
      gsap.fromTo(
        split.words,
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 45%', scrub: true },
        },
      )
      return () => split.revert()
    },
    { scope: ref },
  )
  return (
    <p ref={ref} className="font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium leading-[1.2] tracking-[-0.015em]">
      {text}
    </p>
  )
}

export default function About() {
  const time = useLocalTime(site.location.timeZone, true)
  const offset = timeZoneOffsetLabel(site.location.timeZone)

  return (
    <section id="about" aria-labelledby="about-title" className="section-y container-x relative">
      <SectionHeading id="about-title" index="01" label="About" title="Code, craft and a bias for shipping." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
        {/* Bio */}
        <SpotlightCard className="flex flex-col justify-between gap-10 p-7 md:col-span-8 md:row-span-2 md:p-10">
          <span className="label-mono">Who I am</span>
          <ScrubText text={about.bio} />
        </SpotlightCard>

        {/* Photo */}
        <SpotlightCard className="overflow-hidden p-2 md:col-span-4 md:row-span-2">
          <DistortImage
            src="/portrait.webp"
            alt={`Portrait of ${site.name}`}
            width={800}
            height={1000}
            grayscale
            className="h-full min-h-[360px] rounded-[1.4rem]"
          />
        </SpotlightCard>

        {/* Stats */}
        <SpotlightCard className="grid grid-cols-3 divide-x divide-line p-0 md:col-span-12 lg:col-span-6">
          {about.stats.map((s) => (
            <div key={s.label} className="flex flex-col justify-between gap-6 p-6 md:p-8">
              <span className="font-display text-[clamp(2.4rem,4.5vw,4rem)] font-semibold leading-none tracking-[-0.03em]">
                <Counter value={s.value} suffix={s.suffix} />
              </span>
              <span className="text-sm text-muted">{s.label}</span>
            </div>
          ))}
        </SpotlightCard>

        {/* Location / time */}
        <SpotlightCard className="flex flex-col justify-between gap-8 p-6 md:col-span-6 md:p-7 lg:col-span-3">
          <div className="flex items-center gap-2 text-muted">
            <MapPin size={16} aria-hidden="true" />
            <span className="text-sm">Based in</span>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tracking-tight">
              {site.location.city}, {site.location.country}
            </p>
            <p className="mt-2 font-mono text-sm tabular-nums text-muted">
              <time>{time}</time> · {offset}
            </p>
          </div>
        </SpotlightCard>

        {/* Currently */}
        <SpotlightCard className="flex flex-col justify-between gap-6 p-6 md:col-span-6 md:p-7 lg:col-span-3">
          <div className="flex items-center gap-2 text-muted">
            <Sparkles size={16} aria-hidden="true" />
            <span className="text-sm">Right now</span>
          </div>
          <dl className="space-y-4">
            <div>
              <dt className="flex items-center gap-1.5 text-xs text-muted">
                <Hammer size={12} aria-hidden="true" /> Building
              </dt>
              <dd className="mt-1 font-medium leading-snug">{about.currently.building}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Learning</dt>
              <dd className="text-gradient mt-1 font-medium">{about.currently.learning}</dd>
            </div>
          </dl>
        </SpotlightCard>
      </div>
    </section>
  )
}
