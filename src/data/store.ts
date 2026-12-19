import { defaultContent, defaultProjects } from './defaults'
import type { SiteData } from './types'

let data: SiteData = { content: defaultContent, projects: defaultProjects }

/**
 * Loads the live content. Must finish before config.ts / projects.ts are imported
 * (main.tsx does this). If the API is down, the built-in defaults are used.
 */
export async function loadContent() {
  try {
    const res = await fetch('/api/content', { signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = (await res.json()) as SiteData
    if (!json.content || !Array.isArray(json.projects)) throw new Error('Unexpected response')
    data = json
  } catch (err) {
    console.warn('Content API unavailable, showing the built-in content.', err)
  }
}

export const getData = () => data
