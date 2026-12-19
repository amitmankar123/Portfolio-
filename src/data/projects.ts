/**
 * ============================================================
 *  PROJECTS — edit, add or remove entries here.
 *  All six projects below are PLACEHOLDERS — replace them with your own.
 *  Images live in /public/projects. Use .webp or .avif for speed.
 *  `video` is optional: a short muted .mp4/.webm that autoplays on hover.
 * ============================================================
 */

export type ProjectCategory = 'Web' | 'Mobile' | 'UI-UX' | '3D'

export type Project = {
  slug: string
  title: string
  year: number
  role: string
  category: ProjectCategory
  description: string
  stack: string[]
  cover: string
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

export const projectFilters = ['All', 'Web', 'Mobile', 'UI-UX', '3D'] as const
export type ProjectFilter = (typeof projectFilters)[number]

export const projects: Project[] = [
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
