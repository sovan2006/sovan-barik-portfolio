import { readFile, readdir } from 'node:fs/promises'
import { Pool } from 'pg'
import { credentials, education, experience, profile, projects, skills } from '../src/portfolio-data.ts'

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must be set before running migrations.')
const pool = new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5_000 })
let client
try {
  client = await pool.connect()
  await client.query('BEGIN')
  await client.query("SET LOCAL lock_timeout = '10s'")
  await client.query('SELECT pg_advisory_xact_lock(794051420)')
  await client.query('CREATE TABLE IF NOT EXISTS portfolio_schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())')
  const directory = new URL('../db/migrations/', import.meta.url)
  for (const file of (await readdir(directory)).filter(file => /^\d+_[a-z_]+\.sql$/.test(file)).sort()) {
    if ((await client.query('SELECT 1 FROM portfolio_schema_migrations WHERE name = $1', [file])).rowCount) continue
    await client.query(await readFile(new URL(file, directory), 'utf8'))
    if (file === '001_portfolio.sql') for (const [index, project] of projects.entries()) {
      await client.query(
        'INSERT INTO portfolio_projects (slug, draft, published, display_order, draft_order) VALUES ($1, $2, $2, $3, $3) ON CONFLICT (slug) DO NOTHING',
        [project.slug, JSON.stringify(project), index * 10],
      )
    }
    if (file === '002_editorial.sql') for (const [section, data] of Object.entries({ settings: profile, experience, education, skills, certifications: credentials })) {
      await client.query('INSERT INTO portfolio_content (section, draft, published) VALUES ($1, $2, $2) ON CONFLICT (section) DO NOTHING', [section, JSON.stringify(data)])
    }
    await client.query('INSERT INTO portfolio_schema_migrations(name) VALUES ($1)', [file])
    console.log(`Applied ${file}`)
  }
  await client.query('COMMIT')
} catch (error) {
  await client?.query('ROLLBACK').catch(() => undefined)
  console.error('Portfolio migration failed; transaction rolled back.', /^[A-Z0-9]{5}$/.test(error?.code ?? '') ? error.code : '')
  process.exitCode = 1
} finally {
  client?.release()
  await pool.end()
}
