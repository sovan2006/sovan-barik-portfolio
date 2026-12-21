import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'
import { checkDatabaseHealth, getPool, saveContactMessage, saveNewsletterSignup, unsubscribeNewsletter } from '../src/lib/portfolio-db.ts'
import { projects, profile } from '../src/portfolio-data.ts'

test('PostgreSQL: additive migrations preserve legacy records; forms persist and unsubscribe is single use', {
  skip: !process.env.QA_DATABASE_URL && 'Requires an isolated loopback QA database',
}, async () => {
  const connection = new URL(process.env.QA_DATABASE_URL)
  assert.ok(['127.0.0.1', '[::1]'].includes(connection.hostname))
  assert.match(connection.pathname, /^\/portfolio_qa_[a-z0-9_]+$/)
  assert.equal(connection.search, '', 'QA connections must not override connection parameters')
  delete process.env.DATABASE_URL
  assert.equal(await checkDatabaseHealth(), 'unconfigured')
  process.env.DATABASE_URL = connection.href
  const db = getPool()
  try {
    assert.equal(await checkDatabaseHealth(), 'migration_required', 'Use a new isolated QA database every run')
    await db.query(`CREATE TABLE contact_messages (
      id BIGSERIAL PRIMARY KEY, first_name VARCHAR(80) NOT NULL, last_name VARCHAR(80) NOT NULL DEFAULT '',
      email VARCHAR(254) NOT NULL, message TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
      INSERT INTO contact_messages (first_name, email, message) VALUES ('Legacy', 'legacy@example.test', 'Keep this message');
      CREATE TABLE newsletter_signups (
      id BIGSERIAL PRIMARY KEY, email VARCHAR(254) NOT NULL UNIQUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
      INSERT INTO newsletter_signups (email) VALUES ('legacy@example.test')`)
    const migrate = () => spawnSync(process.execPath, ['scripts/migrate-portfolio.mjs'], { env: { ...process.env, DATABASE_URL: connection.href }, encoding: 'utf8' })
    const first = migrate()
    assert.equal(first.status, 0, first.stderr)
    assert.match(first.stdout, /Applied 002_editorial.sql/)
    const second = migrate()
    assert.equal(second.status, 0, second.stderr)
    assert.equal(second.stdout, '')
    assert.equal(await checkDatabaseHealth(), 'connected')
    assert.equal((await db.query("SELECT message FROM contact_messages WHERE email = 'legacy@example.test'")).rows[0].message, 'Keep this message')
    assert.equal((await db.query("SELECT consented_at FROM newsletter_signups WHERE email = 'legacy@example.test'")).rows[0].consented_at, null)
    assert.deepEqual((await db.query('SELECT published FROM portfolio_projects ORDER BY display_order')).rows.map(row => row.published), projects)
    assert.deepEqual((await db.query("SELECT published FROM portfolio_content WHERE section = 'settings'")).rows[0].published, profile)

    const email = `qa-${randomUUID()}@example.test`
    await saveContactMessage({ firstName: 'QA', lastName: 'Test', email, subject: 'QA subject', message: 'Isolated persistence check.' })
    const code = await saveNewsletterSignup(email)
    assert.match(code, /^[a-zA-Z0-9_-]{43}$/)
    assert.equal(await saveNewsletterSignup(email), undefined)
    const reader = await db.connect()
    try {
      assert.deepEqual((await reader.query('SELECT subject, message FROM contact_messages WHERE email = $1', [email])).rows, [{ subject: 'QA subject', message: 'Isolated persistence check.' }])
      const signup = (await reader.query('SELECT consented_at, unsubscribe_digest FROM newsletter_signups WHERE email = $1', [email])).rows[0]
      assert.ok(signup.consented_at instanceof Date)
      assert.notEqual(signup.unsubscribe_digest, code)
    } finally { reader.release() }
    assert.equal(await unsubscribeNewsletter('invalid'), false)
    assert.equal(await unsubscribeNewsletter(code), true)
    assert.equal(await unsubscribeNewsletter(code), false)
    const cancelled = (await db.query('SELECT unsubscribed_at, unsubscribe_digest FROM newsletter_signups WHERE email = $1', [email])).rows[0]
    assert.ok(cancelled.unsubscribed_at instanceof Date)
    assert.equal(cancelled.unsubscribe_digest, null)
  } finally {
    await db.end()
  }
})
