import { ArrowDown, ArrowUp, FileText, LoaderCircle, Plus, Trash2, Upload } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { errorText, uploadFile } from './api'
import { useField } from './form'
import { buttonDanger, buttonQuiet, iconButton, inputClass } from './ui'

type Base = { path: string; label: string; hint?: string }

function Note({ id, hint, error }: { id?: string; hint?: string; error?: string }) {
  if (!hint && !error) return null
  return (
    <p id={id} className={`mt-1.5 text-sm ${error ? 'text-a3' : 'text-muted'}`}>
      {error || hint}
    </p>
  )
}

function Wrap({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0" data-error={error ? '' : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      <Note id={`${id}-note`} hint={hint} error={error} />
    </div>
  )
}

const inputProps = (id: string, error?: string, hint?: string) => ({
  id,
  'aria-invalid': !!error,
  'aria-describedby': error || hint ? `${id}-note` : undefined,
  className: `${inputClass} ${error ? 'border-a3' : 'border-line-strong'}`,
})

type TextProps = Base & { type?: string; rows?: number; placeholder?: string; autoComplete?: string }

export function Text({ path, label, hint, type = 'text', rows, placeholder, autoComplete = 'off' }: TextProps) {
  const id = useId()
  const { value, set, error } = useField<string | undefined>(path)
  const props = {
    ...inputProps(id, error, hint),
    value: value ?? '',
    placeholder,
    autoComplete,
    onChange: (e: { target: { value: string } }) => set(e.target.value),
  }
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
    </Wrap>
  )
}

export function NumberField({ path, label, hint }: Base) {
  const id = useId()
  const { value, set, error } = useField<number | ''>(path)
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <input
        {...inputProps(id, error, hint)}
        type="number"
        inputMode="numeric"
        value={value ?? ''}
        onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))}
      />
    </Wrap>
  )
}

export function Select({ path, label, hint, options }: Base & { options: { value: string; label: string }[] }) {
  const id = useId()
  const { value, set, error } = useField<string>(path)
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <select {...inputProps(id, error, hint)} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-bg text-fg">
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  )
}

export function Toggle({ path, label }: { path: string; label: string }) {
  const { value, set } = useField<boolean>(path)
  return (
    <label className="flex min-h-11 items-center gap-3 font-medium">
      <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} className="h-5 w-5 accent-[var(--a1)]" />
      {label}
    </label>
  )
}

/** Edits a list of short texts in one box, separated by commas or by lines. */
export function TextList({ path, label, hint, by }: Base & { by: 'comma' | 'line' }) {
  const id = useId()
  const { value, set, errors } = useField<string[]>(path)
  // Keep what was typed, so a trailing comma or blank line isn't removed mid-typing
  const [raw, setRaw] = useState(() => value.join(by === 'comma' ? ', ' : '\n'))
  // The server points at one item ("stack.2"); show that on the box
  const bad = value.findIndex((_, i) => errors[`${path}.${i}`])
  const error = errors[path] ?? (bad >= 0 ? `Item ${bad + 1}: ${errors[`${path}.${bad}`]}` : undefined)
  const props = {
    ...inputProps(id, error, hint),
    value: raw,
    onChange: (e: { target: { value: string } }) => {
      setRaw(e.target.value)
      const items = e.target.value.split(by === 'comma' ? ',' : '\n').map((s) => s.trim())
      set([...new Set(items.filter(Boolean))])
    },
  }
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      {by === 'line' ? <textarea rows={4} {...props} /> : <input type="text" {...props} />}
    </Wrap>
  )
}

type FileKind = 'image' | 'pdf'
const ACCEPT = { image: 'image/jpeg,image/png,image/webp,image/gif,image/avif', pdf: 'application/pdf' }

function useUpload(kind: FileKind, onDone: (url: string) => void) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pick = async (file?: File) => {
    if (!file) return
    setError('')
    if (file.size > 8 * 1024 * 1024) return setError('The file is larger than 8 MB.')
    if ((file.type === 'application/pdf') !== (kind === 'pdf')) return setError(kind === 'pdf' ? 'Choose a PDF.' : 'Choose an image.')
    setBusy(true)
    try {
      onDone((await uploadFile(file)).url)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, pick, kind }
}

function UploadButton({ label, name, upload }: { label: string; name: string; upload: ReturnType<typeof useUpload> }) {
  const { busy, pick, kind } = upload
  return (
    <label className={`${buttonQuiet} relative cursor-pointer focus-within:ring-2 focus-within:ring-a1`}>
      {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
      {busy ? 'Uploading…' : label}
      <input
        type="file"
        className="sr-only"
        aria-label={`${label}: ${name}`}
        disabled={busy}
        accept={ACCEPT[kind]}
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = '' // lets the same file be picked again
        }}
      />
    </label>
  )
}

export function ImageField({ path, label, hint, tall }: Base & { tall?: boolean }) {
  const { value, set, error } = useField<string>(path)
  const upload = useUpload('image', set)
  const shape = tall ? 'aspect-[4/5] w-40' : 'aspect-[16/10] w-56'
  return (
    <div data-error={error ? '' : undefined}>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-end gap-4">
        {value ? (
          <img src={value} alt={`Current: ${label}`} className={`${shape} rounded-lg border border-line object-cover`} />
        ) : (
          <div className={`${shape} grid place-items-center rounded-lg border border-dashed border-line-strong text-sm text-muted`}>No image</div>
        )}
        <UploadButton label={value ? 'Replace image' : 'Upload image'} name={label} upload={upload} />
      </div>
      <Note hint={hint} error={upload.error || error} />
    </div>
  )
}

export function PdfField({ path, label, hint }: Base) {
  const { value, set, error } = useField<string>(path)
  const upload = useUpload('pdf', set)
  return (
    <div data-error={error ? '' : undefined}>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <a href={value} target="_blank" rel="noreferrer" className={buttonQuiet}>
            <FileText size={16} aria-hidden="true" /> Open current PDF
          </a>
        )}
        <UploadButton label={value ? 'Replace PDF' : 'Upload PDF'} name={label} upload={upload} />
        {value && (
          <button type="button" className={buttonDanger} onClick={() => set('')}>
            Remove
          </button>
        )}
      </div>
      <Note hint={hint} error={upload.error || error} />
    </div>
  )
}

export function Gallery({ path, label, hint }: Base) {
  const { value, set, error } = useField<string[]>(path)
  const upload = useUpload('image', (url) => set([...value, url]))
  return (
    <div data-error={error ? '' : undefined}>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      {value.length > 0 && (
        <ul className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {value.map((src, i) => (
            <li key={`${src}-${i}`} className="overflow-hidden rounded-lg border border-line">
              <img src={src} alt={`Gallery image ${i + 1}`} loading="lazy" className="aspect-[14/9] w-full object-cover" />
              <RowTools name={`image ${i + 1}`} index={i} items={value} onChange={set} />
            </li>
          ))}
        </ul>
      )}
      <UploadButton label="Add image" name={label} upload={upload} />
      <Note hint={hint} error={upload.error || error} />
    </div>
  )
}

type RowToolsProps<T> = { name: string; index: number; items: T[]; onChange: (v: T[]) => void; min?: number }

function RowTools<T>({ name, index, items, onChange, min = 0 }: RowToolsProps<T>) {
  const move = (by: number) => {
    const next = [...items]
    next.splice(index + by, 0, ...next.splice(index, 1))
    onChange(next)
  }
  return (
    <div className="flex justify-end">
      <button type="button" className={iconButton} disabled={index === 0} onClick={() => move(-1)} aria-label={`Move ${name} up`}>
        <ArrowUp size={16} />
      </button>
      <button type="button" className={iconButton} disabled={index === items.length - 1} onClick={() => move(1)} aria-label={`Move ${name} down`}>
        <ArrowDown size={16} />
      </button>
      <button
        type="button"
        className={`${iconButton} hover:text-a3`}
        disabled={items.length <= min}
        onClick={() => onChange(items.filter((_, i) => i !== index))}
        aria-label={`Delete ${name}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

type ListProps<T> = {
  /** '' when the whole form value is the list */
  path: string
  /** Singular, lowercase: "service" */
  item: string
  empty: T
  min?: number
  max?: number
  children: (path: string) => ReactNode
}

/** Rows that can be added, deleted and reordered. */
export function List<T>({ path, item, empty, min, max = 40, children }: ListProps<T>) {
  const { value, set, error } = useField<T[]>(path)
  // Stable React keys, so each row keeps its own typed text while being moved
  const [keys, setKeys] = useState(() => value.map((_, i) => i))
  const [nextKey, setNextKey] = useState(value.length)

  const change = (nextKeys: number[]) => {
    set(nextKeys.map((k) => value[keys.indexOf(k)]))
    setKeys(nextKeys)
  }

  return (
    <div className="space-y-4" data-error={error ? '' : undefined}>
      {keys.map((key, i) => (
        <div key={key} className="rounded-xl border border-line p-4 md:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted first-letter:uppercase">
              {item} {i + 1}
            </h3>
            <RowTools name={`${item} ${i + 1}`} index={i} items={keys} onChange={change} min={min} />
          </div>
          <div className="space-y-4">{children(path ? `${path}.${i}` : String(i))}</div>
        </div>
      ))}
      {value.length < max && (
        <button
          type="button"
          className={buttonQuiet}
          onClick={() => {
            set([...value, empty])
            setKeys([...keys, nextKey])
            setNextKey(nextKey + 1)
          }}
        >
          <Plus size={16} aria-hidden="true" /> Add {item}
        </button>
      )}
      <Note error={error} />
    </div>
  )
}
