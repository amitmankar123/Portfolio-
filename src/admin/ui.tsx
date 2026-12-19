import type { ReactNode } from 'react'

const button =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45'
export const buttonPrimary = `${button} bg-fg text-bg hover:opacity-85`
export const buttonQuiet = `${button} border border-line-strong hover:bg-[var(--card-hover)]`
export const buttonDanger = `${button} text-a3 hover:bg-[var(--card-hover)]`
export const iconButton =
  'grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-[var(--card-hover)] hover:text-fg disabled:opacity-30 sm:h-9 sm:w-9'
export const inputClass =
  'w-full rounded-lg border bg-bg px-3 py-2.5 text-base outline-none transition-colors focus:border-a1 focus:ring-2 focus:ring-a1/30'

export function PageTitle({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{title}</h1>
        {hint && <p className="mt-2 max-w-[60ch] text-muted">{hint}</p>}
      </div>
      {action}
    </header>
  )
}

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-bg-elev p-5 md:p-6">
      {title && <h2 className="mb-5 text-lg font-semibold">{title}</h2>}
      <div className="space-y-5">{children}</div>
    </section>
  )
}

export const Columns = ({ children }: { children: ReactNode }) => <div className="grid gap-5 sm:grid-cols-2">{children}</div>
