import { Pool } from 'pg'

export type ContactSubmission = {
  firstName: string
  lastName: string
  email: string
  message: string
}

declare global {
  var __portfolioPool: Pool | undefined
  var __portfolioSchemaReady: Promise<void> | undefined
}

function getPool(): Pool {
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
    })
  }
  return globalThis.__portfolioPool
}

async function ensureSchema(pool: Pool): Promise<void> {
  if (!globalThis.__portfolioSchemaReady) {
    globalThis.__portfolioSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id BIGSERIAL PRIMARY KEY,
          first_name VARCHAR(80) NOT NULL,
          last_name VARCHAR(80) NOT NULL DEFAULT '',
          email VARCHAR(254) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)
      await pool.query(`
        CREATE TABLE IF NOT EXISTS newsletter_signups (
          id BIGSERIAL PRIMARY KEY,
          email VARCHAR(254) NOT NULL UNIQUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)
    })().catch((err) => {
      globalThis.__portfolioSchemaReady = undefined
      throw err
    })
  }
  await globalThis.__portfolioSchemaReady
}

export async function saveContactMessage(data: ContactSubmission): Promise<void> {
  const pool = getPool()
  await ensureSchema(pool)
  await pool.query(
    `INSERT INTO contact_messages (first_name, last_name, email, message)
     VALUES ($1, $2, $3, $4)`,
    [data.firstName, data.lastName, data.email, data.message],
  )
}

export async function saveNewsletterSignup(email: string): Promise<void> {
  const pool = getPool()
  await ensureSchema(pool)
  await pool.query(
    `INSERT INTO newsletter_signups (email)
     VALUES ($1)
     ON CONFLICT (email) DO NOTHING`,
    [email],
  )
}

export async function checkDatabaseHealth(): Promise<'connected' | 'unconfigured' | 'error'> {
  if (!process.env.DATABASE_URL) return 'unconfigured'
  try {
    const pool = getPool()
    await ensureSchema(pool)
    await pool.query('SELECT 1')
    return 'connected'
  } catch (err) {
    console.error('[portfolio-db] healthcheck failed:', err)
    return 'error'
  }
}
