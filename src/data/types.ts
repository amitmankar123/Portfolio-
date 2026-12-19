/** Content types shared by the site, the admin panel and the server. */
export type SimpleIcon = { title: string; path: string; hex: string }

export const projectCategories = ['Web', 'Mobile', 'UI-UX', '3D'] as const
export type ProjectCategory = (typeof projectCategories)[number]

export const socialIcons = ['github', 'linkedin', 'x', 'dribbble', 'instagram', 'facebook', 'youtube', 'whatsapp'] as const
export type SocialIcon = (typeof socialIcons)[number]

export type Project = {
  slug: string
  title: string
  year: number
  role: string
  category: ProjectCategory
  description: string
  stack: string[]
  cover: string
  /** Optional short muted .mp4/.webm that plays on hover */
  video?: string
  live?: string
  github?: string
  /** Detail page */
  problem: string
  solution: string
  process: { title: string; text: string }[]
  results: { value: string; label: string }[]
  gallery: string[]
}

export type Content = {
  profile: {
    name: string
    initials: string
    role: string
    tagline: string
    portrait: string
    /** Empty month = the current month */
    availability: { show: boolean; label: string; month: string }
    email: string
    phone: string
    resumeUrl: string
    location: { city: string; country: string; timeZone: string }
    socials: { name: string; href: string; icon: SocialIcon }[]
  }
  about: {
    bio: string
    stats: { value: number; suffix: string; label: string }[]
    currently: { building: string; learning: string }
  }
  /** icon is a key of skillIcons (icons.ts) */
  skills: { title: string; skills: { name: string; icon: string; note: string }[] }[]
  services: { title: string; description: string; tags: string[]; image: string }[]
  experience: { org: string; role: string; period: string; points: string[] }[]
  testimonials: { quote: string; name: string; role: string }[]
  headings: {
    about: string
    work: string
    skills: string
    services: string
    experience: string
    contact: string
    marquee: string[]
  }
}

export type SectionName = keyof Content
export type SiteData = { content: Content; projects: Project[] }
