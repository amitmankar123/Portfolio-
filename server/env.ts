import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

dotenv.config({ path: fileURLToPath(new URL('.env', import.meta.url)), quiet: true })

const problems: string[] = []
const need = (name: string, min = 1) => {
  const value = process.env[name]?.trim() ?? ''
  if (value.length < min) problems.push(min > 1 ? `${name} (at least ${min} characters)` : name)
  return value
}

export const env = {
  mongoUri: need('MONGODB_URI'),
  mongoDb: process.env.MONGODB_DB?.trim() || 'portfolio',
  /** Used only to create the first password; later changes are stored in the database. */
  adminPassword: need('ADMIN_PASSWORD', 8),
  sessionSecret: need('SESSION_SECRET', 32),
  port: Number(process.env.PORT) || 4000,
  production: process.env.NODE_ENV === 'production' || process.argv.includes('--production'),
}

if (problems.length) {
  console.error(`\nBackend not started. Set these in server/.env:\n  - ${problems.join('\n  - ')}\n`)
  process.exit(1)
}
