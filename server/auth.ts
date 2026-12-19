import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { Router, type RequestHandler, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { adminCol, type AdminDoc } from './db'
import { env } from './env'

const COOKIE = 'portfolio_admin'
const WEEK = 7 * 24 * 60 * 60
const hashPassword = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>

async function makeAdmin(password: string): Promise<Omit<AdminDoc, '_id'>> {
  const salt = randomBytes(16).toString('hex')
  const hash = (await hashPassword(password, salt, 64)).toString('hex')
  return { salt, hash, version: randomBytes(8).toString('hex') }
}

/** Creates the admin from ADMIN_PASSWORD if there isn't one yet. */
export async function ensureAdmin() {
  if (await adminCol.findOne({ _id: 'admin' })) return
  await adminCol.insertOne({ _id: 'admin', ...(await makeAdmin(env.adminPassword)) })
}

async function checkPassword(password: string) {
  const admin = await adminCol.findOne({ _id: 'admin' })
  if (!admin) return null
  const hash = await hashPassword(password, admin.salt, 64)
  return timingSafeEqual(hash, Buffer.from(admin.hash, 'hex')) ? admin : null
}

const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: env.production, path: '/api' } as const

function startSession(res: Response, version: string) {
  const token = jwt.sign({ v: version }, env.sessionSecret, { algorithm: 'HS256', expiresIn: WEEK })
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK * 1000 })
}

async function isLoggedIn(token: unknown) {
  if (typeof token !== 'string') return false
  try {
    const payload = jwt.verify(token, env.sessionSecret, { algorithms: ['HS256'] }) as { v?: string }
    const admin = await adminCol.findOne({ _id: 'admin' })
    return !!admin && payload.v === admin.version
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) return false
    throw err
  }
}

export const requireAdmin: RequestHandler = async (req, res, next) => {
  if (await isLoggedIn(req.cookies[COOKIE])) return next()
  res.status(401).json({ error: 'Your login has ended. Log in at /admin in another tab, then try again here.' })
}

// Shared by login and change-password: both reveal whether a password is right
const passwordLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Too many wrong attempts. Try again in 15 minutes.' },
})

const loginBody = z.object({ password: z.string().min(1).max(200) })
const changeBody = z.object({
  current: z.string().min(1, 'Enter your current password.').max(200),
  next: z.string().min(8, 'Use at least 8 characters.').max(200),
})

export const authRouter = Router()

authRouter.get('/me', async (req, res) => {
  res.json({ loggedIn: await isLoggedIn(req.cookies[COOKIE]) })
})

authRouter.post('/login', passwordLimit, async (req, res) => {
  const body = loginBody.safeParse(req.body)
  const admin = body.success && (await checkPassword(body.data.password))
  if (!admin) {
    res.status(401).json({ error: 'Wrong password.' })
    return
  }
  startSession(res, admin.version)
  res.json({ ok: true })
})

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions)
  res.json({ ok: true })
})

authRouter.put('/password', requireAdmin, passwordLimit, async (req, res) => {
  const body = changeBody.parse(req.body)
  if (!(await checkPassword(body.current))) {
    res.status(400).json({ error: 'Nothing was changed.', fields: { current: 'That is not your current password.' } })
    return
  }
  const admin = await makeAdmin(body.next)
  await adminCol.updateOne({ _id: 'admin' }, { $set: admin })
  startSession(res, admin.version) // stay logged in here; every other device is logged out
  res.json({ ok: true })
})
