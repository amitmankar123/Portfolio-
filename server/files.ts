import { Router } from 'express'
import { Binary, ObjectId } from 'mongodb'
import multer from 'multer'
import sharp from 'sharp'
import { requireAdmin } from './auth'
import { filesCol } from './db'

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } })
const IMAGE_FORMATS = new Set(['jpeg', 'png', 'webp', 'gif', 'heif', 'avif'])

/** Works from the file's real bytes, never its name or claimed type. Returns null if unsupported. */
async function process(data: Buffer): Promise<{ type: string; data: Buffer } | null> {
  if (data.subarray(0, 5).toString('latin1') === '%PDF-') return { type: 'application/pdf', data }
  try {
    const image = sharp(data, { limitInputPixels: 60_000_000 })
    const { format } = await image.metadata()
    if (!format || !IMAGE_FORMATS.has(format)) return null // e.g. SVG, which can carry scripts
    const webp = await image
      .rotate() // apply the phone's orientation flag
      .resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer()
    return { type: 'image/webp', data: webp }
  } catch {
    return null
  }
}

export const filesRouter = Router()

filesRouter.post('/', requireAdmin, upload.single('file'), async (req, res) => {
  const file = req.file && (await process(req.file.buffer))
  if (!file) {
    res.status(400).json({ error: 'Use a JPG, PNG, WebP, GIF or AVIF image, or a PDF.' })
    return
  }
  const _id = new ObjectId()
  await filesCol.insertOne({
    _id,
    type: file.type,
    name: req.file!.originalname.slice(0, 200),
    data: new Binary(file.data),
    createdAt: new Date(),
  })
  res.status(201).json({ url: `/api/files/${_id.toHexString()}`, type: file.type })
})

filesRouter.get('/:id', async (req, res) => {
  const id = req.params.id
  const file = /^[a-f0-9]{24}$/.test(id) ? await filesCol.findOne({ _id: new ObjectId(id) }) : null
  if (!file) {
    res.status(404).json({ error: 'File not found.' })
    return
  }
  // A file never changes once uploaded, so browsers can keep it
  res.set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
  if (file.type === 'application/pdf') res.set('Content-Disposition', 'inline; filename="resume.pdf"')
  res.type(file.type).send(Buffer.from(file.data.buffer))
})
