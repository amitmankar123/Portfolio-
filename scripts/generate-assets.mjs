/**
 * Generates placeholder artwork for the portfolio:
 *   public/projects/*.webp   project covers + gallery images
 *   public/portrait.webp     portrait placeholder
 *   public/og-image.png      Open Graph image (1200x630)
 *   public/apple-touch-icon.png
 *
 * Run with:  npm run assets
 * Replace any of these files with real images whenever you like.
 */
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = (p) => path.join(root, 'public', p)

// Deterministic PRNG so the art is the same on every run
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const palettes = {
  orbit: { bg: ['#120b2e', '#1d1150'], a: '#7c5cff', b: '#00e5ff', c: '#ff4d9d', kind: 'web' },
  ledgerly: { bg: ['#04201a', '#0b3b30'], a: '#2ee6a6', b: '#7cf2ff', c: '#f5d76e', kind: 'web' },
  nebula: { bg: ['#16051f', '#2b0a3d'], a: '#ff4d9d', b: '#9b5cff', c: '#00e5ff', kind: '3d' },
  pulse: { bg: ['#2a0d06', '#4a1608'], a: '#ff7a45', b: '#ffcf5c', c: '#ff4d6d', kind: 'mobile' },
  haven: { bg: ['#e9e4da', '#d9e3e0'], a: '#3c6e71', b: '#d9a679', c: '#284b63', kind: 'ui' },
  forge: { bg: ['#0e1116', '#1b222c'], a: '#f5a524', b: '#38bdf8', c: '#f43f5e', kind: 'web' },
}

const defs = (p, id) => `
  <defs>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/>
    </linearGradient>
    <linearGradient id="acc${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${p.a}"/><stop offset="0.55" stop-color="${p.b}"/><stop offset="1" stop-color="${p.c}"/>
    </linearGradient>
    <radialGradient id="sph${id}" cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="0.25" stop-color="${p.b}"/>
      <stop offset="0.7" stop-color="${p.a}"/>
      <stop offset="1" stop-color="${p.bg[0]}"/>
    </radialGradient>
    <filter id="blur${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
    <filter id="shadow${id}" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="30" stdDeviation="40" flood-color="#000" flood-opacity="0.35"/>
    </filter>
    <filter id="grain${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.08 0"/></filter>
  </defs>`

const isLight = (p) => p.kind === 'ui'

function blobs(p, w, h, r, id) {
  return `<g filter="url(#blur${id})" opacity="${isLight(p) ? 0.55 : 0.8}">
    <circle cx="${w * (0.15 + r() * 0.2)}" cy="${h * (0.2 + r() * 0.3)}" r="${w * 0.22}" fill="${p.a}"/>
    <circle cx="${w * (0.7 + r() * 0.2)}" cy="${h * (0.6 + r() * 0.3)}" r="${w * 0.2}" fill="${p.b}"/>
    <circle cx="${w * (0.5 + r() * 0.2)}" cy="${h * (0.1 + r() * 0.2)}" r="${w * 0.12}" fill="${p.c}"/>
  </g>`
}

// A browser-window dashboard mockup
function browser(p, x, y, w, h, r, id) {
  const surf = isLight(p) ? '#ffffff' : 'rgba(255,255,255,0.06)'
  const line = isLight(p) ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)'
  const ink = isLight(p) ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)'
  const side = w * 0.2
  const bars = Array.from({ length: 9 }, (_, i) => {
    const bh = (0.25 + r() * 0.7) * h * 0.28
    const bx = x + side + 40 + i * ((w - side - 80) / 9)
    return `<rect x="${bx}" y="${y + h * 0.88 - bh}" width="${(w - side - 80) / 9 - 14}" height="${bh}" rx="6" fill="url(#acc${id})" opacity="${0.55 + r() * 0.45}"/>`
  }).join('')
  let pts = ''
  for (let i = 0; i <= 12; i++) {
    const px = x + side + 40 + i * ((w - side - 80) / 12)
    const py = y + h * 0.42 - r() * h * 0.12 - i * 3
    pts += `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)} `
  }
  return `<g filter="url(#shadow${id})">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${surf}" stroke="${line}"/>
  </g>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${surf}" stroke="${line}"/>
  <line x1="${x}" y1="${y + 46}" x2="${x + w}" y2="${y + 46}" stroke="${line}"/>
  <circle cx="${x + 26}" cy="${y + 23}" r="7" fill="#ff5f57"/><circle cx="${x + 48}" cy="${y + 23}" r="7" fill="#febc2e"/><circle cx="${x + 70}" cy="${y + 23}" r="7" fill="#28c840"/>
  <rect x="${x + w * 0.35}" y="${y + 14}" width="${w * 0.3}" height="18" rx="9" fill="${ink}"/>
  <line x1="${x + side}" y1="${y + 46}" x2="${x + side}" y2="${y + h}" stroke="${line}"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${x + 24}" y="${y + 80 + i * 42}" width="${side - 48 - r() * 40}" height="14" rx="7" fill="${i === 1 ? p.a : ink}"/>`).join('')}
  ${Array.from({ length: 3 }, (_, i) => {
    const cw = (w - side - 80 - 40) / 3
    return `<rect x="${x + side + 40 + i * (cw + 20)}" y="${y + 74}" width="${cw}" height="${h * 0.16}" rx="14" fill="${ink}" opacity="0.7"/>
      <rect x="${x + side + 60 + i * (cw + 20)}" y="${y + 96}" width="${cw * 0.4}" height="12" rx="6" fill="${ink}"/>
      <rect x="${x + side + 60 + i * (cw + 20)}" y="${y + 120}" width="${cw * 0.6}" height="22" rx="8" fill="${[p.a, p.b, p.c][i]}" opacity="0.9"/>`
  }).join('')}
  <path d="${pts}" fill="none" stroke="url(#acc${id})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  ${bars}`
}

function phone(p, cx, cy, s, r, id, tilt = 0) {
  const w = 300 * s, h = 620 * s, x = cx - w / 2, y = cy - h / 2
  const ink = 'rgba(255,255,255,0.14)'
  const ring = (rad, frac, col) => {
    const c = 2 * Math.PI * rad
    return `<circle cx="${cx}" cy="${y + h * 0.36}" r="${rad}" fill="none" stroke="${ink}" stroke-width="${16 * s}"/>
      <circle cx="${cx}" cy="${y + h * 0.36}" r="${rad}" fill="none" stroke="${col}" stroke-width="${16 * s}" stroke-linecap="round"
        stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 ${cx} ${y + h * 0.36})"/>`
  }
  return `<g transform="rotate(${tilt} ${cx} ${cy})">
    <g filter="url(#shadow${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${44 * s}" fill="#111"/></g>
    <rect x="${x + 10 * s}" y="${y + 10 * s}" width="${w - 20 * s}" height="${h - 20 * s}" rx="${36 * s}" fill="${p.bg[1]}"/>
    <rect x="${cx - 50 * s}" y="${y + 22 * s}" width="${100 * s}" height="${26 * s}" rx="${13 * s}" fill="#000"/>
    ${ring(90 * s, 0.4 + r() * 0.5, p.a)}${ring(66 * s, 0.3 + r() * 0.5, p.b)}${ring(42 * s, 0.5 + r() * 0.4, p.c)}
    ${Array.from({ length: 3 }, (_, i) => `<rect x="${x + 30 * s}" y="${y + h * 0.6 + i * 64 * s}" width="${w - 60 * s}" height="${50 * s}" rx="${14 * s}" fill="${ink}"/>
      <circle cx="${x + 58 * s}" cy="${y + h * 0.6 + i * 64 * s + 25 * s}" r="${12 * s}" fill="${[p.a, p.b, p.c][i]}"/>
      <rect x="${x + 82 * s}" y="${y + h * 0.6 + i * 64 * s + 19 * s}" width="${(90 + r() * 80) * s}" height="${12 * s}" rx="${6 * s}" fill="rgba(255,255,255,0.35)"/>`).join('')}
  </g>`
}

function sphereScene(p, w, h, r, id) {
  let rings = ''
  for (let i = 0; i < 5; i++) {
    rings += `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w * (0.24 + i * 0.05)}" ry="${h * (0.07 + i * 0.02)}" fill="none" stroke="url(#acc${id})" stroke-width="2" opacity="${0.6 - i * 0.1}" transform="rotate(${-14 + r() * 6} ${w / 2} ${h / 2})"/>`
  }
  const dots = Array.from({ length: 60 }, () => `<circle cx="${r() * w}" cy="${r() * h}" r="${r() * 2.2 + 0.4}" fill="#fff" opacity="${r() * 0.7}"/>`).join('')
  return `${dots}
    <circle cx="${w / 2}" cy="${h / 2}" r="${h * 0.3}" fill="url(#sph${id})" filter="url(#shadow${id})"/>
    ${rings}
    <circle cx="${w * 0.74}" cy="${h * 0.28}" r="${h * 0.06}" fill="url(#sph${id})"/>
    <circle cx="${w * 0.26}" cy="${h * 0.74}" r="${h * 0.035}" fill="url(#sph${id})"/>`
}

function uiBoard(p, w, h, r, id) {
  // grid of design-system component cards
  const cols = 4, rows = 3, gx = w * 0.08, gy = h * 0.12
  const cw = (w - gx * 2 - (cols - 1) * 24) / cols
  const ch = (h - gy * 2 - (rows - 1) * 24) / rows
  let out = ''
  for (let rI = 0; rI < rows; rI++) {
    for (let c = 0; c < cols; c++) {
      const x = gx + c * (cw + 24), y = gy + rI * (ch + 24)
      const t = Math.floor(r() * 4)
      out += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="18" fill="#ffffff" filter="url(#shadow${id})" opacity="0.98"/>`
      if (t === 0) out += `<rect x="${x + 24}" y="${y + ch / 2 - 22}" width="${cw - 48}" height="44" rx="22" fill="${p.c}"/>`
      if (t === 1) out += `<circle cx="${x + cw / 2}" cy="${y + ch / 2}" r="${ch * 0.28}" fill="${p.a}"/><circle cx="${x + cw / 2 + ch * 0.18}" cy="${y + ch / 2 - ch * 0.12}" r="${ch * 0.1}" fill="${p.b}"/>`
      if (t === 2) out += `${[0, 1, 2].map((i) => `<rect x="${x + 24}" y="${y + 28 + i * 30}" width="${(cw - 48) * (1 - i * 0.25)}" height="14" rx="7" fill="${i ? 'rgba(0,0,0,0.1)' : p.c}"/>`).join('')}`
      if (t === 3) out += `<rect x="${x + 24}" y="${y + ch / 2 - 14}" width="${cw * 0.35}" height="28" rx="14" fill="${p.b}"/><circle cx="${x + 24 + cw * 0.35 - 14}" cy="${y + ch / 2}" r="10" fill="#fff"/><rect x="${x + cw * 0.5}" y="${y + ch / 2 - 8}" width="${cw * 0.35}" height="16" rx="8" fill="rgba(0,0,0,0.12)"/>`
    }
  }
  return out
}

function art(slug, variant, w, h) {
  const p = palettes[slug]
  const r = rng(slug.length * 7919 + variant * 104729 + slug.charCodeAt(0))
  const id = `${slug}${variant}`
  let body = ''
  if (p.kind === 'web') {
    if (variant === 0) body = browser(p, w * 0.1, h * 0.14, w * 0.8, h * 0.86, r, id)
    else if (variant === 1) body = browser(p, -w * 0.12, h * 0.1, w * 1.05, h * 1.0, r, id)
    else if (variant === 2) body = browser(p, w * 0.2, h * 0.2, w * 0.95, h * 0.95, r, id)
    else body = browser(p, w * 0.06, h * 0.08, w * 0.6, h * 0.62, r, id) + browser(p, w * 0.42, h * 0.38, w * 0.56, h * 0.58, r, id)
  } else if (p.kind === 'mobile') {
    const n = variant === 1 ? 1 : 3
    if (n === 1) body = phone(p, w / 2, h * 0.56, h / 620 * 0.9, r, id)
    else body = phone(p, w * 0.3, h * 0.6, h / 620 * 0.72, r, id, -8) + phone(p, w * 0.7, h * 0.6, h / 620 * 0.72, r, id, 8) + phone(p, w / 2, h * 0.55, h / 620 * 0.8, r, id)
  } else if (p.kind === '3d') {
    body = sphereScene(p, w, h, r, id)
  } else {
    body = uiBoard(p, w, h, r, id)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${defs(p, id)}
    <rect width="${w}" height="${h}" fill="url(#bg${id})"/>
    ${blobs(p, w, h, r, id)}
    ${body}
    <rect width="${w}" height="${h}" filter="url(#grain${id})"/>
  </svg>`
}

function portrait(w, h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="pb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1340"/><stop offset="1" stop-color="#0a2a36"/></linearGradient>
      <linearGradient id="pf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="0.5" stop-color="#00e5ff"/><stop offset="1" stop-color="#ff4d9d"/></linearGradient>
      <filter id="pbl"><feGaussianBlur stdDeviation="70"/></filter>
      <filter id="pg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.1 0"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#pb)"/>
    <g filter="url(#pbl)" opacity="0.8"><circle cx="${w * 0.2}" cy="${h * 0.25}" r="${w * 0.35}" fill="#7c5cff"/><circle cx="${w * 0.85}" cy="${h * 0.7}" r="${w * 0.35}" fill="#00e5ff"/></g>
    <circle cx="${w / 2}" cy="${h * 0.4}" r="${w * 0.19}" fill="url(#pf)" opacity="0.92"/>
    <path d="M ${w * 0.12} ${h} C ${w * 0.14} ${h * 0.72}, ${w * 0.3} ${h * 0.62}, ${w / 2} ${h * 0.62} C ${w * 0.7} ${h * 0.62}, ${w * 0.86} ${h * 0.72}, ${w * 0.88} ${h} Z" fill="url(#pf)" opacity="0.92"/>
    <rect width="${w}" height="${h}" filter="url(#pg)"/>
  </svg>`
}

function og(w, h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c5cff"/><stop offset="0.5" stop-color="#00e5ff"/><stop offset="1" stop-color="#ff4d9d"/></linearGradient>
      <filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="80"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="#0a0a0b"/>
    <g filter="url(#b)" opacity="0.7"><circle cx="980" cy="120" r="220" fill="#7c5cff"/><circle cx="1120" cy="520" r="200" fill="#00e5ff"/><circle cx="760" cy="600" r="140" fill="#ff4d9d"/></g>
    <text x="80" y="300" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="128" fill="#ededed" letter-spacing="-4">Amit Mankar</text>
    <text x="84" y="380" font-family="Arial, Helvetica, sans-serif" font-weight="600" font-size="52" fill="url(#g)">Full Stack Developer</text>
    <text x="84" y="540" font-family="Consolas, 'Courier New', monospace" font-size="26" fill="#8a8a8f">Portfolio — selected work, skills &amp; contact</text>
  </svg>`
}

function icon(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="0.55" stop-color="#00e5ff"/><stop offset="1" stop-color="#ff4d9d"/></linearGradient></defs>
    <rect width="64" height="64" rx="16" fill="#0a0a0b"/>
    <path d="M14 46 L24 18 L34 46 M18 36 H30" fill="none" stroke="url(#g)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 46 V20 L43 34 L50 20 V46" fill="none" stroke="#ededed" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
}

async function out(svg, file, fmt = 'webp') {
  const img = sharp(Buffer.from(svg))
  if (fmt === 'webp') await img.webp({ quality: 82 }).toFile(pub(file))
  else await img.png().toFile(pub(file))
  console.log('✓', file)
}

await mkdir(pub('projects'), { recursive: true })
for (const slug of Object.keys(palettes)) {
  await out(art(slug, 0, 1600, 1000), `projects/${slug}-cover.webp`)
  for (let v = 1; v <= 3; v++) await out(art(slug, v, 1400, 900), `projects/${slug}-${v}.webp`)
}
await out(portrait(800, 1000), 'portrait.webp')
await out(og(1200, 630), 'og-image.png', 'png')
await out(icon(180), 'apple-touch-icon.png', 'png')
await writeFile(pub('favicon.svg'), icon(64))
console.log('✓ favicon.svg')
