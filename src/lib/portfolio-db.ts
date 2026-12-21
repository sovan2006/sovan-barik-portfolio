import { Pool } from 'pg'
import { createHash, randomBytes } from 'node:crypto'

export type ContactSubmission = {
  firstName: string
  lastName: string
  email: string
  subject?: string
  message: string
}

declare global {
  var __portfolioPool: Pool | undefined
}

export function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured')
  }
  if (!globalThis.__portfolioPool) {
    globalThis.__portfolioPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 8_000,
    })
    globalThis.__portfolioPool.on('error', () => console.error('[portfolio-db] idle connection was lost'))
  }
  return globalThis.__portfolioPool
}

export async function saveContactMessage(data: ContactSubmission): Promise<void> {
  await getPool().query(
    `INSERT INTO contact_messages (first_name, last_name, email, subject, message)
     VALUES ($1, $2, $3, $4, $5)`,
    [data.firstName, data.lastName, data.email, data.subject ?? '', data.message],
  )
}

const unsubscribeDigest = (code: string) => createHash('sha256').update(code).digest('hex')

export async function saveNewsletterSignup(email: string): Promise<string | undefined> {
  const code = randomBytes(32).toString('base64url')
  const result = await getPool().query(
    `INSERT INTO newsletter_signups (email, consent_version, consented_at, unsubscribe_digest)
     VALUES ($1, 'portfolio-updates-v1', now(), $2)
     ON CONFLICT (email) DO NOTHING`,
    [email, unsubscribeDigest(code)],
  )
  return result.rowCount === 1 ? code : undefined
}

export async function unsubscribeNewsletter(code: string): Promise<boolean> {
  if (!/^[a-zA-Z0-9_-]{43}$/.test(code)) return false
  const result = await getPool().query(
    'UPDATE newsletter_signups SET unsubscribed_at = now(), unsubscribe_digest = NULL WHERE unsubscribe_digest = $1 AND unsubscribed_at IS NULL',
    [unsubscribeDigest(code)],
  )
  return result.rowCount === 1
}

export async function checkDatabaseHealth(): Promise<'connected' | 'unconfigured' | 'migration_required' | 'error'> {
  if (!process.env.DATABASE_URL) return 'unconfigured'
  try {
    const result = await getPool().query("SELECT 1 FROM portfolio_schema_migrations WHERE name = '002_editorial.sql'")
    return result.rowCount === 1 ? 'connected' : 'migration_required'
  } catch (error) {
    if ((error as { code?: string }).code === '42P01') return 'migration_required'
    return 'error'
  }
}
