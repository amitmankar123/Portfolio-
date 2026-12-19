import { headings, skillGroups } from '../data/config'
import SectionHeading from '../components/SectionHeading'
import Marquee from '../components/Marquee'
import SkillChip from '../components/SkillChip'
import SpotlightCard from '../components/SpotlightCard'

export default function Skills() {
  const all = skillGroups.flatMap((g) => g.skills)
  const half = Math.ceil(all.length / 2)

  return (
    <section id="skills" aria-labelledby="skills-title" className="section-y relative overflow-hidden">
      <div className="container-x">
        <SectionHeading id="skills-title" index="03" label="Skills" title={headings.skills} />
      </div>

      {/* Dual-direction marquee */}
      <div className="-mt-6" aria-hidden="true">
        <Marquee duration={45} pauseOnHover gap="0.75rem" className="pb-2 pt-10">
          {all.slice(0, half).map((s) => (
            <SkillChip key={s.name} skill={s} size="lg" focusable={false} />
          ))}
        </Marquee>
        <Marquee duration={50} reverse pauseOnHover gap="0.75rem" className="pb-2 pt-10">
          {all.slice(half).map((s) => (
            <SkillChip key={s.name} skill={s} size="lg" focusable={false} />
          ))}
        </Marquee>
      </div>

      {/* Grouped categories */}
      <div className="container-x mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((g) => (
          <SpotlightCard key={g.title} className="p-6">
            <h3 className="mb-6 flex items-baseline justify-between font-display text-xl font-semibold">
              {g.title}
              <span className="label-mono">{String(g.skills.length).padStart(2, '0')}</span>
            </h3>
            <ul className="flex flex-wrap gap-2">
              {g.skills.map((s) => (
                <li key={s.name}>
                  <SkillChip skill={s} />
                </li>
              ))}
            </ul>
          </SpotlightCard>
        ))}
      </div>
    </section>
  )
}
