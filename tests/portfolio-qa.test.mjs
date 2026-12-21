import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import * as portfolioData from '../src/portfolio-data.ts'
import { validateSubmission } from '../src/lib/portfolio-submission.ts'
import { parsePortfolioOrigin } from '../src/lib/portfolio-origin.ts'
import { isOwnerIdentity, ownerEmail } from '../src/lib/admin-policy.ts'
import { contentSchemas, defaultContent, projectSchema } from '../src/lib/editorial-schema.ts'

const { articleCovers, articles, education, expertisePhotos, experience, navigation, profile, projectFilters, projects, services, workspacePhotos } = portfolioData
const academicGrades = /\b(?:CGPA|GPA|grade[\s-]+point(?:[\s-]+average)?|academic[\s-]+(?:percentage|grades?|score)s?)\b/i
const base = process.env.QA_BASE_URL
const expectedOrigin = parsePortfolioOrigin(process.env.QA_PUBLIC_ORIGIN ?? process.env.NEXT_PUBLIC_SITE_URL)
if (process.env.QA_PUBLIC_ORIGIN && !expectedOrigin) throw new Error('QA_PUBLIC_ORIGIN must be a canonical HTTPS origin.')
const routes = [
  ...navigation.map(([, href]) => href),
  ...projects.map(({ slug }) => `/projects/${slug}`),
  ...articles.map(([slug]) => `/blogs/${slug}`),
]

test('Local: mocked provider claims grant access only to the verified Google owner', () => {
  const account = { provider: 'google', providerAccountId: 'fixture-owner' }
  const claims = { email: ownerEmail, sub: account.providerAccountId, email_verified: true }
  assert.equal(isOwnerIdentity(account, claims), true)
  assert.equal(isOwnerIdentity(account, { ...claims, email: 'nonowner@example.test' }), false)
  assert.equal(isOwnerIdentity(account, { ...claims, email: 'sovanbarik07+admin@gmail.com' }), false)
  assert.equal(isOwnerIdentity(account, { ...claims, email_verified: 'true' }), false)
  assert.equal(isOwnerIdentity(account, { ...claims, email_verified: false }), false)
  assert.equal(isOwnerIdentity(account, { ...claims, sub: 'different-subject' }), false)
  assert.equal(isOwnerIdentity({ ...account, provider: 'github' }, claims), false)
  assert.equal(isOwnerIdentity(undefined, claims), false)
  assert.equal(isOwnerIdentity(account, undefined), false)
})

test('Local: all seeded content can round-trip through the owner editor, and unapproved fields are rejected', () => {
  for (const item of projects) assert.deepEqual(projectSchema.parse(JSON.parse(JSON.stringify(item))), JSON.parse(JSON.stringify(item)))
  for (const [section, schema] of Object.entries(contentSchemas)) assert.deepEqual(schema.parse(defaultContent[section]), defaultContent[section])
  assert.equal(projectSchema.safeParse({ ...projects[0], internalRole: 'SUPER_ADMIN' }).success, false)
  assert.equal(projectSchema.safeParse({ ...projects[0], demo: 'javascript:alert(1)' }).success, false)
  assert.equal(projectSchema.safeParse({ ...projects[0], demo: 'https://unapproved.example.test/embed' }).success, false)
  assert.equal(contentSchemas.settings.safeParse({ ...defaultContent.settings, portrait: '/portfolio/other.webp' }).success, false)
})

test('Local: the canonical site URL accepts an HTTPS origin and rejects invalid configuration', () => {
  assert.equal(parsePortfolioOrigin('https://portfolio.example/'), 'https://portfolio.example')
  for (const value of [undefined, '', 'not-a-url', 'http://portfolio.example', 'https://portfolio.example/path', 'https://portfolio.example/?draft=1']) {
    assert.equal(parsePortfolioOrigin(value), undefined)
  }
})

test('Local: portfolio data lists the approved education details without academic grades', () => {
  assert.deepEqual(education, [
    'Bachelor of Technology (B.Tech)',
    'Computer Science & Engineering',
    'Artificial Intelligence & Machine Learning',
    'Maharshi Dayanand University',
    '2024–2028',
  ])
  assert.doesNotMatch(JSON.stringify(portfolioData), academicGrades)
})

test('Local: project and article slugs, routes, and project category configuration are consistent', () => {
  assert.equal(new Set(routes).size, routes.length)
  assert.equal(projects.length, 8)
  const thumbnails = new Set()
  for (const p of projects) {
    assert.match(p.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.equal(new URL(p.github).origin, 'https://github.com')
    assert.ok(p.filters.every(filter => projectFilters.includes(filter)))
    assert.ok(p.title && p.summary && p.photo.alt && p.stack.length && p.evaluation && p.limitations)
    assert.ok(!thumbnails.has(p.photo.src), 'Projects must have distinct cover images')
    thumbnails.add(p.photo.src)
    if (p.archived) assert.equal(p.demo, undefined)
    if (p.demo) assert.equal(new URL(p.demo).protocol, 'https:')
  }
  for (const [, , , projectSlug] of services) assert.ok(projects.some(p => p.slug === projectSlug), projectSlug)
})

test('Local: featured live previews use the intended deployments and desktop proportions', () => {
  const live = projects.filter(project => project.preview)
  assert.deepEqual(live.map(project => project.demo), [
    'https://documind-ai-sovan.netlify.app/',
    'https://lustrous-elf-519a00.netlify.app/',
    'https://supportsense-ai.netlify.app/',
    'https://agrivision-ai-sovan.netlify.app/',
  ])
  assert.equal(new Set(live.map(project => project.preview.delay)).size, live.length)
  for (const project of live) {
    assert.equal(project.featured, true)
    assert.ok(project.galleryCategory)
    assert.deepEqual(project.preview.viewport, { width: 1440, height: 900 })
    assert.match(project.photo.src, /^\/portfolio\/project-captures\//)
    assert.ok(['allowed', 'blocked'].includes(project.preview.embedding))
  }
})

test('Local: every project has a case study and performance charts have labeled evidence', () => {
  for (const { slug, architecture, caseStudy, evaluation } of projects) {
    assert.ok(caseStudy.audience && caseStudy.dataset && caseStudy.decision && caseStudy.next, slug)
    assert.equal(architecture.length, 4, slug)
    if (!caseStudy.scores) continue
    assert.match(caseStudy.scores.split, /Notebook (?:test|validation) accuracy/)
    for (const score of caseStudy.scores.values) {
      assert.ok(score.percent >= 0 && score.percent <= 100)
      assert.ok(evaluation.includes(`${score.percent.toFixed(2)}%`), slug)
    }
  }
})

test('Local: checked-out media and every mapped image candidate are real binary files', async () => {
  for (const name of await readdir('public/portfolio', { recursive: true })) {
    if (!name.endsWith('.webp')) continue
    const bytes = await readFile(path.join('public/portfolio', name))
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', name)
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', name)
  }
  const resume = await readFile(`public${profile.resume}`)
  assert.deepEqual([...resume.subarray(0, 4)], [80, 75, 3, 4])
  const images = [
    ...projects.flatMap(p => [p.photo, ...(p.context ? [p.context.photo] : []), ...(p.extra ?? []).map(extra => extra.photo)]),
    ...services.map(([, , , , photo]) => photo),
    ...experience.map(job => job.photo),
    ...Object.values({ ...articleCovers, ...expertisePhotos, ...workspacePhotos }),
  ]
  for (const image of images) {
    assert.ok(image.alt)
    for (const url of new Set([image.src, ...image.srcSet.split(',').map(s => s.trim().split(/\s+/)[0])])) {
      assert.equal((await readFile(`public${url}`)).toString('ascii', 8, 12), 'WEBP', url)
    }
  }
  const social = await readFile('public/portfolio/social-card.jpg')
  assert.deepEqual([...social.subarray(0, 3)], [255, 216, 255])
  for (const url of [profile.portrait, profile.portraitArtwork, '/portfolio/sovan-hero-portrait-480.webp']) {
    assert.equal((await readFile(`public${url}`)).toString('ascii', 8, 12), 'WEBP', url)
  }
})

test('Local: AIVI completion certificate has an image preview and retains the PDF', async () => {
  const { documents } = experience.find(job => job.company.startsWith('AIVI'))
  const [, image, dimensions] = documents.find(document => document.length === 3)
  assert.deepEqual(dimensions, { width: 1876, height: 1318 })
  assert.deepEqual([...(await readFile(`public${portfolioData.portfolioAttachmentPath}${image}`)).subarray(0, 3)], [255, 216, 255])
  const [, pdf] = documents.find(([title, file]) => title === 'Internship completion certificate' && file.endsWith('.pdf'))
  assert.equal((await readFile(`public${portfolioData.portfolioAttachmentPath}${pdf}`)).toString('ascii', 0, 5), '%PDF-')
})

test('Local: contact validation trims values and handles exact field boundaries', () => {
  const input = { kind: 'contact', firstName: ' Jane ', email: ' QA@EXAMPLE.TEST ', message: 'a'.repeat(10) }
  assert.deepEqual(validateSubmission(input), { ok: true, submission: { kind: 'contact', data: { firstName: 'Jane', lastName: '', email: 'qa@example.test', message: 'aaaaaaaaaa' } } })
  assert.equal(validateSubmission({ ...input, firstName: 'a'.repeat(80), message: 'a'.repeat(3000) }).ok, true)
  const denied = validateSubmission({ ...input, firstName: '', lastName: 'a'.repeat(81), email: 'unknown', message: 'a'.repeat(3001) })
  assert.equal(denied.status, 422)
  assert.deepEqual(Object.keys(denied.fields).sort(), ['email', 'firstName', 'lastName', 'message'])
  assert.equal(validateSubmission({ ...input, message: ' '.repeat(20) }).status, 422)
})

test('Local: newsletter requires affirmative consent and validates the email; malformed inputs never produce a submission', () => {
  const email = ' QA@EXAMPLE.TEST '
  assert.deepEqual(validateSubmission({ kind: 'newsletter', email, consent: 'yes' }), { ok: true, submission: { kind: 'newsletter', data: { email: 'qa@example.test' } } })
  assert.equal(validateSubmission({ kind: 'newsletter', email }).status, 422)
  assert.equal(validateSubmission({ kind: 'newsletter', email: 'invalid', consent: 'yes' }).status, 422)
  for (const input of [null, [], 'string', { kind: 'newsletter', email: 5 }, { kind: 'newsletter', email, website: 'filled' }, { kind: 'newsletter', email, extra: 'unrecognized' }]) {
    assert.equal(validateSubmission(input).status, 400)
  }
})

const request = href => fetch(new URL(href, base), { signal: AbortSignal.timeout(12_000) })
const skip = base ? false : 'Set QA_BASE_URL to the approved running preview or staging origin.'

test('every protected admin route denies a signed-out request; login is isolated', { skip }, async () => {
  for (const suffix of ['', '/projects', '/experience', '/education', '/skills', '/certifications', '/media', '/messages', '/subscribers', '/settings']) {
    const response = await fetch(new URL(`/admin${suffix}`, base), { redirect: 'manual', signal: AbortSignal.timeout(12_000) })
    assert.ok([302, 303, 307, 308].includes(response.status), `${suffix}: ${response.status}`)
    assert.equal(response.headers.get('location'), '/admin/login')
    assert.match(response.headers.get('cache-control') ?? '', /no-store/)
  }
  const login = await request('/admin/login')
  assert.equal(login.status, 200)
  const html = await login.text()
  assert.match(html, /Admin sign-in/)
  assert.match(html, /noindex/)
  assert.doesNotMatch(html, /figma-google-analytics/)
  const unsubscribe = await request('/unsubscribe')
  assert.equal(unsubscribe.status, 200)
  assert.match(await unsubscribe.text(), /<form\b[^>]*\bmethod="POST"/i)
})

test('public submission rejects cross-origin requests before processing form data', { skip }, async () => {
  const response = await fetch(new URL('/api/portfolio', base), {
    method: 'POST', headers: { origin: 'https://unrelated.example.test', 'content-type': 'application/json' },
    body: '{}', signal: AbortSignal.timeout(12_000),
  })
  assert.equal(response.status, 403)
  assert.equal(response.headers.get('cache-control'), 'no-store')
})

test('public routes have successful responses, an H1, and route-specific metadata', { skip }, async () => {
  const titles = new Set()
  for (const route of routes) {
    const response = await request(route)
    assert.equal(response.status, 200, route)
    const html = await response.text()
    assert.doesNotMatch(html, academicGrades, route)
    if (route === '/about') {
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]?.replaceAll('&amp;', '&')
      assert.ok(main, route)
      for (const line of education) assert.ok(main.includes(`>${line}<`), line)
    }
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    assert.ok(title && !titles.has(title), route)
    titles.add(title)
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, route)
    assert.match(html, /<meta name="description" content="[^"]+"/, route)
    assert.match(html, /<meta property="og:image" content="[^"]+"/, route)
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"/, route)
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff', route)
    if (route === '/') {
      assert.match(html, /<img(?=[^>]*data-hero-image)(?=[^>]*loading="eager")(?=[^>]*fetchPriority="high")/i)
      assert.match(html, /<img(?=[^>]*sovan-hero-avatar-96\.webp)(?=[^>]*alt="")/i)
      assert.match(html, /<a(?=[^>]*href="\/contact")(?=[^>]*\bbg-\[#ebebeb\] text-ink\b)[^>]*>Get in touch/i)
    }
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    assert.ok(canonical, route)
    assert.equal(new URL(canonical).pathname, route)
    assert.equal(new URL(canonical).origin, expectedOrigin ?? 'http://localhost:3000', route)
    if (!expectedOrigin) assert.match(html, /<meta name="robots" content="[^"]*noindex/, route)
    assert.deepEqual([...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>Skip to content<\/a>/g)].map(match => match[1]), ['#main'], route)
  }
})

test('sitemap enumerates the configured canonical origin only; unknown case studies return the custom 404', { skip }, async () => {
  const response = await request('/sitemap.xml')
  assert.equal(response.status, 200)
  const sitemap = await response.text()
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
  assert.deepEqual(urls.sort(), expectedOrigin ? routes.map(route => new URL(route, expectedOrigin).href).sort() : [])
  const missing = await request('/projects/qa-not-a-case-study')
  assert.equal(missing.status, 404)
  assert.match(await missing.text(), /Page not found/i)
})

test('internship experience links serve all attachments in the documented formats', { skip }, async () => {
  const html = await (await request('/about')).text()
  for (const { documents } of experience) for (const [, file] of documents) {
    const href = `${portfolioData.portfolioAttachmentPath}${file}`
    assert.ok(html.includes(`href="${href}"`), file)
    const response = await request(href)
    assert.equal(response.status, 200, file)
    assert.match(response.headers.get('content-type'), file.endsWith('.pdf') ? /^application\/pdf\b/ : /^image\/jpeg\b/)
    await response.body?.cancel()
  }
})

test('server-rendered forms cannot default to GET; download and form method contract work', { skip }, async () => {
  for (const route of ['/', '/contact']) {
    const html = await (await request(route)).text()
    const forms = html.match(/<form\b[^>]*>/g) ?? []
    assert.equal(forms.length, 2, route)
    assert.ok(forms.every(tag => /\bmethod="post"/i.test(tag)), route)
    assert.match(html, /<input(?=[^>]*type="checkbox")(?=[^>]*name="consent")(?=[^>]*required)[^>]*>/, route)
  }
  const resume = await request(profile.resume)
  assert.equal(resume.status, 200)
  assert.deepEqual([...new Uint8Array(await resume.arrayBuffer()).subarray(0, 4)], [80, 75, 3, 4])
  const unsupported = await request('/api/portfolio')
  assert.equal(unsupported.status, 405)
})

test('unverified demos remain labeled and are not presented as available', { skip }, async () => {
  for (const project of projects.filter(p => p.demoStatus === 'unverified')) {
    const html = await (await request(`/projects/${project.slug}`)).text()
    assert.match(html, /live deployment not verified/i)
    assert.doesNotMatch(html, /aria-label="Live demo/)
  }
})

test('all portfolio WebPs and the social card are served as image bytes', { skip }, async () => {
  const names = (await readdir('public/portfolio', { recursive: true }))
    .filter(name => name.endsWith('.webp') || name === 'social-card.jpg')
  for (let i = 0; i < names.length; i += 4) {
    await Promise.all(names.slice(i, i + 4).map(async name => {
      const response = await request(`/portfolio/${name}`)
      assert.equal(response.status, 200, name)
      const bytes = Buffer.from(await response.arrayBuffer())
      if (name.endsWith('.webp')) {
        assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', name)
        assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', name)
      } else {
        assert.deepEqual([...bytes.subarray(0, 3)], [255, 216, 255], name)
      }
    }))
  }
})
