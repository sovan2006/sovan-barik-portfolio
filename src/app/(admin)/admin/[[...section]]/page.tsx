import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, Asterisk, Database } from 'lucide-react'
import { AdminForm, AdminSubmit, AuthButton } from '@/components/admin-controls'
import { requireAdmin } from '@/lib/admin-auth'
import { checkDatabaseHealth, getPool } from '@/lib/portfolio-db'
import { contentSections } from '@/lib/editorial-schema'
import { projects, profile } from '@/portfolio-data'

export const dynamic = 'force-dynamic'
const sections = [
  ['overview', 'Overview'], ['projects', 'Projects'], ['experience', 'Experience'], ['education', 'Education'],
  ['skills', 'Skills'], ['certifications', 'Certifications'], ['media', 'Media'], ['messages', 'Messages'],
  ['subscribers', 'Subscribers'], ['settings', 'Settings'],
] as const
type Section = typeof sections[number][0]
const path = (section: Section) => section === 'overview' ? '/admin' : `/admin/${section}`
const card = 'min-w-0 border border-line bg-white p-4 sm:p-6'
const filter = 'inline-flex min-h-11 items-center border border-line bg-white px-4 text-sm font-semibold hover:underline'
const stamp = (value: Date) => value.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'

function Empty({ children }: { children: ReactNode }) {
  return <p className={`${card} text-muted`}>{children}</p>
}

async function Overview() {
  const pool = getPool()
  const [stats, audit] = await Promise.all([
    pool.query<{ projects: string; unread: string; subscribed: string }>(`SELECT
      (SELECT count(*) FROM portfolio_projects WHERE published IS NOT NULL AND archived_at IS NULL) AS projects,
      (SELECT count(*) FROM contact_messages WHERE archived_at IS NULL AND read_at IS NULL) AS unread,
      (SELECT count(*) FROM newsletter_signups WHERE consented_at IS NOT NULL AND unsubscribed_at IS NULL) AS subscribed`),
    pool.query<{ id: string; object_key: string; operation: string; created_at: Date }>('SELECT id, object_key, operation, created_at FROM portfolio_audit ORDER BY id DESC LIMIT 12'),
  ])
  const value = stats.rows[0]
  const tiles = [['Published projects', value.projects, 'projects'], ['Unread messages', value.unread, 'messages'], ['Consented subscribers', value.subscribed, 'subscribers']] as const
  return <div className="grid gap-5">
    <div className="grid gap-3 sm:grid-cols-3">{tiles.map(([label, count, section]) => <Link key={section} href={path(section)} className={`${card} group hover:border-rust`}>
      <p className="flex items-start justify-between gap-2 text-sm font-semibold text-muted">{label}<ArrowUpRight size={16} aria-hidden className="shrink-0 text-rust" /></p><p className="mt-3 break-all text-4xl font-black tracking-tight">{Number(count).toLocaleString('en-US')}</p>
    </Link>)}</div>
    <section className={card}><h2 className="text-xl font-bold">Recent activity</h2>{audit.rows.length ? <ul className="mt-3 divide-y divide-line">{audit.rows.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span className="break-all"><strong>{item.operation}</strong> · {item.object_key}</span><time dateTime={item.created_at.toISOString()} className="text-muted">{stamp(item.created_at)}</time></li>)}</ul> : <p className="mt-3 text-muted">No admin changes have been recorded.</p>}</section>
  </div>
}

async function Editor({ section }: { section: Section }) {
  const isProject = section === 'projects'
  const db = getPool()
  const [records, versions] = await Promise.all([
    db.query<{ key: string; draft: unknown; dirty: boolean; revision: number }>(isProject
      ? 'SELECT slug AS key, draft, draft IS DISTINCT FROM published AS dirty, revision FROM portfolio_projects WHERE archived_at IS NULL ORDER BY display_order, slug'
      : 'SELECT section AS key, draft, draft IS DISTINCT FROM published AS dirty, revision FROM portfolio_content WHERE section = $1', isProject ? [] : [section]),
    db.query<{ key: string; id: string; created_at: Date; snapshot: unknown }>(isProject
      ? 'SELECT slug AS key, id, created_at, snapshot FROM portfolio_project_versions ORDER BY id DESC LIMIT 20'
      : 'SELECT section AS key, id, created_at, snapshot FROM portfolio_content_versions WHERE section = $1 ORDER BY id DESC LIMIT 10', isProject ? [] : [section]),
  ])
  if (!records.rows.length) return <Empty>No editable records were found. Check the migration and starter import.</Empty>
  return <div className="grid gap-3">{records.rows.map(record => {
    const name = isProject ? projects.find(project => project.slug === record.key)?.shortName ?? record.key : 'Section content'
    const history = versions.rows.filter(version => version.key === record.key)
    return <details key={record.key} open={!isProject || undefined} className={card}>
      <summary className="min-h-11 cursor-pointer break-words py-2 text-lg font-bold focus-visible:outline-2 focus-visible:outline-rust">{name} <span className="ml-2 text-sm font-normal text-muted">{record.dirty ? 'Unpublished changes' : 'Published'} · Revision {record.revision}</span></summary>
      {isProject && <Link href={`/projects/${record.key}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-rust hover:underline">Open public case study <ArrowUpRight size={15} aria-hidden /></Link>}
      <AdminForm section={section} record={record.key} editor={record} />
      {!!history.length && <details className="mt-4 border-t border-line pt-2"><summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Publication history</summary>
        {history.map(version => <details className="border-t border-line" key={version.id}>
          <summary className="min-h-11 cursor-pointer py-2 text-sm">Version {version.id} · {stamp(version.created_at)}</summary>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-all bg-paper p-3 text-sm">{JSON.stringify(version.snapshot, null, 2)}</pre>
        </details>)}
      </details>}
    </details>
  })}</div>
}

async function Inbox({ archived, before }: { archived: boolean; before: string | null }) {
  const { rows } = await getPool().query<{ id: string; first_name: string; last_name: string; subject: string; email: string; message: string; read_at: Date | null; created_at: Date }>(
    `SELECT id, first_name, last_name, subject, email, message, read_at, created_at
     FROM contact_messages WHERE (archived_at IS NOT NULL) = $1 AND ($2::bigint IS NULL OR id < $2) ORDER BY id DESC LIMIT 26`, [archived, before],
  )
  return <div className="grid gap-3"><nav className="flex gap-2" aria-label="Inbox filter">
    <Link className={filter} aria-current={!archived ? 'page' : undefined} href="/admin/messages">Inbox</Link>
    <Link className={filter} aria-current={archived ? 'page' : undefined} href="/admin/messages?archived=1">Archived</Link>
  </nav>
    {!rows.length && <Empty>No messages on this page.</Empty>}
    {rows.slice(0, 25).map(message => <article className={card} key={message.id}>
      <p className="text-sm text-muted">{message.read_at ? 'Read' : 'Unread'} · {stamp(message.created_at)}</p>
      <h2 className="mt-2 break-words text-xl font-bold">{message.subject || 'Contact message'}</h2>
      <p className="mt-1 break-all text-sm text-muted">{message.first_name} {message.last_name} · {message.email}</p>
      <p className="my-4 whitespace-pre-wrap [overflow-wrap:anywhere]">{message.message}</p>
      <AdminForm section="messages" record={message.id}><AdminSubmit operation={message.read_at ? 'unread' : 'read'}>{message.read_at ? 'Mark unread' : 'Mark read'}</AdminSubmit><AdminSubmit operation={archived ? 'restore' : 'archive'}>{archived ? 'Restore to inbox' : 'Archive'}</AdminSubmit></AdminForm>
    </article>)}
    {rows.length > 25 && <Link className={`${filter} w-fit`} href={`/admin/messages?${archived ? 'archived=1&' : ''}before=${rows[24].id}`}>Older messages</Link>}
  </div>
}

async function Subscribers({ before }: { before: string | null }) {
  const { rows } = await getPool().query<{ id: string; email: string; consented_at: Date | null; consent_version: string | null; unsubscribed_at: Date | null }>(
    'SELECT id, email, consented_at, consent_version, unsubscribed_at FROM newsletter_signups WHERE $1::bigint IS NULL OR id < $1 ORDER BY id DESC LIMIT 26', [before],
  )
  return <section className={card}><h2 className="text-xl font-bold">Consent register</h2><p className="mt-2 text-muted">This register does not send email. Records without documented consent are not counted as active subscribers.</p>
    {rows.length ? <ul className="mt-3 divide-y divide-line">{rows.slice(0, 25).map(row => <li key={row.id} className="grid gap-1 py-3 sm:grid-cols-2"><span className="break-all font-semibold">{row.email}</span><span className="text-sm text-muted">{row.unsubscribed_at ? `Unsubscribed · ${stamp(row.unsubscribed_at)}` : row.consented_at ? `Consented · ${stamp(row.consented_at)} · ${row.consent_version}` : 'No consent recorded'}</span></li>)}</ul> : <p className="mt-4 text-muted">No subscribers on this page.</p>}
    {rows.length > 25 && <Link className={`${filter} mt-3`} href={`/admin/subscribers?before=${rows[24].id}`}>Older records</Link>}
  </section>
}

function Media() {
  const assets = [['Original portrait', profile.portrait], ['Portrait artwork', profile.portraitArtwork], ['Résumé', profile.resume], ...projects.map(project => [project.shortName, project.photo.src])]
  return <section className={card}><h2 className="text-xl font-bold">Bundled assets</h2>
    <p className="mt-2 text-muted">These public files ship with the portfolio. Uploads and replacements are disabled until persistent storage and backups are approved and verified.</p>
    <ul className="mt-3 divide-y divide-line">{assets.map(([label, href]) => <li key={href}><Link href={href} className="flex min-h-11 items-center justify-between gap-4 font-semibold hover:underline">{label}<ArrowUpRight aria-hidden size={16} /></Link></li>)}</ul>
  </section>
}

export default async function AdminPage({ params, searchParams }: {
  params: Promise<{ section?: string[] }>
  searchParams: Promise<{ archived?: string; before?: string }>
}) {
  await requireAdmin()
  const { section: segments } = await params
  const current = sections.find(([id]) => id === (segments?.[0] ?? 'overview'))
  if (!current || (segments?.length ?? 0) > 1) notFound()
  const [section, title] = current
  const query = await searchParams
  const before = typeof query.before === 'string' && /^[1-9]\d{0,17}$/.test(query.before) ? query.before : null
  const health = section === 'media' ? null : await checkDatabaseHealth()
  let panel: ReactNode
  try {
    if (section === 'media') panel = <Media />
    else if (health !== 'connected') panel = <Empty>PostgreSQL is not ready. No records or statistics can be shown.</Empty>
    else if (section === 'overview') panel = await Overview()
    else if (section === 'messages') panel = await Inbox({ archived: query.archived === '1', before })
    else if (section === 'subscribers') panel = await Subscribers({ before })
    else if (section === 'projects' || contentSections.some(key => key === section)) panel = await Editor({ section })
  } catch {
    console.error('[portfolio-admin] protected read failed')
    panel = <Empty>Records could not be loaded. Check the database and reload this page.</Empty>
  }
  return <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-7">
    <a href="#admin-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:z-10 focus:bg-white focus:p-3">Skip to workspace content</a>
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-5">
      <Link href="/admin" className="flex min-h-11 items-center gap-2 text-lg font-extrabold tracking-tight"><Asterisk className="text-rust" aria-hidden /> Sovan Barik <span className="border-l border-line pl-2 text-sm font-medium text-muted">Admin</span></Link>
      <div className="flex flex-wrap items-center gap-3"><Link href="/" className={`${filter} gap-2`}>Portfolio <ArrowUpRight size={15} aria-hidden /></Link><AuthButton logout /></div>
    </header>
    <div className="grid gap-5 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
      <nav aria-label="Admin navigation" className="grid h-fit grid-cols-2 gap-1 border border-line bg-white p-2 sm:grid-cols-3 lg:grid-cols-1">
        {sections.map(([id, label]) => <Link key={id} href={path(id)} prefetch={false} aria-current={id === section ? 'page' : undefined} className={`flex min-h-11 items-center px-3 text-sm font-bold ${id === section ? 'bg-ink text-white' : 'text-ink hover:bg-paper'}`}>{label}</Link>)}
      </nav>
      <main id="admin-content" tabIndex={-1} className="min-w-0">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div><p className="font-mono text-sm font-medium tracking-widest text-rust uppercase">Private workspace / Owner</p><h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{title}</h1></div>
          {health && <p className="flex items-center gap-2 border border-line bg-white px-3 py-2 text-sm font-semibold"><Database size={16} aria-hidden />{health === 'connected' ? 'Database connected' : 'Database not ready'}</p>}
        </div>
        {panel}
      </main>
    </div>
  </div>
}
