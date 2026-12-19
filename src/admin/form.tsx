import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import { useToast } from '../components/Toast'
import { ApiError, errorText } from './api'
import { buttonPrimary, buttonQuiet } from './ui'

/* Fields address their value by path ("stats.0.label"), matching the server's error paths. */
type FormCtx = {
  get: (path: string) => unknown
  set: (path: string, value: unknown) => void
  errors: Record<string, string>
}
const Ctx = createContext<FormCtx | null>(null)

export function useField<T>(path: string) {
  const form = useContext(Ctx)
  if (!form) throw new Error('Fields must be inside <Form>')
  return { value: form.get(path) as T, set: (v: T) => form.set(path, v), error: form.errors[path], errors: form.errors }
}

const getIn = (obj: unknown, path: string) =>
  path === '' ? obj : path.split('.').reduce<any>((o, key) => o?.[key], obj)

function setIn(obj: any, keys: string[], value: unknown): any {
  if (!keys.length) return value
  const [key, ...rest] = keys
  const copy = Array.isArray(obj) ? [...obj] : { ...obj }
  copy[key] = setIn(obj?.[key], rest, value)
  return copy
}

type Props<T> = {
  initial: T
  /** Saves and returns the stored value. */
  onSave: (value: T) => Promise<T>
  /** Runs after a successful save, when leaving the page is safe. */
  onSaved?: (value: T) => void
  saveLabel?: string
  children: ReactNode
}

export function Form<T>({ initial, onSave, onSaved, saveLabel = 'Save changes', children }: Props<T>) {
  const { show } = useToast()
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const scrollToError = useRef(false)

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const dirtyRef = useRef(dirty)
  dirtyRef.current = dirty

  // Warn before losing edits: in-app navigation, then tab close / reload
  const blocker = useBlocker(() => dirtyRef.current)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('You have unsaved changes. Leave without saving?')) blocker.proceed()
    else blocker.reset()
  }, [blocker])
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  // After a rejected save, show the first problem
  useEffect(() => {
    if (!scrollToError.current) return
    scrollToError.current = false
    formRef.current?.querySelector('[data-error]')?.scrollIntoView({ block: 'center' })
  }, [errors])

  const save = async () => {
    setBusy(true)
    setMessage('')
    try {
      const value = await onSave(draft)
      setErrors({})
      setSaved(value)
      setDraft(value)
      setVersion((v) => v + 1)
      dirtyRef.current = false
      show('Saved')
      onSaved?.(value)
    } catch (err) {
      scrollToError.current = true
      setMessage(errorText(err))
      setErrors(err instanceof ApiError ? { ...err.fields } : {})
    } finally {
      setBusy(false)
    }
  }

  const ctx: FormCtx = {
    get: (path) => getIn(draft, path),
    set: (path, value) => {
      setDraft((d) => setIn(d, path === '' ? [] : path.split('.'), value))
      // Clear this field's message and any below it (list rows may have moved)
      setErrors((e) =>
        Object.fromEntries(Object.entries(e).filter(([k]) => path !== '' && k !== path && !k.startsWith(`${path}.`))),
      )
    },
    errors,
  }

  return (
    <Ctx.Provider value={ctx}>
      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy) save()
        }}
      >
        {/* Remounts after save/discard so fields that keep raw text refresh */}
        <fieldset key={version} disabled={busy} className="min-w-0 space-y-6">
          {children}
        </fieldset>
        <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex flex-wrap items-center gap-3 border-t border-line bg-bg px-5 py-4 md:-mx-10 md:px-10">
          <button type="submit" disabled={busy || !dirty} className={buttonPrimary}>
            {busy ? 'Saving…' : saveLabel}
          </button>
          {dirty && !busy && (
            <button
              type="button"
              className={buttonQuiet}
              onClick={() => {
                setDraft(saved)
                setErrors({})
                setMessage('')
                setVersion((v) => v + 1)
              }}
            >
              Discard
            </button>
          )}
          <p role="status" className={`text-sm ${message ? 'text-a3' : 'text-muted'}`}>
            {message || (dirty ? 'Unsaved changes' : '')}
          </p>
        </div>
      </form>
    </Ctx.Provider>
  )
}
