import { Quote } from 'lucide-react'
import { testimonials } from '../data/config'
import Marquee from '../components/Marquee'

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)

// A distinct gradient per person, derived from the theme accents
const avatarBg = ['var(--a1), var(--a2)', 'var(--a2), var(--a3)', 'var(--a3), var(--a1)']

export default function Testimonials() {
  if (!testimonials.length) return null
  return (
    <section aria-labelledby="testimonials-title" className="relative overflow-hidden pb-[clamp(5rem,12vw,10rem)]">
      <h2 id="testimonials-title" className="sr-only">
        What clients say
      </h2>
      <Marquee duration={60} pauseOnHover gap="1.25rem" ariaLabel="Client testimonials">
        {testimonials.map((t, i) => (
          <figure key={t.name} className="glass flex w-[min(80vw,420px)] shrink-0 flex-col justify-between gap-8 rounded-[1.75rem] p-7">
            <Quote size={22} className="text-a1" aria-hidden="true" />
            <blockquote className="text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-11 w-11 place-items-center rounded-full font-display text-sm font-semibold text-white"
                style={{ background: `linear-gradient(135deg, ${avatarBg[i % avatarBg.length]})` }}
              >
                {initials(t.name)}
              </span>
              <span>
                <span className="block font-medium">{t.name}</span>
                <span className="block text-sm text-muted">{t.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  )
}
