import { getPayload, ValidationError } from 'payload'
import config from '@payload-config'
import { validateSubmission } from '@/lib/portfolio-submission'

const windowMs = 10 * 60 * 1000
const byteLimit = 16_384
let windowStart = 0
let attempts = 0
const buckets = new Map<string, number>()

function reply(status: number, message: string, fields?: Record<string, string>) {
  return Response.json(
    { ok: status < 400, message, fields },
    { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': '600' } : {}) } },
  )
}

function limit() {
  if (Date.now() - windowStart >= windowMs) {
    windowStart = Date.now()
    attempts = 0
    buckets.clear()
  }
  return ++attempts > 180
}

async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let body = ''
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      size += chunk.value.byteLength
      if (size > byteLimit) return undefined
      body += decoder.decode(chunk.value, { stream: true })
    }
    return JSON.parse(body + decoder.decode())
  } catch {
    return null
  } finally {
    if (size > byteLimit) await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}

function sameOrigin(request: Request) {
  const source = request.headers.get('origin')
  if (!source || request.headers.get('sec-fetch-site') === 'cross-site') return false
  for (const candidate of [request.url, process.env.FIGMA_PUBLIC_URL, process.env.NEXT_PUBLIC_SITE_URL]) {
    if (!candidate) continue
    try { if (new URL(candidate).origin === source) return true } catch { /* invalid configured origin */ }
  }
  // The managed ingress can terminate HTTPS before forwarding to Next.
  const host = request.headers.get('host')
  const protocol = request.headers.get('x-forwarded-proto')
  return !!host && (protocol === 'https' || protocol === 'http') && source === `${protocol}://${host}`
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403, 'Please submit from the portfolio website.')
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415, 'Expected JSON input.')
  if (Number(request.headers.get('content-length')) > byteLimit) return reply(413, 'This submission is too large.')
  if (limit()) return reply(429, 'Too many attempts. Please try again later.')

  const raw = await readBody(request)
  if (raw === undefined) return reply(413, 'This submission is too large.')
  const validation = validateSubmission(raw)
  if (!validation.ok) return reply(validation.status, validation.message, validation.fields)
  const { submission } = validation
  const { kind, data: { email } } = submission
  const bucket = `${kind}:${email}`
  const count = (buckets.get(bucket) ?? 0) + 1
  buckets.set(bucket, count)
  if (count > 5) return reply(429, 'Too many attempts. Please try again later.')
  const savedNewsletter = 'Your signup has been recorded.'
  try {
    const payload = await getPayload({ config })
    if (kind === 'contact') {
      await payload.create({ collection: 'contact-messages', data: submission.data, overrideAccess: false, context: { portfolioSubmission: true }, depth: 0 })
      return reply(201, 'Your message was saved. Thank you for reaching out.')
    }
    await payload.create({ collection: 'newsletter-signups', data: { email }, overrideAccess: false, context: { portfolioSubmission: true }, depth: 0 })
    return reply(200, savedNewsletter)
  } catch (error) {
    if (kind === 'newsletter' && error instanceof ValidationError && error.data.errors.some(field => field.path === 'email' && /unique|already|duplicate/i.test(field.message))) {
      return reply(200, savedNewsletter)
    }
    return reply(503, 'The form could not be saved right now. Please try again.')
  }
}
