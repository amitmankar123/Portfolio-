import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

type CursorState = 'default' | 'link' | 'project' | 'text' | 'hidden'

const INTERACTIVE = 'a, button, [role="button"], input[type="submit"], select, summary, label[for]'
const TEXTY = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, input, textarea, [data-cursor="text"]'

/**
 * Small solid dot + larger ring that trails it with eased lag.
 *
 * Opt-in per element with data attributes:
 *   data-cursor="project"            → round "View Project" bubble
 *   data-cursor="link"               → force the link state
 *   data-cursor-label="Open"         → custom label for link/project states
 *   data-cursor="none"               → hide the ring over this element
 */
export default function CursorRing() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const stretchRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<CursorState>('hidden')
  const [label, setLabel] = useState('')
  const stateRef = useRef<CursorState>('hidden')

  useEffect(() => {
    document.documentElement.classList.add('has-custom-cursor')

    const mouse = { x: -100, y: -100 }
    const ring = { x: -100, y: -100 }
    let lastT = performance.now()
    let raf = 0
    let visible = false

    const set = (s: CursorState, l = '') => {
      if (stateRef.current !== s) {
        stateRef.current = s
        setState(s)
      }
      setLabel(l)
    }

    const resolve = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return set('default')
      const tagged = target.closest<HTMLElement>('[data-cursor]')
      const kind = tagged?.dataset.cursor
      if (kind === 'none') return set('hidden')
      if (kind === 'project') return set('project', tagged!.dataset.cursorLabel ?? 'View Project')

      const interactive = target.closest<HTMLElement>(INTERACTIVE)
      if (kind === 'link' || interactive) {
        const el = interactive ?? tagged!
        const custom = el.dataset.cursorLabel ?? tagged?.dataset.cursorLabel
        const auto =
          el.tagName === 'A'
            ? (el as HTMLAnchorElement).target === '_blank' || el.hasAttribute('download')
              ? 'Open'
              : 'View'
            : 'Click'
        return set('link', custom ?? auto)
      }

      const texty = target.closest<HTMLElement>(TEXTY)
      if (texty) {
        const fs = parseFloat(getComputedStyle(texty).fontSize) || 18
        ringRef.current?.style.setProperty('--caret', `${Math.min(Math.max(fs * 1.05, 18), 96)}px`)
        return set('text')
      }
      set('default')
    }

    const loop = (now: number) => {
      const dt = Math.min((now - lastT) / 16.667, 4)
      lastT = now
      // frame-rate independent lerp
      const k = 1 - Math.pow(1 - 0.18, dt)
      const vx = (mouse.x - ring.x) * k
      const vy = (mouse.y - ring.y) * k
      ring.x += vx
      ring.y += vy
      if (wrapRef.current) wrapRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`

      // Liquid squash & stretch in the direction of travel (default state only)
      if (stretchRef.current) {
        const speed = Math.min(Math.hypot(vx, vy) / dt, 60)
        if (stateRef.current === 'default' && speed > 0.5) {
          const angle = Math.atan2(vy, vx)
          const s = speed / 120
          stretchRef.current.style.transform = `rotate(${angle}rad) scale(${1 + s}, ${1 - s * 0.6})`
        } else {
          stretchRef.current.style.transform = ''
        }
      }
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (!visible) {
        visible = true
        ring.x = mouse.x
        ring.y = mouse.y
        resolve(e.target)
      }
    }
    const onOver = (e: PointerEvent) => resolve(e.target)
    const onLeave = () => {
      visible = false
      set('hidden')
    }
    const onDown = () => {
      dotRef.current?.classList.add('is-down')
      ringRef.current?.animate(
        [
          { scale: '1 1' },
          { scale: '1.28 0.72' },
          { scale: '0.88 1.12' },
          { scale: '1 1' },
        ],
        { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      )
    }
    const onUp = () => dotRef.current?.classList.remove('is-down')

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    raf = requestAnimationFrame(loop)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div ref={wrapRef} className="cursor-wrap" data-state={state} aria-hidden="true">
        <div ref={stretchRef} className="cursor-stretch">
          <div ref={ringRef} className="cursor-ring">
            {state === 'link' && <span className="cursor-label">{label}</span>}
            {state === 'project' && (
              <span className="cursor-label cursor-label--project">
                {label} <ArrowUpRight size={14} strokeWidth={2.2} />
              </span>
            )}
          </div>
        </div>
      </div>
      <div ref={dotRef} className="cursor-dot-wrap" data-state={state} aria-hidden="true">
        <div className="cursor-dot" />
      </div>
    </>
  )
}
