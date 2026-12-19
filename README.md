# Amit Mankar — Portfolio

An interactive personal portfolio for **Amit Mankar, Full Stack Developer**. Its signature feature is a WebGL **liquid cursor**: moving the mouse leaves ink trails that swirl and fade, coloured by the active theme.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP (ScrollTrigger + SplitText) · Lenis · Three.js / React Three Fiber · Lucide · simple-icons

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build locally
npm run assets     # regenerate the placeholder images in /public
```

Requires Node 20+.

---

## Edit your content

Almost everything lives in **two files**:

| File | What's in it |
| --- | --- |
| `src/data/config.ts` | Name, role, tagline, email, location/time zone, socials, bio, stats, "currently" card, skills, services, experience, testimonials |
| `src/data/projects.ts` | Projects: title, year, role, category, stack, links, cover, optional hover video, and the case-study content (problem, solution, process, results, gallery) |

Anything marked `PLACEHOLDER` is sample content to replace.

### Images
- **Project covers and galleries:** `public/projects/` (WebP; AVIF also works). Keep the names used in `projects.ts`, or update the paths.
- **Portrait:** `public/portrait.webp` (4:5 works best).
- **Resume:** add `public/resume.pdf` (used by the "Download Resume" button).
- **Hover videos:** add `video: '/projects/orbit.mp4'` to a project. Keep it short, muted and under about 3 MB.
- **Social image:** `public/og-image.png` (1200×630).

The current images are generated placeholders (`scripts/generate-assets.mjs`).

### Contact form
The form uses [Formspree](https://formspree.io):
1. Create a form and copy its ID (the part after `https://formspree.io/f/`).
2. Copy `.env.example` to `.env` and set `VITE_FORMSPREE_ID=yourId`. On Vercel or Netlify, add it as an environment variable instead.

With no ID set, the form validates and then opens the visitor's email app with the message filled in.

### Domain / SEO
Replace `https://amitmankar.dev` with your real domain in `index.html`, `public/sitemap.xml` and `public/robots.txt`.

---

## Project structure

```
src/
  components/
    cursor/        LiquidCursor (decides the mode), FluidCanvas, CursorRing, BlobCursor
    MagneticButton, ThemeToggle, ProjectCard, ProjectModal, SectionHeading,
    DistortImage, SpotlightCard, Marquee, RollText, SkillChip, Counter,
    Preloader, Navbar, ScrollProgress, Toast, HeroOrb, BrandIcon
  sections/        Hero, About, Work, Skills, Services, Experience, Testimonials, Contact, Footer
  hooks/           useTheme, useLenis, useAppReady, useMediaQuery, useLocalTime
  lib/             fluid.ts (WebGL2 fluid sim), gsap.ts (plugin setup), device.ts (capability checks)
  data/            config.ts, projects.ts
  styles/          globals.css (theme tokens, utilities, cursor styles)
```

### How the liquid cursor works
- `lib/fluid.ts` is a compact GPU Navier–Stokes solver (advection, vorticity, pressure) in WebGL2. The canvas is blended onto the page: `screen` in dark mode (ink glows) and `multiply` in light mode (pastel watercolour).
- It caps device pixel ratio at 1.5, pauses when the tab is hidden, and **goes idle** about 7 seconds after the mouse stops, so a resting page costs no GPU time.
- **Touch devices:** no custom cursor and no WebGL.
- **Reduced motion, low-end hardware, or no WebGL2:** a soft gradient blob replaces the fluid.
- Cursor states are set with data attributes: `data-cursor="project"`, `data-cursor="link"`, `data-cursor-label="Open"` or `data-cursor="none"`. Links and buttons are detected automatically, and text shows a caret sized to the font.

### Performance notes
- three.js (hero orb) and the fluid sim are code-split and load only on capable desktops.
- The WebGL hover distortion creates its context only while an image is hovered.
- Images are WebP and lazy-loaded below the fold.
- All animation respects `prefers-reduced-motion` (CSS, Framer `MotionConfig`, GSAP guards and Lenis).

---

## Deploy

### Vercel
1. Push the repo to GitHub.
2. In Vercel, choose **New Project** and import the repo. It detects Vite (build `npm run build`, output `dist`).
3. Add `VITE_FORMSPREE_ID` under **Environment Variables** if you use Formspree.

`vercel.json` already rewrites routes like `/work/orbit` to the app.

### Netlify
1. **Add new site**, then **Import from Git**.
2. Build command `npm run build`, publish directory `dist`.
3. Add `VITE_FORMSPREE_ID` in **Site settings → Environment variables**.

`public/_redirects` handles routes like `/work/:slug`.
