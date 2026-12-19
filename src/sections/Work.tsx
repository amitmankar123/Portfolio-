import { AnimatePresence, LayoutGroup, motion, useScroll } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import { headings } from '../data/config'
import { projectFilters, projects, type ProjectFilter } from '../data/projects'
import SectionHeading from '../components/SectionHeading'
import ProjectCard from '../components/ProjectCard'

export default function Work() {
  const [filter, setFilter] = useState<ProjectFilter>('All')
  const listRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start start', 'end end'] })

  const visible = useMemo(
    () => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  )
  const count = (n: number) => `(${String(n).padStart(2, '0')})`

  return (
    <section id="work" aria-labelledby="work-title" className="section-y container-x relative">
      <SectionHeading id="work-title" index="02" label="Work" title={headings.work} aside={`${count(visible.length)} projects`} />

      {/* Filter tabs */}
      <LayoutGroup id="work-filters">
        <div role="tablist" aria-label="Filter projects by type" className="mb-10 flex flex-wrap gap-2 md:mb-4">
          {projectFilters.map((f) => {
            const n = f === 'All' ? projects.length : projects.filter((p) => p.category === f).length
            const selected = filter === f
            return (
              <button
                key={f}
                role="tab"
                aria-selected={selected}
                aria-controls="work-list"
                disabled={n === 0}
                onClick={() => setFilter(f)}
                className={`relative rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40 ${
                  selected ? 'border-transparent text-bg' : 'border-line text-fg hover:border-line-strong'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-fg"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">
                  {f} <sup className="font-mono text-[0.65em] opacity-60">{n}</sup>
                </span>
              </button>
            )
          })}
        </div>
      </LayoutGroup>

      <div ref={listRef} id="work-list" role="tabpanel" aria-live="polite" className="relative space-y-6 md:space-y-0">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project, i) => (
            <motion.div
              key={project.slug}
              layout="position"
              // each wrapper is a full-viewport sticky slot, so cards stack as you scroll (desktop)
              className="md:sticky md:top-0 md:flex md:h-screen md:items-center"
              initial={{ opacity: 0, y: 60, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.3 } }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProjectCard project={project} index={i} total={visible.length} progress={scrollYProgress} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}
