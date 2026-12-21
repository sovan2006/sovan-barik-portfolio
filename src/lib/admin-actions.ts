'use server'

import { updateTag } from 'next/cache'
import { headers } from 'next/headers'
import { contentSchemas, projectSchema, projectSlug, type ContentSection } from './editorial-schema'
import { readAdmin } from './admin-auth'
import { getPool } from './portfolio-db'
import { editorialTag } from './portfolio-editorial'
import { parsePortfolioOrigin } from './portfolio-origin'
import { projects } from '@/portfolio-data'

export type AdminResult = { message: string; ok: boolean }

export async function applyAdminChange(_state: AdminResult, form: FormData): Promise<AdminResult> {
  const fail = (message: string) => ({ ok: false, message })
  const owner = await readAdmin()
  if (!owner) return fail('Your session has ended. Sign in before trying again.')
  const origin = parsePortfolioOrigin(process.env.AUTH_URL)
  if (!origin || (await headers()).get('origin') !== origin) return fail('Open the admin workspace on its configured HTTPS origin.')
  const section = form.get('section')
  const operation = form.get('operation')
  const key = form.get('key')
  const revision = form.get('revision')
  if (typeof section !== 'string' || typeof key !== 'string' || key.length > 96) return fail('Invalid record.')
  const editorial = section === 'projects' || Object.hasOwn(contentSchemas, section)
  const publish = operation === 'publish'
  let data: string | undefined
  if (editorial) {
    if ((!publish && operation !== 'draft') || typeof revision !== 'string' || !/^[1-9]\d{0,8}$/.test(revision)) return fail('Invalid revision or operation.')
    const raw = form.get('draft')
    if (typeof raw !== 'string' || raw.length > 120_000) return fail('The editor content is missing or too large.')
    let input: unknown
    try { input = JSON.parse(raw) } catch { return fail('The editor must contain valid JSON.') }
    if (section === 'projects') {
      if (!projectSlug.safeParse(key).success) return fail('Invalid project slug.')
      const parsed = projectSchema.safeParse(input)
      if (!parsed.success) return fail(`Check ${parsed.error.issues[0]?.path.join('.') || 'the project'}: ${parsed.error.issues[0]?.message}`)
      const original = projects.find(project => project.slug === key)
      if (!original || parsed.data.slug !== key || Boolean(parsed.data.featured) !== Boolean(original.featured)) return fail('Existing project routes and homepage placement cannot be changed here.')
      data = JSON.stringify(parsed.data)
    } else {
      if (section !== key) return fail('Invalid section.')
      const parsed = contentSchemas[section as ContentSection].safeParse(input)
      if (!parsed.success) return fail(`Check ${parsed.error.issues[0]?.path.join('.') || 'the editor'}: ${parsed.error.issues[0]?.message}`)
      data = JSON.stringify(parsed.data)
    }
  } else if (section !== 'messages' || !/^[1-9]\d{0,17}$/.test(key) || !['read', 'unread', 'archive', 'restore'].includes(String(operation))) {
    return fail('Invalid inbox operation.')
  }

  try {
    const client = await getPool().connect()
    try {
      await client.query('BEGIN')
      if (editorial) {
        const project = section === 'projects'
        const table = project ? 'portfolio_projects' : 'portfolio_content'
        const field = project ? 'slug' : 'section'
        if (publish) await client.query(project
          ? `INSERT INTO portfolio_project_versions (slug, snapshot, display_order)
             SELECT slug, published, display_order FROM portfolio_projects p
             WHERE slug = $1 AND revision = $2 AND published IS NOT NULL AND NOT EXISTS (SELECT 1 FROM portfolio_project_versions v WHERE v.slug = p.slug)`
          : `INSERT INTO portfolio_content_versions (section, snapshot)
             SELECT section, published FROM portfolio_content p
             WHERE section = $1 AND revision = $2 AND NOT EXISTS (SELECT 1 FROM portfolio_content_versions v WHERE v.section = p.section)`, [key, revision])
        const result = await client.query(
          `UPDATE ${table} SET draft = $1, ${publish ? 'published = $1,' : ''} revision = revision + 1, updated_at = now()
           WHERE ${field} = $2 AND revision = $3`, [data, key, revision],
        )
        if (!result.rowCount) {
          await client.query('ROLLBACK')
          return fail('This record changed in another tab. Reload before editing it again.')
        }
        if (publish) await client.query(project
          ? 'INSERT INTO portfolio_project_versions (slug, snapshot, display_order) SELECT slug, published, display_order FROM portfolio_projects WHERE slug = $1'
          : 'INSERT INTO portfolio_content_versions (section, snapshot) SELECT section, published FROM portfolio_content WHERE section = $1', [key])
      } else {
        const result = await client.query(
          `UPDATE contact_messages SET
            read_at = CASE WHEN $2 = 'read' THEN now() WHEN $2 = 'unread' THEN NULL ELSE read_at END,
            archived_at = CASE WHEN $2 = 'archive' THEN now() WHEN $2 = 'restore' THEN NULL ELSE archived_at END
            WHERE id = $1`, [key, operation],
        )
        if (!result.rowCount) {
          await client.query('ROLLBACK')
          return fail('This message is no longer available.')
        }
      }
      await client.query('INSERT INTO portfolio_audit (actor, operation, object_key) VALUES ($1, $2, $3)', [owner.email, `${section}.${operation}`, key])
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined)
      throw error
    } finally {
      client.release()
    }
  } catch {
    console.error('[portfolio-admin] database mutation failed')
    return fail('Nothing was confirmed. Check database health and reload before retrying.')
  }
  if (publish) {
    try { updateTag(editorialTag) } catch { return fail('Saved to PostgreSQL, but immediate public cache invalidation failed. Check the public page before retrying.') }
  }
  return { ok: true, message: publish ? 'Published.' : editorial ? 'Draft saved. The public site was not changed.' : 'Inbox updated.' }
}
