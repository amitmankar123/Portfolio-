/**
 * ============================================================
 *  SITE CONFIG — edit this file to change almost all content.
 *  Projects live in ./projects.ts.
 *  Anything marked PLACEHOLDER is sample content to replace.
 * ============================================================
 */
import {
  siCss,
  siDocker,
  siExpress,
  siFigma,
  siFirebase,
  siFramer,
  siGit,
  siGithubactions,
  siGraphql,
  siGreensock,
  siHtml5,
  siJavascript,
  siJest,
  siLinux,
  siMongodb,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siRedux,
  siSocketdotio,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVercel,
  siVite,
  siBlender,
  siNotion,
} from 'simple-icons'

export type SimpleIcon = { title: string; path: string; hex: string }

export const site = {
  name: 'Amit Mankar',
  firstName: 'Amit',
  lastName: 'Mankar',
  initials: 'AM',
  role: 'Full Stack Developer',
  tagline:
    'I build full-stack web apps end to end, from the database schema to the last pixel of the interface.',

  // Availability badge. Set to null to hide it. `month` = null shows the current month.
  availability: { label: 'Available for work', month: null as string | null },

  email: 'hello@amitmankar.dev', // PLACEHOLDER
  resumeUrl: '/resume.pdf', // drop your PDF into /public/resume.pdf

  location: { city: 'Mumbai', country: 'India', timeZone: 'Asia/Kolkata' }, // PLACEHOLDER city

  // Formspree form ID (https://formspree.io). Set VITE_FORMSPREE_ID in .env, or paste it here.
  formspreeId: (import.meta.env.VITE_FORMSPREE_ID as string | undefined) ?? '',

  socials: [
    { name: 'GitHub', href: 'https://github.com/amitmankar', icon: 'github' }, // PLACEHOLDER URLs
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/amitmankar', icon: 'linkedin' },
    { name: 'X / Twitter', href: 'https://x.com/amitmankar', icon: 'x' },
    { name: 'Dribbble', href: 'https://dribbble.com/amitmankar', icon: 'dribbble' },
    { name: 'Instagram', href: 'https://instagram.com/amitmankar', icon: 'instagram' },
  ] as const,
}

export const nav = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

export const marqueeWords = ['Full Stack', 'Development', 'APIs', 'Motion', '3D', 'Design']

export const about = {
  bio: `I'm Amit, a full stack developer who cares as much about the query plan as the hover state. I take products from a rough idea to a deployed, monitored app: designing the data model, writing typed APIs, and building interfaces that feel quick and alive. I like small teams, clear problems and shipping often.`,
  stats: [
    { value: 3, suffix: '+', label: 'Years building' }, // PLACEHOLDER numbers
    { value: 40, suffix: '+', label: 'Projects shipped' },
    { value: 20, suffix: '+', label: 'Happy clients' },
  ],
  currently: {
    building: 'A real-time collaboration engine with CRDTs', // PLACEHOLDER
    learning: 'Rust and WebAssembly',
  },
}

export type Skill = { name: string; icon: SimpleIcon; note: string }
export type SkillGroup = { title: string; skills: Skill[] }

export const skillGroups: SkillGroup[] = [
  {
    title: 'Frontend',
    skills: [
      { name: 'React', icon: siReact, note: 'Daily driver' },
      { name: 'Next.js', icon: siNextdotjs, note: 'App Router, RSC' },
      { name: 'TypeScript', icon: siTypescript, note: 'Everywhere' },
      { name: 'JavaScript', icon: siJavascript, note: 'ES2024+' },
      { name: 'Tailwind CSS', icon: siTailwindcss, note: 'Design systems' },
      { name: 'Redux', icon: siRedux, note: 'RTK + Query' },
      { name: 'Three.js', icon: siThreedotjs, note: 'R3F, shaders' },
      { name: 'GSAP', icon: siGreensock, note: 'Scroll motion' },
      { name: 'HTML5', icon: siHtml5, note: 'Semantic, accessible' },
      { name: 'CSS', icon: siCss, note: 'Grid, container queries' },
    ],
  },
  {
    title: 'Backend',
    skills: [
      { name: 'Node.js', icon: siNodedotjs, note: 'APIs and workers' },
      { name: 'Express', icon: siExpress, note: 'REST services' },
      { name: 'PostgreSQL', icon: siPostgresql, note: 'Schema design' },
      { name: 'MongoDB', icon: siMongodb, note: 'Aggregations' },
      { name: 'Redis', icon: siRedis, note: 'Caching, queues' },
      { name: 'GraphQL', icon: siGraphql, note: 'Apollo, Yoga' },
      { name: 'Prisma', icon: siPrisma, note: 'Typed ORM' },
      { name: 'Socket.io', icon: siSocketdotio, note: 'Real-time' },
      { name: 'Firebase', icon: siFirebase, note: 'Auth, Firestore' },
      { name: 'Supabase', icon: siSupabase, note: 'Postgres + auth' },
      { name: 'Python', icon: siPython, note: 'Scripts, FastAPI' },
    ],
  },
  {
    title: 'Design',
    skills: [
      { name: 'Figma', icon: siFigma, note: 'UI and prototypes' },
      { name: 'Framer Motion', icon: siFramer, note: 'Interaction' },
      { name: 'Blender', icon: siBlender, note: 'Basic modelling' },
      { name: 'Notion', icon: siNotion, note: 'Specs and docs' },
    ],
  },
  {
    title: 'Tools',
    skills: [
      { name: 'Git', icon: siGit, note: 'Trunk-based flow' },
      { name: 'Docker', icon: siDocker, note: 'Compose, multi-stage' },
      { name: 'GitHub Actions', icon: siGithubactions, note: 'CI/CD' },
      { name: 'Vercel', icon: siVercel, note: 'Edge deploys' },
      { name: 'Nginx', icon: siNginx, note: 'Reverse proxy' },
      { name: 'Linux', icon: siLinux, note: 'VPS ops' },
      { name: 'Postman', icon: siPostman, note: 'API testing' },
      { name: 'Jest', icon: siJest, note: 'Unit tests' },
      { name: 'Vite', icon: siVite, note: 'Tooling' },
    ],
  },
]

export const services = [
  {
    title: 'Web Development',
    description:
      'Full-stack web apps with React or Next.js on the front and Node with Postgres or MongoDB behind it. Auth, payments, dashboards and APIs, deployed with CI and monitoring.',
    tags: ['React / Next.js', 'Node APIs', 'Databases', 'Deployment'],
    image: '/projects/ledgerly-cover.webp',
  },
  {
    title: 'UI/UX Design',
    description:
      'From user flows and wireframes to a polished Figma system that maps one-to-one onto components, so nothing gets lost between design and code.',
    tags: ['User flows', 'Wireframes', 'Design systems', 'Prototypes'],
    image: '/projects/haven-cover.webp',
  },
  {
    title: 'Motion & Interaction',
    description:
      'Scroll stories, micro-interactions and WebGL moments that make an interface feel responsive without slowing it down or ignoring reduced-motion settings.',
    tags: ['GSAP', 'Framer Motion', 'Three.js', 'Shaders'],
    image: '/projects/nebula-cover.webp',
  },
  {
    title: 'Branding',
    description:
      'Logo marks, type pairings and color systems for early products, delivered as a small brand kit and applied straight into the product UI.',
    tags: ['Identity', 'Type & color', 'Brand kit', 'Landing pages'],
    image: '/projects/orbit-cover.webp',
  },
]

// PLACEHOLDER — replace with your real history
export const experience = [
  {
    org: 'Freelance',
    role: 'Full Stack Developer',
    period: '2024 — Present',
    points: [
      'Shipped 15+ client products, from SaaS dashboards to e-commerce storefronts.',
      'Cut average page load from 3.8s to 1.2s through SSR, image pipelines and caching.',
      'Own projects end to end: scoping, design, build, deployment and support.',
    ],
  },
  {
    org: 'Pixelforge Studio',
    role: 'Software Engineer',
    period: '2023 — 2024',
    points: [
      'Built a multi-tenant booking platform serving 12k monthly users.',
      'Introduced TypeScript and a shared component library across three apps.',
      'Set up CI/CD with GitHub Actions and Docker, cutting release time by 70%.',
    ],
  },
  {
    org: 'Brightlane Tech',
    role: 'Full Stack Intern',
    period: '2022 — 2023',
    points: [
      'Developed REST endpoints and admin tools in Node.js and MongoDB.',
      'Rebuilt the marketing site in Next.js, lifting Lighthouse performance from 54 to 97.',
    ],
  },
  {
    org: 'University of Mumbai',
    role: 'B.E. Computer Engineering',
    period: '2019 — 2023',
    points: [
      'Final-year project: real-time attendance system using face recognition.',
      'Led the college coding club and ran weekly web development workshops.',
    ],
  },
]

// PLACEHOLDER testimonials
export const testimonials = [
  {
    quote: 'Amit took our half-finished MVP and turned it into a product we could actually sell. Fast, communicative and sharp on detail.',
    name: 'Riya Sharma',
    role: 'Founder, Ledgerly',
  },
  {
    quote: 'Rare mix of backend depth and a real eye for UI. The dashboard he built is the part of the product customers mention most.',
    name: 'Daniel Okafor',
    role: 'CTO, Forge Labs',
  },
  {
    quote: 'He asked the questions nobody else did, then shipped two weeks early. We have kept him on for every release since.',
    name: 'Meera Iyer',
    role: 'Product Lead, Haven',
  },
  {
    quote: 'The 3D configurator doubled our time-on-page. Smooth on phones, too, which we did not think was possible.',
    name: 'Lucas Martin',
    role: 'Marketing Director, Nebula',
  },
  {
    quote: 'Clean code, clear docs, and a handover our in-house team could pick up on day one.',
    name: 'Sana Kapoor',
    role: 'Engineering Manager, Orbit',
  },
]
