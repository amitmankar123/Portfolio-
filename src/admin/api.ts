import { createContext, useContext } from 'react'
import type { Content, Project, SectionName, SiteData } from '../data/types'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Messages per field path, e.g. { "stats.0.value": "Enter a number." } */
    readonly fields: Record<string, string> = {},
  ) {
    super(message)
  }
}

export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Can’t reach the server. Check your connection.', 0)
  }
  const json = await res.json().catch(() => null)
  if (!res.ok || json === null) {
    throw new ApiError(json?.error ?? 'The backend isn’t responding. Is it running?', res.status, json?.fields)
  }
  return json as T
}

export async function uploadFile(file: File) {
  const form = new FormData()
  form.append('file', file)
  return api<{ url: string; type: string }>('POST', '/files', form)
}

export const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong.')

/** The loaded site data, shared by every admin screen. */
type SiteCtx = {
  data: SiteData
  setContent: <K extends SectionName>(name: K, value: Content[K]) => void
  setProjects: (projects: Project[]) => void
}
export const SiteContext = createContext<SiteCtx | null>(null)
export const useSite = () => useContext(SiteContext)!
