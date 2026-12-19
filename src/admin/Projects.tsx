import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { projectCategories, type Project } from '../data/types'
import { api, errorText, useSite } from './api'
import { Gallery, ImageField, List, NumberField, Select, Text, TextList } from './fields'
import { Form, useField } from './form'
import { buttonPrimary, Columns, iconButton, PageTitle, Panel } from './ui'

export function ProjectList() {
  const { data, setProjects } = useSite()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { projects } = data

  const run = async (next: Project[], request: () => Promise<unknown>) => {
    setError('')
    setBusy(true)
    try {
      await request()
      setProjects(next)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  const move = (i: number, by: number) => {
    const next = [...projects]
    next.splice(i + by, 0, ...next.splice(i, 1))
    run(next, () => api('PUT', '/projects/order', { slugs: next.map((p) => p.slug) }))
  }
  const remove = (p: Project) => {
    if (!window.confirm(`Delete “${p.title}”? This can’t be undone.`)) return
    run(
      projects.filter((x) => x.slug !== p.slug),
      () => api('DELETE', `/projects/${p.slug}`),
    )
  }

  return (
    <>
      <PageTitle
        title="Projects"
        hint="Shown on the site in this order."
        action={
          <Link to="/admin/projects/new" className={buttonPrimary}>
            <Plus size={16} aria-hidden="true" /> Add project
          </Link>
        }
      />
      {error && (
        <p role="alert" className="mb-4 text-sm text-a3">
          {error}
        </p>
      )}
      {!projects.length && <p className="text-muted">No projects yet. Add your first one.</p>}
      <ul className="mb-10 divide-y divide-line overflow-hidden rounded-xl border border-line bg-bg-elev empty:hidden">
        {projects.map((p, i) => (
          <li key={p.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 md:p-4">
            <img src={p.cover} alt="" className="aspect-[16/10] w-20 shrink-0 rounded-md object-cover md:w-28" />
            <div className="min-w-0 flex-1">
              <Link to={`/admin/projects/${p.slug}`} className="block truncate font-semibold hover:underline">
                {p.title}
              </Link>
              <p className="truncate text-sm text-muted">
                {p.category}, {p.year}
              </p>
            </div>
            <div className="ml-auto flex">
              <button type="button" className={iconButton} disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label={`Move ${p.title} up`}>
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                className={iconButton}
                disabled={busy || i === projects.length - 1}
                onClick={() => move(i, 1)}
                aria-label={`Move ${p.title} down`}
              >
                <ArrowDown size={16} />
              </button>
              <a href={`/work/${p.slug}`} target="_blank" rel="noreferrer" className={iconButton} aria-label={`View ${p.title} on the site`}>
                <ExternalLink size={16} />
              </a>
              <Link to={`/admin/projects/${p.slug}`} className={iconButton} aria-label={`Edit ${p.title}`}>
                <Pencil size={16} />
              </Link>
              <button type="button" className={`${iconButton} hover:text-a3`} disabled={busy} onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

const blank = (): Project => ({
  slug: '',
  title: '',
  year: new Date().getFullYear(),
  role: '',
  category: 'Web',
  description: '',
  stack: [],
  cover: '',
  video: '',
  live: '',
  github: '',
  problem: '',
  solution: '',
  process: [],
  results: [],
  gallery: [],
})

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '')

function SlugField() {
  const { value: slug } = useField<string>('slug')
  const { value: title } = useField<string>('title')
  return (
    <Text
      path="slug"
      label="Page address"
      placeholder={slugify(title)}
      hint={`Opens at /work/${slug || slugify(title) || '…'}. Leave empty to use the title.`}
    />
  )
}

export function ProjectEditor() {
  const { slug } = useParams()
  const { data, setProjects } = useSite()
  const navigate = useNavigate()
  const existing = data.projects.find((p) => p.slug === slug)

  if (slug && !existing) {
    return (
      <>
        <PageTitle title="Project not found" />
        <Link to="/admin" className="underline">
          Back to projects
        </Link>
      </>
    )
  }

  return (
    <>
      <PageTitle title={existing ? existing.title : 'New project'} />
      <Form<Project>
        key={slug ?? 'new'}
        initial={existing ?? blank()}
        saveLabel={existing ? 'Save changes' : 'Add project'}
        onSave={(draft) => {
          const value = { ...draft, slug: draft.slug.trim() || slugify(draft.title) }
          return existing ? api<Project>('PUT', `/projects/${existing.slug}`, value) : api<Project>('POST', '/projects', value)
        }}
        onSaved={(saved) => {
          setProjects(existing ? data.projects.map((p) => (p.slug === existing.slug ? saved : p)) : [...data.projects, saved])
          if (!existing) navigate('/admin')
          else if (saved.slug !== existing.slug) navigate(`/admin/projects/${saved.slug}`, { replace: true })
        }}
      >
        <Panel title="Card">
          <Text path="title" label="Title" />
          <SlugField />
          <Text path="description" label="Short description" rows={2} />
          <Columns>
            <Select path="category" label="Type" options={projectCategories.map((c) => ({ value: c, label: c }))} />
            <NumberField path="year" label="Year" />
          </Columns>
          <Text path="role" label="Your role" placeholder="Full stack" />
          <TextList path="stack" label="Tech stack" hint="Separate with commas." by="comma" />
          <ImageField path="cover" label="Main image" hint="A wide image (16:10) works best." />
        </Panel>
        <Panel title="Links">
          <Text path="live" label="Live demo" type="url" placeholder="https://" hint="Leave empty to hide the button." />
          <Text path="github" label="GitHub" type="url" placeholder="https://" hint="Leave empty to hide the button." />
          <Text path="video" label="Hover video" placeholder="https://…/clip.mp4" hint="Optional. Link to a short, muted MP4 or WebM." />
        </Panel>
        <Panel title="Case study">
          <Text path="problem" label="The problem" rows={4} />
          <Text path="solution" label="The solution" rows={4} />
        </Panel>
        <Panel title="Process">
          <List path="process" item="step" max={12} empty={{ title: '', text: '' }}>
            {(p) => (
              <>
                <Text path={`${p}.title`} label="Title" />
                <Text path={`${p}.text`} label="Text" rows={2} />
              </>
            )}
          </List>
        </Panel>
        <Panel title="Results">
          <List path="results" item="result" max={9} empty={{ value: '', label: '' }}>
            {(p) => (
              <Columns>
                <Text path={`${p}.value`} label="Number" placeholder="+58%" />
                <Text path={`${p}.label`} label="Label" />
              </Columns>
            )}
          </List>
        </Panel>
        <Panel title="Gallery">
          <Gallery path="gallery" label="Screenshots" hint="The first image is shown at full width." />
        </Panel>
      </Form>
    </>
  )
}
