import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useEffect, useState, type MouseEvent } from 'react'
import { nav, site } from '../data/config'
import { useLenis } from '../hooks/useLenis'
import { useAppReady } from '../hooks/useAppReady'
import ThemeToggle from './ThemeToggle'
import MagneticButton from './MagneticButton'
import RollText from './RollText'
import BrandIcon from './BrandIcon'

const ease = [0.16, 1, 0.3, 1] as const

/** Floating glass pill nav — hides on scroll down, returns on scroll up. */
export default function Navbar() {
  const { scrollY } = useScroll()
  const { scrollTo, lenis } = useLenis()
  const { ready } = useAppReady()
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240 && !open)
  })

  // Highlight the section currently in the middle of the viewport
  useEffect(() => {
    const els = nav.map((n) => document.querySelector(n.href)).filter(Boolean) as Element[]
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Lock page scroll + close on Escape while the mobile menu is open
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, lenis])

  const go = (e: MouseEvent, href: string) => {
    e.preventDefault()
    setOpen(false)
    scrollTo(href, href === '#home' ? 0 : -24)
    history.replaceState(null, '', href === '#home' ? location.pathname : href)
  }

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[150] -translate-y-24 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg focus:translate-y-0"
      >
        Skip to content
      </a>

      <motion.header
        initial={{ y: -120, opacity: 0 }}
        animate={{ y: ready && !hidden ? 0 : -120, opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.7, ease }}
        className="fixed inset-x-0 top-4 z-[60] flex justify-center px-4"
      >
        <nav
          aria-label="Primary"
          className="glass flex w-full max-w-fit items-center gap-1 rounded-full py-1.5 pl-4 pr-1.5 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.35)]"
        >
          <a
            href="#home"
            onClick={(e) => go(e, '#home')}
            className="mr-2 font-display text-lg font-semibold tracking-tight"
            aria-label={`${site.name}, back to top`}
          >
            {site.initials}
            <span className="text-gradient">.</span>
          </a>

          <ul className="hidden items-center md:flex">
            {nav.map((item) => (
              <li key={item.href} className="relative">
                <a
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  aria-current={active === item.href ? 'true' : undefined}
                  className="group relative block rounded-full px-3.5 py-2 text-sm font-medium"
                >
                  {active === item.href && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-[var(--card-hover)] ring-1 ring-line"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="sr-only">{item.label}</span>
                  <RollText text={item.label} className="relative" />
                </a>
              </li>
            ))}
          </ul>

          <ThemeToggle className="ml-1" />

          <MagneticButton
            href="#contact"
            onClick={(e) => go(e, '#contact')}
            data-cursor-label="Say hi"
            className="bg-gradient ml-1 h-10 rounded-full px-5 text-sm font-semibold text-[var(--on-accent)] max-sm:hidden"
          >
            Let&rsquo;s Talk
          </MagneticButton>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="relative ml-1 grid h-10 w-10 place-items-center rounded-full bg-fg text-bg md:hidden"
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-[10px]'}`} />
            </span>
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 3rem) 2.5rem)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[55] flex flex-col justify-between bg-bg px-6 pb-10 pt-28"
          >
            <ul className="space-y-1">
              {nav.map((item, i) => (
                <li key={item.href} className="overflow-hidden">
                  <motion.a
                    href={item.href}
                    onClick={(e) => go(e, item.href)}
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '110%' }}
                    transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.06 }}
                    className="flex items-baseline gap-4 font-display text-[clamp(2.75rem,13vw,5rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
                  >
                    <span className="label-mono">0{i + 1}</span>
                    {item.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="space-y-5"
            >
              <a href={`mailto:${site.email}`} className="block text-lg">
                {site.email}
              </a>
              <div className="flex gap-3">
                {site.socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.name}
                    className="grid h-11 w-11 place-items-center rounded-full border border-line"
                  >
                    <BrandIcon icon={s.icon} size={16} />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
