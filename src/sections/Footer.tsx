import { ArrowUp } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { nav, site } from '../data/config'
import { useLenis } from '../hooks/useLenis'
import { useLocalTime } from '../hooks/useLocalTime'
import MagneticButton from '../components/MagneticButton'

/** Scales a single line of text so it exactly spans its container. */
function useFitText<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const parent = el.parentElement!
      const cs = getComputedStyle(parent)
      const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      el.style.fontSize = '100px'
      const ratio = available / el.offsetWidth // el is inline-block, so offsetWidth = text width
      el.style.fontSize = `${Math.floor(100 * ratio * 0.99)}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el.parentElement!)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [])
  return ref
}

export default function Footer() {
  const { scrollTo } = useLenis()
  const time = useLocalTime(site.location.timeZone)
  const fitRef = useFitText<HTMLParagraphElement>()
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-line pt-16">
      <div className="container-x grid gap-10 pb-12 md:grid-cols-[1fr_auto_auto] md:items-end">
        <div className="flex items-center gap-4">
          <MagneticButton
            onClick={() => scrollTo(0)}
            aria-label="Back to top"
            data-cursor-label="Top"
            className="h-16 w-16 rounded-full border border-line-strong transition-colors hover:bg-fg hover:text-bg"
          >
            <ArrowUp size={20} />
          </MagneticButton>
          <span className="text-sm text-muted">Back to top</span>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {nav.slice(1).map((n) => (
            <li key={n.href}>
              <a
                href={n.href}
                onClick={(e) => {
                  e.preventDefault()
                  scrollTo(n.href, -24)
                }}
                className="link-underline"
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="text-sm text-muted md:text-right">
          <p>
            <time className="font-mono tabular-nums text-fg">{time}</time> local time
          </p>
          <p>Made in {site.location.city}</p>
        </div>
      </div>

      {/* Oversized name — letters wave on hover */}
      <div className="container-x" aria-hidden="true">
        <p
          ref={fitRef}
          className="wave inline-block whitespace-nowrap pb-[0.06em] font-display font-semibold leading-[0.8] tracking-[-0.05em]"
        >
          {Array.from(site.name).map((ch, i) => (
            <span key={i} className="wave-letter" style={{ ['--i' as string]: i }}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </p>
      </div>

      <div className="container-x flex flex-col gap-2 border-t border-line py-6 text-sm text-muted sm:flex-row sm:justify-between">
        <p>
          © {year} {site.name}
        </p>
        <p>
          Designed &amp; built with <span className="text-a3">♥</span>
        </p>
      </div>
    </footer>
  )
}
