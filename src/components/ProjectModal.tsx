import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { site } from '../data/config'
import { projects, type Project } from '../data/projects'
import { useLenis } from '../hooks/useLenis'
import BrandIcon from './BrandIcon'

const ease = [0.16, 1, 0.3, 1] as const
const curtain = [0.76, 0, 0.24, 1] as const

/**
 * Case-study view rendered over the home page at /work/:slug.
 * The cover image morphs from the card (Framer Motion shared layoutId).
 */
export default function ProjectModal({ project }: { project: Project }) {
  const navigate = useNavigate()
  const { lenis } = useLenis()
  const scroller = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const idx = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(idx + 1) % projects.length]

  const close = () => navigate('/', { preventScrollReset: true })

  useEffect(() => {
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    const prevFocus = document.activeElement as HTMLElement | null
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    document.title = `${project.title} — ${site.name}`
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      prevFocus?.focus({ preventScroll: true })
      document.title = `${site.name} — ${site.role} Portfolio`
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lenis, project.slug])

  // Jump to top when moving to the next project
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [project.slug])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      className="fixed inset-0 z-[70]"
      initial={{ clipPath: 'inset(100% 0 0 0)' }}
      animate={{ clipPath: 'inset(0% 0 0 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.85, ease: curtain }}
    >
      <div ref={scroller} data-lenis-prevent className="h-full overflow-y-auto overscroll-contain bg-bg">
        {/* top bar */}
        <div
          className="sticky top-0 z-20 flex items-center justify-between px-5 pb-8 pt-4 md:px-10"
          style={{ background: 'linear-gradient(var(--bg) 45%, transparent)' }}
        >
          <button
            type="button"
            onClick={close}
            className="glass inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium"
            data-cursor-label="Back"
          >
            <ArrowLeft size={16} /> All work
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close case study"
            className="glass grid h-11 w-11 place-items-center rounded-full"
            data-cursor-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <article className="container-x pb-24">
          <header className="pb-10 pt-6 md:pb-14">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.35 }}
              className="label-mono"
            >
              {project.category} / {project.year} / {project.role}
            </motion.p>
            <div className="overflow-hidden">
              <motion.h2
                id="case-title"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1, ease, delay: 0.3 }}
                className="mt-4 font-display text-[clamp(3.5rem,13vw,13rem)] font-semibold leading-[0.85] tracking-[-0.05em]"
              >
                {project.title}
              </motion.h2>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.5 }}
              className="mt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end"
            >
              <p className="max-w-[48ch] text-xl leading-relaxed text-muted">{project.description}</p>
              <div className="flex flex-wrap gap-3">
                {project.live && (
                  <a href={project.live} target="_blank" rel="noreferrer" className="bg-gradient inline-flex h-12 items-center gap-1.5 rounded-full px-6 font-semibold text-[var(--on-accent)]">
                    Live Demo <ArrowUpRight size={17} />
                  </a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 font-semibold transition-colors hover:bg-fg hover:text-bg">
                    <BrandIcon icon="github" size={16} /> GitHub
                  </a>
                )}
              </div>
            </motion.div>
          </header>

          {/* Shared-element hero image */}
          <motion.div layoutId={`cover-${project.slug}`} className="overflow-hidden rounded-[2rem]" transition={{ duration: 0.9, ease }}>
            <img src={project.cover} alt={`${project.title} — hero`} width={1600} height={1000} className="aspect-[16/10] w-full object-cover" />
          </motion.div>

          {/* Stack */}
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tech stack">
            {project.stack.map((t) => (
              <li key={t} className="rounded-full border border-line px-4 py-1.5 font-mono text-sm">
                {t}
              </li>
            ))}
          </ul>

          {/* Problem / Solution */}
          <div className="mt-24 grid gap-16 md:grid-cols-2 md:gap-20">
            {[
              { h: 'The problem', t: project.problem },
              { h: 'The solution', t: project.solution },
            ].map((b) => (
              <Reveal key={b.h} root={scroller}>
                <h3 className="label-mono mb-5">{b.h}</h3>
                <p className="font-display text-[clamp(1.4rem,2.4vw,2.1rem)] font-medium leading-snug tracking-[-0.01em]">{b.t}</p>
              </Reveal>
            ))}
          </div>

          {/* Process — a real sequence, so it's numbered */}
          {project.process.length > 0 && (
            <section className="mt-28" aria-labelledby="process-title">
              <h3 id="process-title" className="label-mono mb-8 border-b border-line pb-4">
                Process
              </h3>
              <ol className="grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
                {project.process.map((s, i) => (
                  <li key={s.title} className="bg-bg p-7">
                    <Reveal root={scroller} delay={i * 0.08}>
                      <span className="text-gradient font-display text-4xl font-semibold">0{i + 1}</span>
                      <h4 className="mt-6 font-display text-xl font-semibold">{s.title}</h4>
                      <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Results */}
          {project.results.length > 0 && (
            <section className="mt-28" aria-labelledby="results-title">
              <h3 id="results-title" className="label-mono mb-8 border-b border-line pb-4">
                Results
              </h3>
              <dl className="grid gap-10 sm:grid-cols-3">
                {project.results.map((r, i) => (
                  <Reveal key={r.label} root={scroller} delay={i * 0.08}>
                    <dt className="sr-only">{r.label}</dt>
                    <dd className="font-display text-[clamp(3rem,6vw,5.5rem)] font-semibold leading-none tracking-[-0.04em]">{r.value}</dd>
                    <dd className="mt-3 text-muted">{r.label}</dd>
                  </Reveal>
                ))}
              </dl>
            </section>
          )}

          {/* Gallery — clip-path reveals */}
          <section className="mt-28 grid gap-5 md:grid-cols-2" aria-label="Gallery">
            {project.gallery.map((src, i) => (
              <motion.div
                key={src}
                initial={{ clipPath: 'inset(18% 18% 18% 18% round 2rem)', opacity: 0.4 }}
                whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 2rem)', opacity: 1 }}
                viewport={{ root: scroller, once: true, amount: 0.3 }}
                transition={{ duration: 1.1, ease }}
                className={`overflow-hidden rounded-[2rem] ${i === 0 ? 'md:col-span-2' : ''}`}
              >
                <img src={src} alt={`${project.title} — screen ${i + 1}`} width={1400} height={900} loading="lazy" decoding="async" className="aspect-[14/9] w-full object-cover" />
              </motion.div>
            ))}
          </section>

          {/* Next project */}
          {next.slug !== project.slug && (
            <Link
              to={`/work/${next.slug}`}
              className="group mt-32 flex items-end justify-between gap-6 border-t border-line pt-10"
              data-cursor-label="Next"
            >
              <span>
                <span className="label-mono">Next project</span>
                <span className="mt-3 block font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.9] tracking-[-0.045em] transition-colors group-hover:text-a1">
                  {next.title}
                </span>
              </span>
              <span className="mb-3 grid h-16 w-16 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-500 group-hover:-rotate-45 group-hover:bg-fg group-hover:text-bg md:h-24 md:w-24">
                <ArrowRight size={26} />
              </span>
            </Link>
          )}
        </article>
      </div>
    </motion.div>
  )
}

function Reveal({ children, root, delay = 0 }: { children: React.ReactNode; root: React.RefObject<HTMLDivElement | null>; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ root, once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </motion.div>
  )
}
