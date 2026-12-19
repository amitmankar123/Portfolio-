import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import { headings, services } from '../data/config'
import { useRichEffects } from '../hooks/useMediaQuery'
import SectionHeading from '../components/SectionHeading'

const ease = [0.16, 1, 0.3, 1] as const

export default function Services() {
  const rich = useRichEffects()
  const [open, setOpen] = useState<number | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)

  // Floating preview image that follows the cursor
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 22 })
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 22 })
  const onMove = (e: PointerEvent) => {
    x.set(e.clientX)
    y.set(e.clientY)
  }

  return (
    <section id="services" aria-labelledby="services-title" className="section-y container-x relative" onPointerMove={rich ? onMove : undefined}>
      <SectionHeading id="services-title" index="04" label="Services" title={headings.services} />

      <ul className="border-t border-line" onPointerLeave={() => setHovered(null)}>
        {services.map((s, i) => {
          const isOpen = open === i || (rich && hovered === i)
          return (
            <li key={s.title} className="border-b border-line" onPointerEnter={() => rich && setHovered(i)}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`service-${i}`}
                  className="group flex w-full items-center gap-5 py-7 text-left md:gap-10 md:py-10"
                >
                  <span className="label-mono w-10 shrink-0">({String(i + 1).padStart(2, '0')})</span>
                  <span
                    className={`flex-1 font-display text-[clamp(1.9rem,5vw,4.5rem)] font-semibold leading-none tracking-[-0.03em] transition-[transform,color] duration-500 ease-[var(--ease-expo)] ${
                      isOpen ? 'translate-x-2 md:translate-x-6' : ''
                    }`}
                  >
                    <span className={isOpen ? 'text-gradient' : ''}>{s.title}</span>
                  </span>
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line transition-all duration-500 ${
                      isOpen ? 'rotate-45 bg-fg text-bg' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <Plus size={18} />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`service-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-6 pb-10 md:grid-cols-[3.5rem_1fr_1fr] md:gap-10 md:pl-0">
                      <span className="hidden md:block" />
                      <p className="max-w-[46ch] text-lg leading-relaxed text-muted">{s.description}</p>
                      <ul className="flex flex-wrap content-start gap-2">
                        {s.tags.map((t) => (
                          <li key={t} className="rounded-full border border-line px-3 py-1.5 font-mono text-xs">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>

      {/* cursor-following preview (desktop only) */}
      {rich && (
        <motion.div
          aria-hidden="true"
          style={{ x, y }}
          className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
        >
          <AnimatePresence>
            {hovered !== null && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: -4 }}
                exit={{ opacity: 0, scale: 0.6, rotate: 4 }}
                transition={{ duration: 0.45, ease }}
                className="h-[200px] w-[300px] translate-x-12 -translate-y-1/2 overflow-hidden rounded-2xl border border-line shadow-2xl"
              >
                <motion.div
                  animate={{ y: `-${hovered * 200}px` }}
                  transition={{ duration: 0.6, ease }}
                  className="flex flex-col"
                >
                  {services.map((s) => (
                    <img key={s.title} src={s.image} alt="" width={300} height={200} loading="lazy" className="h-[200px] w-[300px] object-cover" />
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  )
}
