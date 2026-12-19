# Amit Mankar — Portfolio

An interactive personal portfolio for **Amit Mankar, Full Stack Developer**. Its signature feature is a WebGL **liquid cursor**: moving the mouse leaves ink trails that swirl and fade, coloured by the active theme.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP (ScrollTrigger + SplitText) · Lenis · Three.js / React Three Fiber · Lucide · simple-icons

---

## Quick start

You need Node 20+ and MongoDB (a local install, or a free MongoDB Atlas cluster).

1. `npm install`
2. Copy `server/.env.example` to `server/.env` and fill it in.
3. `npm run dev`, then open the address it prints (usually http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Site and backend together, with live reload |
| `npm run build` | Type-check and build the site into `dist/` |
| `npm start` | Production: one server for the built site, the admin panel and the API (port 4000, or `PORT`) |
| `npm run assets` | Regenerate the placeholder images in `/public` |

---

## Edit your content

Open `/admin` and log in. The first password is `ADMIN_PASSWORD` from `server/.env`; change it under **Password**. From then on the database holds it (hashed) and the value in `.env` is ignored.

Projects, photo, resume, numbers, text, skills, services, experience, testimonials and headings are all edited there. Refresh the site to see a change.

- The first start with an empty database copies in the sample content from `src/data/defaults.ts`. Later edits to that file don't change the database; it is then only the fallback shown when the API can't be reached.
- Uploads (8 MB at most) are stored in MongoDB. Images are resized and converted to WebP.
- **Forgot the password?** Delete the document in the `admin` collection, set `ADMIN_PASSWORD` in `server/.env` and restart the backend.
- **Moving to another database:** change `MONGODB_URI`. Content isn't copied automatically; use `mongodump` and `mongorestore` to bring it along.
- New skill logos are added in `src/data/icons.ts`. The social preview image is `public/og-image.png`.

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
  data/            defaults.ts (starting content), store.ts (loads from the API), config.ts, projects.ts, types.ts
  admin/           the /admin panel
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

The site needs the backend, so use a host that runs Node (Render, Railway, a VPS):

1. Build command `npm install --include=dev && npm run build`, start command `npm start`.
2. Set `MONGODB_URI`, `MONGODB_DB`, `ADMIN_PASSWORD` and `SESSION_SECRET` as environment variables, plus `VITE_FORMSPREE_ID` if you use Formspree.
3. Serve it over HTTPS. The admin login doesn't work over plain HTTP in production.

`vercel.json` and `public/_redirects` only cover static hosting. There the site shows the built-in content and `/admin` doesn't work.
