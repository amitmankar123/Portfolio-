/**
 * Site content as the components use it. The values come from the database
 * (edit them at /admin); see store.ts for loading and defaults.ts for fallbacks.
 */
import { getData } from './store'
import { skillIcons } from './icons'
import type { SimpleIcon } from './types'

export type { SimpleIcon } from './types'

const { content } = getData()

export const site = {
  ...content.profile,
  // Formspree form ID (https://formspree.io). Set VITE_FORMSPREE_ID in .env.
  formspreeId: (import.meta.env.VITE_FORMSPREE_ID as string | undefined) ?? '',
}

export const nav = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

export const { about, services, experience, testimonials, headings } = content
export const marqueeWords = headings.marquee

export type Skill = { name: string; icon?: SimpleIcon; note: string }
export type SkillGroup = { title: string; skills: Skill[] }

export const skillGroups: SkillGroup[] = content.skills.map((g) => ({
  title: g.title,
  skills: g.skills.map((s) => ({ ...s, icon: skillIcons[s.icon] })),
}))
