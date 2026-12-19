import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Copy, LoaderCircle, Send } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { headings, site } from '../data/config'
import { gsap, SplitText, useGSAP } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/device'
import { useToast } from '../components/Toast'
import MagneticButton from '../components/MagneticButton'
import BrandIcon from '../components/BrandIcon'

type Fields = { name: string; email: string; message: string }
type Errors = Partial<Record<keyof Fields, string>>
type Status = 'idle' | 'sending' | 'sent' | 'error'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(f: Fields): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = 'Enter your name.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter an email address like you@example.com.'
  if (f.message.trim().length < 10) e.message = 'Write at least 10 characters so I know what you need.'
  return e
}

/** Input with a floating label. */
function Field({
  id,
  label,
  value,
  error,
  onChange,
  type = 'text',
  multiline,
  autoComplete,
}: {
  id: keyof Fields
  label: string
  value: string
  error?: string
  onChange: (v: string) => void
  type?: string
  multiline?: boolean
  autoComplete?: string
}) {
  const shared = {
    id,
    name: id,
    value,
    placeholder: ' ',
    autoComplete,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${id}-error` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    className: `peer w-full resize-none border-b bg-transparent pb-3 pt-7 text-lg outline-none transition-colors ${
      error ? 'border-a3' : 'border-line-strong focus:border-fg'
    }`,
  }
  return (
    <div className="relative">
      {multiline ? <textarea rows={4} {...shared} /> : <input type={type} {...shared} />}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-7 origin-left text-lg text-muted transition-all duration-300 ease-[var(--ease-expo)] peer-focus:top-0 peer-focus:scale-75 peer-focus:text-fg peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:scale-75"
      >
        {label}
      </label>
      <span className="bg-gradient absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-expo)] peer-focus:scale-x-100" />
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 text-sm text-a3"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function SuccessMark() {
  return (
    <motion.svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
      <motion.circle
        cx="42" cy="42" r="38" fill="none" stroke="url(#ok-g)" strokeWidth="3"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: 'easeOut' }}
      />
      <motion.path
        d="M26 43 L37 54 L59 31" fill="none" stroke="url(#ok-g)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.55, ease: 'easeOut' }}
      />
      <defs>
        <linearGradient id="ok-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--a1)" />
          <stop offset="0.5" stopColor="var(--a2)" />
          <stop offset="1" stopColor="var(--a3)" />
        </linearGradient>
      </defs>
    </motion.svg>
  )
}

export default function Contact() {
  const { show } = useToast()
  const headRef = useRef<HTMLHeadingElement>(null)
  const [fields, setFields] = useState<Fields>({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')

  useGSAP(() => {
    if (prefersReducedMotion() || !headRef.current) return
    const split = SplitText.create(headRef.current, {
      type: 'words',
      mask: 'words',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.words, {
          yPercent: 110,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: { trigger: headRef.current, start: 'top 85%', once: true },
        }),
    })
    return () => split.revert()
  })

  const set = (k: keyof Fields) => (v: string) => {
    setFields((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      show('Copied! Email is on your clipboard')
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(fields)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }

    // No Formspree ID configured → open the visitor's mail app with the message prefilled
    if (!site.formspreeId) {
      const body = encodeURIComponent(`${fields.message}\n\n— ${fields.name} (${fields.email})`)
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Hello from ${fields.name}`)}&body=${body}`
      setStatus('sent')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${site.formspreeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('sent')
      setFields({ name: '', email: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y container-x relative">
      <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
        <span className="label-mono">(06) — Contact</span>
        <span className="label-mono">Replies within 24h</span>
      </div>

      <h2
        id="contact-title"
        ref={headRef}
        className="max-w-[14ch] font-display text-[clamp(3rem,9vw,9.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]"
      >
        {headings.contact}
      </h2>

      <div className="mt-14 grid gap-16 md:mt-20 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        {/* Email + socials */}
        <div className="flex flex-col gap-10">
          <div>
            <p className="label-mono mb-4">Email me</p>
            <button
              type="button"
              onClick={copyEmail}
              data-cursor-label="Copy"
              className="group inline-flex max-w-full items-center gap-3 text-left font-display text-[clamp(1.5rem,3.4vw,2.8rem)] font-medium tracking-[-0.02em]"
            >
              <span className="link-underline break-all">{site.email}</span>
              <Copy size={22} className="shrink-0 text-muted transition-colors group-hover:text-fg" aria-hidden="true" />
              <span className="sr-only">(copy to clipboard)</span>
            </button>
            {site.phone && (
              <p className="mt-4 text-lg">
                <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="link-underline">
                  {site.phone}
                </a>
              </p>
            )}
          </div>

          <div>
            <p className="label-mono mb-4">Find me online</p>
            <ul className="flex flex-wrap gap-3">
              {site.socials.map((s) => (
                <li key={s.name}>
                  <MagneticButton
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.name}
                    strength={0.5}
                    className="h-14 w-14 rounded-full border border-line-strong transition-colors hover:border-transparent hover:bg-fg hover:text-bg"
                  >
                    <BrandIcon icon={s.icon} size={19} />
                  </MagneticButton>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Form */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {status === 'sent' ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="glass flex min-h-[420px] flex-col items-center justify-center gap-5 rounded-[2rem] p-10 text-center"
                role="status"
              >
                <SuccessMark />
                <h3 className="font-display text-3xl font-semibold">Message sent</h3>
                <p className="max-w-[36ch] text-muted">
                  Thanks for reaching out. I&rsquo;ll reply to your email within a day.
                </p>
                <button type="button" onClick={() => setStatus('idle')} className="link-underline mt-2 text-sm font-medium">
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={submit}
                noValidate
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
                aria-label="Contact form"
              >
                <div className="grid gap-8 sm:grid-cols-2">
                  <Field id="name" label="Your name" value={fields.name} error={errors.name} onChange={set('name')} autoComplete="name" />
                  <Field id="email" label="Email" type="email" value={fields.email} error={errors.email} onChange={set('email')} autoComplete="email" />
                </div>
                <Field id="message" label="Tell me about your project" multiline value={fields.message} error={errors.message} onChange={set('message')} />

                {status === 'error' && (
                  <p role="alert" className="text-sm text-a3">
                    The message didn&rsquo;t go through. Check your connection and try again, or email me directly.
                  </p>
                )}

                <MagneticButton
                  type="submit"
                  disabled={status === 'sending'}
                  data-cursor-label="Send"
                  className="bg-gradient h-16 w-full rounded-full px-8 text-lg font-semibold text-[var(--on-accent)] disabled:opacity-70 sm:w-auto"
                >
                  {status === 'sending' ? (
                    <>
                      Sending <LoaderCircle size={18} className="animate-spin" />
                    </>
                  ) : (
                    <>
                      Send message <Send size={18} />
                    </>
                  )}
                </MagneticButton>
                {!site.formspreeId && (
                  <p className="flex items-center gap-1 text-xs text-muted">
                    Opens your email app <ArrowUpRight size={12} aria-hidden="true" />
                  </p>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
