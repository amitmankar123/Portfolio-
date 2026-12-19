import { lazy, Suspense, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, Download } from 'lucide-react'
import { marqueeWords, site } from '../data/config'
import { useAppReady } from '../hooks/useAppReady'
import { useLenis } from '../hooks/useLenis'
import { useRichEffects } from '../hooks/useMediaQuery'
import MagneticButton from '../components/MagneticButton'
import Marquee from '../components/Marquee'

// three.js + R3F are only downloaded on capable desktops
const HeroOrb = lazy(() => import('../components/HeroOrb'))

const ease = [0.16, 1, 0.3, 1] as const

/** Letter-by-letter rise from behind a mask. */
function SplitLetters({ text, delay = 0, className = '' }: { text: string; delay?: number; className?: string }) {
  const { ready } = useAppReady()
  const words = text.split(' ')
  let i = 0
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap" aria-hidden="true">
          {Array.from(word).map((ch) => {
            const idx = i++
            return (
              <span key={idx} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: '115%', rotate: 8 }}
                  animate={ready ? { y: 0, rotate: 0 } : undefined}
                  transition={{ duration: 1.1, ease, delay: delay + idx * 0.035 }}
                >
                  {ch}
                </motion.span>
              </span>
            )
          })}
          {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  )
}

/** CSS fallback orb for touch / reduced-motion / low-end devices. */
function CssOrb() {
  return (
    <div aria-hidden="true" className="relative h-full w-full">
      <div
        className="absolute inset-[12%] rounded-full blur-2xl motion-safe:animate-[spin_18s_linear_infinite]"
        style={{ background: 'conic-gradient(from 90deg, var(--a1), var(--a2), var(--a3), var(--a1))', opacity: 0.55 }}
      />
      <div
        className="absolute inset-[22%] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 32% 28%, #fff 0%, var(--a2) 18%, var(--a1) 55%, color-mix(in srgb, var(--a3) 70%, var(--bg)) 100%)',
          boxShadow: 'inset -20px -30px 60px rgba(0,0,0,0.35), 0 30px 80px -20px var(--a1)',
        }}
      />
    </div>
  )
}

export default function Hero() {
  const { ready } = useAppReady()
  const { scrollTo } = useLenis()
  const rich = useRichEffects()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yText = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const yOrb = useTransform(scrollYProgress, [0, 1], ['0%', '45%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const month =
    site.availability.month || new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date())

  return (
    <section id="home" ref={ref} aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* background blobs (parallax) */}
      <motion.div aria-hidden="true" style={{ y: yOrb }} className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-[10%] top-[10%] h-[40vw] w-[40vw] rounded-full bg-a1 opacity-[0.12] blur-[120px]" />
        <div className="absolute -right-[10%] bottom-[5%] h-[35vw] w-[35vw] rounded-full bg-a2 opacity-[0.1] blur-[120px]" />
      </motion.div>

      {/* 3D orb */}
      <motion.div
        style={{ y: yOrb }}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={ready ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 1.6, ease, delay: 0.3 }}
        className="pointer-events-none absolute right-[-18vw] top-[12vh] h-[70vw] w-[70vw] max-h-[760px] max-w-[760px] md:right-[-4vw] md:top-[8vh] md:h-[52vw] md:w-[52vw]"
      >
        {rich ? (
          <Suspense fallback={<CssOrb />}>
            <HeroOrb />
          </Suspense>
        ) : (
          <CssOrb />
        )}
      </motion.div>

      <motion.div style={{ y: yText, opacity: fade }} className="container-x relative flex flex-1 flex-col justify-end pb-10 pt-32 md:pb-14">
        {site.availability.show && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
            className="glass mb-8 inline-flex w-fit items-center gap-2.5 rounded-full px-4 py-2 text-sm"
          >
            <span className="pulse-dot h-2 w-2 rounded-full bg-[#22c55e]" aria-hidden="true" />
            {site.availability.label} — {month}
          </motion.p>
        )}

        <h1 id="hero-title" className="font-display font-semibold tracking-[-0.045em]">
          <SplitLetters text={site.name} className="block text-[clamp(3.6rem,11.5vw,12.5rem)] leading-[0.88]" />
          <SplitLetters
            text={site.role}
            delay={0.35}
            className="text-gradient mt-2 block text-[clamp(2rem,5.8vw,6.25rem)] leading-[0.95] md:pl-[0.08em]"
          />
        </h1>

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[minmax(0,32rem)_1fr] md:items-end">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease, delay: 0.9 }}
            className="max-w-[32rem] text-lg leading-relaxed text-muted md:text-xl"
          >
            {site.tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease, delay: 1.05 }}
            className="flex flex-wrap items-center gap-3 md:justify-end"
          >
            <MagneticButton
              onClick={() => scrollTo('#work', -24)}
              data-cursor-label="Scroll"
              className="bg-gradient h-14 rounded-full px-7 font-semibold text-[var(--on-accent)] shadow-[0_12px_40px_-12px_var(--a1)]"
            >
              View My Work <ArrowDownRight size={18} />
            </MagneticButton>
            {site.resumeUrl && (
              <MagneticButton
                href={site.resumeUrl}
                download
                data-cursor-label="Get PDF"
                className="h-14 rounded-full border border-line-strong px-7 font-semibold transition-colors hover:bg-fg hover:text-bg"
              >
                Download Resume <Download size={17} />
              </MagneticButton>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* scroll indicator */}
      <motion.button
        type="button"
        onClick={() => scrollTo('#about', -24)}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        aria-label="Scroll to About"
      >
        <span className="relative flex h-10 w-6 justify-center rounded-full border border-line-strong pt-2">
          <span className="h-1.5 w-1 rounded-full bg-fg" style={{ animation: 'scroll-dot 1.6s ease-in-out infinite' }} />
        </span>
      </motion.button>

      {/* marquee strip */}
      <div className="relative border-y border-line py-5">
        <Marquee duration={28} gap="2rem">
          {/* repeated so one track is always wider than the widest screen */}
          {[...marqueeWords, ...marqueeWords].map((w, i) => (
            <span key={i}className="flex items-center gap-8 font-display text-2xl font-medium uppercase tracking-tight md:text-4xl">
              {w}
              <span className="text-gradient text-xl md:text-3xl" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  )
}
