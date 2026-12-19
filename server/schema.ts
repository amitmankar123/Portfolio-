import { z } from 'zod'
import { projectCategories, socialIcons, type Content, type Project, type SectionName } from '../src/data/types'

const text = (max = 200) => z.string().trim().min(1, 'This can’t be empty.').max(max, `Use at most ${max} characters.`)
const optional = (max = 200) => z.string().trim().max(max, `Use at most ${max} characters.`)
const tags = z.array(text(80)).max(30)

const link = z
  .string()
  .trim()
  .max(500)
  .regex(/^https?:\/\/[^\s/]+\S*$/i, 'Enter a full link starting with https://')
/** A file on this site: an upload (/api/files/…) or something in /public. */
const sitePath = z.string().trim().max(500).regex(/^\/(?!\/)[^\s\\]*$/, 'Choose a file.')
const optionalLink = z.union([z.literal(''), link], 'Enter a full link starting with https://').optional()

const timeZone = z.string().refine((tz) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz })
    return tz.length > 0
  } catch {
    return false
  }
}, 'Enter a time zone such as Asia/Kolkata.')

export const sections: { [K in SectionName]: z.ZodType<Content[K]> } = {
  profile: z.object({
    name: text(60),
    initials: text(4),
    role: text(60),
    tagline: text(400),
    portrait: sitePath,
    availability: z.object({ show: z.boolean(), label: text(60), month: optional(40) }),
    email: z.email('Enter a valid email address.'),
    phone: z.string().trim().regex(/^$|^\+?[\d\s()-]{6,20}$/, 'Enter a phone number such as +91 98765 43210.'),
    resumeUrl: z.union([z.literal(''), sitePath], 'Choose a file.'),
    location: z.object({ city: text(60), country: text(60), timeZone }),
    socials: z.array(z.object({ name: text(40), href: link, icon: z.enum(socialIcons) })).max(12),
  }),
  about: z.object({
    bio: text(2000),
    stats: z
      .array(
        z.object({
          value: z.number('Enter a number.').int('Use a whole number.').min(0).max(1e9),
          suffix: optional(6),
          label: text(40),
        }),
      )
      .min(1)
      .max(3),
    currently: z.object({ building: text(200), learning: text(200) }),
  }),
  skills: z
    .array(
      z.object({
        title: text(40),
        skills: z.array(z.object({ name: text(40), icon: optional(40), note: optional(80) })).max(40),
      }),
    )
    .max(12),
  services: z.array(z.object({ title: text(60), description: text(1000), tags, image: sitePath })).max(12),
  experience: z
    .array(z.object({ org: text(80), role: text(80), period: text(40), points: z.array(text(400)).max(12) }))
    .max(30),
  testimonials: z.array(z.object({ quote: text(800), name: text(60), role: text(80) })).max(30),
  headings: z.object({
    about: text(120),
    work: text(120),
    skills: text(120),
    services: text(120),
    experience: text(120),
    contact: text(120),
    marquee: tags.min(1, 'Add at least one word.'),
  }),
}

export const projectSchema: z.ZodType<Project> = z.object({
  slug: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.')
    .refine((s) => s !== 'order', 'Choose another address.'),
  title: text(60),
  year: z.number('Enter a year.').int('Enter a year.').min(1990, 'Enter a year from 1990.').max(2100, 'Enter a year up to 2100.'),
  role: text(80),
  category: z.enum(projectCategories),
  description: text(400),
  stack: tags,
  cover: sitePath,
  video: z.union([z.literal(''), link, sitePath], 'Enter a full link starting with https://').optional(),
  live: optionalLink,
  github: optionalLink,
  problem: text(2000),
  solution: text(2000),
  process: z.array(z.object({ title: text(60), text: text(600) })).max(12),
  results: z.array(z.object({ value: text(20), label: text(60) })).max(9),
  gallery: z.array(sitePath).max(20),
})

export const orderSchema = z.object({ slugs: z.array(z.string()).max(500) })
