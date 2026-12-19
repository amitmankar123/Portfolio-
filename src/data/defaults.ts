/**
 * Starting content. The server copies it into an empty database once, and the
 * site shows it when the API can't be reached. Day-to-day edits happen in /admin,
 * not here. This file is shared with the server, so keep it free of browser code.
 */
import type { Content, Project } from './types'

export const defaultContent: Content = {
  profile: {
    name: 'Amit Mankar',
    initials: 'AM',
    role: 'Full Stack Developer',
    tagline:
      'I build full-stack web apps end to end, from the database schema to the last pixel of the interface.',
    portrait: '/portrait.webp',
    availability: { show: true, label: 'Available for work', month: '' },
    email: 'hello@amitmankar.dev',
    phone: '',
    resumeUrl: '',
    location: { city: 'Mumbai', country: 'India', timeZone: 'Asia/Kolkata' },
    socials: [
      { name: 'GitHub', href: 'https://github.com/amitmankar', icon: 'github' },
      { name: 'LinkedIn', href: 'https://www.linkedin.com/in/amitmankar', icon: 'linkedin' },
      { name: 'X / Twitter', href: 'https://x.com/amitmankar', icon: 'x' },
      { name: 'Dribbble', href: 'https://dribbble.com/amitmankar', icon: 'dribbble' },
      { name: 'Instagram', href: 'https://instagram.com/amitmankar', icon: 'instagram' },
    ],
  },
  about: {
    bio: `I'm Amit, a full stack developer who cares as much about the query plan as the hover state. I take products from a rough idea to a deployed, monitored app: designing the data model, writing typed APIs, and building interfaces that feel quick and alive. I like small teams, clear problems and shipping often.`,
    stats: [
      { value: 3, suffix: '+', label: 'Years building' },
      { value: 40, suffix: '+', label: 'Projects shipped' },
      { value: 20, suffix: '+', label: 'Happy clients' },
    ],
    currently: {
      building: 'A real-time collaboration engine with CRDTs',
      learning: 'Rust and WebAssembly',
    },
  },
  skills: [
    {
      title: 'Frontend',
      skills: [
        { name: 'React', icon: 'react', note: 'Daily driver' },
        { name: 'Next.js', icon: 'nextdotjs', note: 'App Router, RSC' },
        { name: 'TypeScript', icon: 'typescript', note: 'Everywhere' },
        { name: 'JavaScript', icon: 'javascript', note: 'ES2024+' },
        { name: 'Tailwind CSS', icon: 'tailwindcss', note: 'Design systems' },
        { name: 'Redux', icon: 'redux', note: 'RTK + Query' },
        { name: 'Three.js', icon: 'threedotjs', note: 'R3F, shaders' },
        { name: 'GSAP', icon: 'greensock', note: 'Scroll motion' },
        { name: 'HTML5', icon: 'html5', note: 'Semantic, accessible' },
        { name: 'CSS', icon: 'css', note: 'Grid, container queries' },
      ],
    },
    {
      title: 'Backend',
      skills: [
        { name: 'Node.js', icon: 'nodedotjs', note: 'APIs and workers' },
        { name: 'Express', icon: 'express', note: 'REST services' },
        { name: 'PostgreSQL', icon: 'postgresql', note: 'Schema design' },
        { name: 'MongoDB', icon: 'mongodb', note: 'Aggregations' },
        { name: 'Redis', icon: 'redis', note: 'Caching, queues' },
        { name: 'GraphQL', icon: 'graphql', note: 'Apollo, Yoga' },
        { name: 'Prisma', icon: 'prisma', note: 'Typed ORM' },
        { name: 'Socket.io', icon: 'socketdotio', note: 'Real-time' },
        { name: 'Firebase', icon: 'firebase', note: 'Auth, Firestore' },
        { name: 'Supabase', icon: 'supabase', note: 'Postgres + auth' },
        { name: 'Python', icon: 'python', note: 'Scripts, FastAPI' },
      ],
    },
    {
      title: 'Design',
      skills: [
        { name: 'Figma', icon: 'figma', note: 'UI and prototypes' },
        { name: 'Framer Motion', icon: 'framer', note: 'Interaction' },
        { name: 'Blender', icon: 'blender', note: 'Basic modelling' },
        { name: 'Notion', icon: 'notion', note: 'Specs and docs' },
      ],
    },
    {
      title: 'Tools',
      skills: [
        { name: 'Git', icon: 'git', note: 'Trunk-based flow' },
        { name: 'Docker', icon: 'docker', note: 'Compose, multi-stage' },
        { name: 'GitHub Actions', icon: 'githubactions', note: 'CI/CD' },
        { name: 'Vercel', icon: 'vercel', note: 'Edge deploys' },
        { name: 'Nginx', icon: 'nginx', note: 'Reverse proxy' },
        { name: 'Linux', icon: 'linux', note: 'VPS ops' },
        { name: 'Postman', icon: 'postman', note: 'API testing' },
        { name: 'Jest', icon: 'jest', note: 'Unit tests' },
        { name: 'Vite', icon: 'vite', note: 'Tooling' },
      ],
    },
  ],
  services: [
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
  ],
  experience: [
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
  ],
  testimonials: [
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
  ],
  headings: {
    about: 'Code, craft and a bias for shipping.',
    work: 'Selected Work',
    skills: 'The stack I reach for.',
    services: 'What I can do for you.',
    experience: 'The journey so far.',
    contact: 'Let’s build something cool together.',
    marquee: ['Full Stack', 'Development', 'APIs', 'Motion', '3D', 'Design'],
  },
}

export const defaultProjects: Project[] = [
  {
    slug: 'orbit',
    title: 'Orbit',
    year: 2026,
    role: 'Full stack · Lead',
    category: 'Web',
    description: 'A real-time team workspace that puts docs, chat and kanban boards in one live canvas.',
    stack: ['React', 'Node.js', 'Socket.io', 'MongoDB'],
    cover: '/projects/orbit-cover.webp',
    live: 'https://example.com',
    github: 'https://github.com/amitmankar',
    problem:
      'Small teams were juggling four tools to plan one sprint. Context lived in chat threads that nobody could find a week later.',
    solution:
      'One workspace where every card, doc and message is linked. Edits sync in under 80ms over WebSockets, with presence cursors and offline support.',
    process: [
      { title: 'Research', text: 'Interviewed 12 team leads and mapped where context got lost between tools.' },
      { title: 'Data model', text: 'Designed a document graph in MongoDB so any block can reference any other.' },
      { title: 'Real-time layer', text: 'Socket.io rooms with optimistic updates and server reconciliation.' },
      { title: 'Ship & measure', text: 'Beta with 40 teams, weekly releases, and product analytics from day one.' },
    ],
    results: [
      { value: '80ms', label: 'Median sync latency' },
      { value: '3.2k', label: 'Weekly active users' },
      { value: '-46%', label: 'Tools per team' },
    ],
    gallery: ['/projects/orbit-1.webp', '/projects/orbit-2.webp', '/projects/orbit-3.webp'],
  },
  {
    slug: 'ledgerly',
    title: 'Ledgerly',
    year: 2025,
    role: 'Full stack',
    category: 'Web',
    description: 'Invoicing and subscription billing for freelancers, with Stripe payouts and tax-ready reports.',
    stack: ['Next.js', 'Tailwind', 'Stripe', 'PostgreSQL'],
    cover: '/projects/ledgerly-cover.webp',
    live: 'https://example.com',
    github: 'https://github.com/amitmankar',
    problem:
      'Freelancers were chasing late payments by email and rebuilding the same spreadsheet every tax season.',
    solution:
      'Recurring invoices, automatic reminders and one-click Stripe checkout. Every payment lands in a ledger that exports straight to the accountant.',
    process: [
      { title: 'Scope', text: 'Picked the three jobs users did weekly and cut everything else from v1.' },
      { title: 'Billing engine', text: 'Stripe Billing with webhooks, idempotent jobs and a Postgres ledger.' },
      { title: 'Interface', text: 'Server components for fast dashboards; optimistic forms for invoices.' },
      { title: 'Launch', text: 'Product Hunt launch, onboarding emails, and a public changelog.' },
    ],
    results: [
      { value: '$1.4M', label: 'Processed in year one' },
      { value: '9 days', label: 'Faster average payment' },
      { value: '99.98%', label: 'Uptime' },
    ],
    gallery: ['/projects/ledgerly-1.webp', '/projects/ledgerly-2.webp', '/projects/ledgerly-3.webp'],
  },
  {
    slug: 'nebula',
    title: 'Nebula',
    year: 2025,
    role: 'Creative development',
    category: '3D',
    description: 'A WebGL product configurator: rotate, recolor and customise a product in real time.',
    stack: ['Three.js', 'GSAP', 'React', 'GLSL'],
    cover: '/projects/nebula-cover.webp',
    live: 'https://example.com',
    github: 'https://github.com/amitmankar',
    problem:
      'Static product photos could not show the 120+ material combinations customers asked about.',
    solution:
      'A real-time 3D configurator with physically based materials, scroll-driven camera moves and a 60fps budget on mid-range phones.',
    process: [
      { title: 'Asset pipeline', text: 'Compressed glTF with Draco and KTX2 textures: 18MB down to 2.1MB.' },
      { title: 'Rendering', text: 'Custom shaders for fabric and metal, baked lighting for mobile.' },
      { title: 'Motion', text: 'GSAP timelines tied to scroll for the guided product tour.' },
      { title: 'Performance', text: 'Adaptive resolution and frame-time monitoring in production.' },
    ],
    results: [
      { value: '2.1x', label: 'Time on page' },
      { value: '+31%', label: 'Add-to-cart rate' },
      { value: '60fps', label: 'On mid-range phones' },
    ],
    gallery: ['/projects/nebula-1.webp', '/projects/nebula-2.webp', '/projects/nebula-3.webp'],
  },
  {
    slug: 'pulse',
    title: 'Pulse',
    year: 2025,
    role: 'Mobile · Full stack',
    category: 'Mobile',
    description: 'A habit and fitness tracker that turns daily streaks into a friendly group challenge.',
    stack: ['React Native', 'Expo', 'Firebase', 'TypeScript'],
    cover: '/projects/pulse-cover.webp',
    live: 'https://example.com',
    github: 'https://github.com/amitmankar',
    problem:
      'Most fitness apps lose users in week two. Solo goals are easy to quietly abandon.',
    solution:
      'Small group challenges with shared streaks, gentle nudges and a weekly recap that is fun to share.',
    process: [
      { title: 'Prototype', text: 'Clickable Figma prototype tested with 20 users over two weeks.' },
      { title: 'Build', text: 'Expo with Firebase auth, Firestore and Cloud Functions for streak logic.' },
      { title: 'Notifications', text: 'Time-zone aware reminders scheduled per user, never at 3am.' },
      { title: 'Release', text: 'TestFlight beta, then App Store and Play Store launch.' },
    ],
    results: [
      { value: '4.8★', label: 'App Store rating' },
      { value: '62%', label: 'Day-30 retention' },
      { value: '25k', label: 'Downloads' },
    ],
    gallery: ['/projects/pulse-1.webp', '/projects/pulse-2.webp', '/projects/pulse-3.webp'],
  },
  {
    slug: 'haven',
    title: 'Haven',
    year: 2024,
    role: 'UI/UX design',
    category: 'UI-UX',
    description: 'A calm booking experience for boutique stays, from search to check-in.',
    stack: ['Figma', 'UI/UX', 'Prototyping', 'Design system'],
    cover: '/projects/haven-cover.webp',
    live: 'https://example.com',
    problem:
      'The old booking flow had 9 steps and lost 70% of visitors before payment.',
    solution:
      'A 3-step flow with a flexible-date calendar, transparent pricing and a design system the dev team could ship from directly.',
    process: [
      { title: 'Audit', text: 'Heatmaps and session recordings to find where people gave up.' },
      { title: 'Flows', text: 'Mapped and merged steps; removed every field that was not essential.' },
      { title: 'System', text: '120 components with tokens matching the codebase one-to-one.' },
      { title: 'Validate', text: 'Usability tests with 15 guests before handing off to engineering.' },
    ],
    results: [
      { value: '+58%', label: 'Booking conversion' },
      { value: '3 steps', label: 'Down from 9' },
      { value: '120', label: 'System components' },
    ],
    gallery: ['/projects/haven-1.webp', '/projects/haven-2.webp', '/projects/haven-3.webp'],
  },
  {
    slug: 'forge',
    title: 'Forge',
    year: 2024,
    role: 'Full stack',
    category: 'Web',
    description: 'A CI/CD insights dashboard that spots flaky tests and slow pipelines before they hurt.',
    stack: ['Next.js', 'GraphQL', 'Redis', 'Docker'],
    cover: '/projects/forge-cover.webp',
    live: 'https://example.com',
    github: 'https://github.com/amitmankar',
    problem:
      'Engineers lost hours a week re-running pipelines without knowing which tests were actually flaky.',
    solution:
      'Forge ingests build logs, scores every test for flakiness and shows where pipeline time goes, with Slack alerts when something drifts.',
    process: [
      { title: 'Ingest', text: 'Webhook collectors for GitHub Actions and GitLab, queued through Redis.' },
      { title: 'Analyse', text: 'Statistical flakiness scoring across the last 500 runs of each test.' },
      { title: 'Visualise', text: 'GraphQL API feeding fast, filterable charts in Next.js.' },
      { title: 'Operate', text: 'Dockerised services with health checks and zero-downtime deploys.' },
    ],
    results: [
      { value: '-38%', label: 'Pipeline time' },
      { value: '1.2k', label: 'Flaky tests found' },
      { value: '6 hrs', label: 'Saved per dev / month' },
    ],
    gallery: ['/projects/forge-1.webp', '/projects/forge-2.webp', '/projects/forge-3.webp'],
  },
]
