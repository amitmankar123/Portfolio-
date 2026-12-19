import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import type { Project } from '../data/projects'
import { useRichEffects } from '../hooks/useMediaQuery'
import DistortImage from './DistortImage'
import BrandIcon from './BrandIcon'

type Props = {
  project: Project
  index: number
  total: number
  /** Scroll progress of the whole stack, used to shrink cards as the next one covers them. */
  progress: MotionValue<number>
}

const spring = { stiffness: 160, damping: 18, mass: 0.6 }

/**
 * <ProjectCard /> — large sticky card with 3D tilt + glare, spotlight border,
 * WebGL image distortion, optional hover video, and a shared-element link to the detail view.
 */
export default function ProjectCard({ project, index, total, progress }: Props) {
  const rich = useRichEffects()
  const cardRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hover, setHover] = useState(false)

  // Stack: earlier cards scale down a little as later ones slide over them
  const targetScale = 1 - (total - index - 1) * 0.035
  const scale = useTransform(progress, [index / total, 1], [1, targetScale])

  // Tilt + glare
  const rx = useSpring(useMotionValue(0), spring)
  const ry = useSpring(useMotionValue(0), spring)
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const glare = useMotionTemplate`radial-gradient(600px circle at ${gx}% ${gy}%, rgba(255,255,255,0.14), transparent 45%)`

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    if (rich) {
      ry.set((px - 0.5) * 7)
      rx.set(-(py - 0.5) * 6)
    }
    gx.set(px * 100)
    gy.set(py * 100)
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const onEnter = () => {
    setHover(true)
    videoRef.current?.play().catch(() => {})
  }
  const onLeave = () => {
    setHover(false)
    rx.set(0)
    ry.set(0)
    videoRef.current?.pause()
  }

  const num = String(index + 1).padStart(2, '0')

  return (
    <>
      <motion.div style={{ scale, top: `calc(${index * 22}px)` }} className="relative w-full origin-top [perspective:1400px]">
        <motion.article
          ref={cardRef}
          onPointerMove={onMove}
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
          style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
          className="spotlight group relative grid gap-6 overflow-hidden rounded-[2rem] border border-line bg-bg-elev p-3 shadow-[var(--card-shadow)] md:min-h-[min(76vh,700px)] md:grid-cols-[1.4fr_1fr] md:gap-10 md:p-4"
          aria-labelledby={`project-${project.slug}`}
        >
          {/* Cover */}
          <motion.div
            layoutId={`cover-${project.slug}`}
            className="relative aspect-[16/11] overflow-hidden rounded-[1.5rem] md:aspect-auto"
            data-cursor="project"
          >
            <DistortImage
              src={project.cover}
              alt={`${project.title} — project cover`}
              width={1600}
              height={1000}
              hovered={hover}
              className="absolute inset-0 h-full w-full"
            />
            {project.video && (
              <video
                ref={videoRef}
                src={project.video}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? 'opacity-100' : 'opacity-0'}`}
              />
            )}
            {/* stretched link: the whole cover opens the case study */}
            <Link
              to={`/work/${project.slug}`}
              className="absolute inset-0 z-10 rounded-[1.5rem]"
              aria-label={`Open the ${project.title} case study`}
              data-cursor="project"
              data-cursor-label="View Project"
            />
          </motion.div>

          {/* Info */}
          <div className="flex flex-col justify-between gap-8 px-3 pb-4 md:px-2 md:py-6 md:pr-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="label-mono">({num})</span>
                <span className="label-mono">
                  {project.category} / {project.year}
                </span>
              </div>
              <h3
                id={`project-${project.slug}`}
                className="mt-6 font-display text-[clamp(2.5rem,5vw,5rem)] font-semibold leading-[0.9] tracking-[-0.035em]"
              >
                <Link to={`/work/${project.slug}`} className="link-underline" data-cursor-label="Case study">
                  {project.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-muted">{project.role}</p>
              <p className="mt-6 max-w-[38ch] text-lg leading-relaxed">{project.description}</p>
            </div>

            <div className="space-y-6">
              <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
                {project.stack.map((t) => (
                  <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-gradient inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-[var(--on-accent)]"
                  >
                    Live Demo <ArrowUpRight size={16} />
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-semibold transition-colors hover:bg-fg hover:text-bg"
                  >
                    <BrandIcon icon="github" size={15} /> GitHub
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* glare */}
          <motion.div
            aria-hidden="true"
            style={{ background: glare }}
            className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </motion.article>
      </motion.div>
    </>
  )
}
