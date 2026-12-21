const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/
const contactFields = ['kind', 'website', 'firstName', 'lastName', 'email', 'subject', 'message']
const newsletterFields = ['kind', 'website', 'email', 'consent']

type Submission =
  | { kind: 'contact'; data: { firstName: string; lastName: string; email: string; subject?: string; message: string } }
  | { kind: 'newsletter'; data: { email: string } }
type Rejected = { ok: false; status: 400 | 422; message: string; fields?: Record<string, string> }

export function validateSubmission(raw: unknown): { ok: true; submission: Submission } | Rejected {
  const bad = (message: string): Rejected => ({ ok: false, status: 400, message })
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return bad('Invalid submission.')
  const input = raw as Record<string, unknown>
  const { kind } = input
  if (kind !== 'contact' && kind !== 'newsletter') return bad('Unknown form.')
  const allowed = kind === 'contact' ? contactFields : newsletterFields
  if (Object.keys(input).some(key => !allowed.includes(key) || typeof input[key] !== 'string')) return bad('Invalid form fields.')
  if (input.website) return bad('Please leave the website field blank.')

  const text = (key: string) => typeof input[key] === 'string' ? input[key].trim() : ''
  const email = text('email').toLowerCase()
  const fields: Record<string, string> = {}
  if (email.length > 254 || !emailPattern.test(email)) fields.email = 'Enter a valid email address.'
  const invalid = (): Rejected => ({ ok: false, status: 422, message: 'Please check the highlighted fields.', fields })

  if (kind === 'newsletter') {
    if (input.consent !== 'yes') fields.consent = 'Confirm that you want to receive portfolio updates.'
    if (Object.keys(fields).length) return invalid()
    return { ok: true, submission: { kind, data: { email } } }
  }

  const firstName = text('firstName')
  const lastName = text('lastName')
  const message = text('message')
  const subject = text('subject')
  if (!firstName || firstName.length > 80) fields.firstName = 'Enter a name of up to 80 characters.'
  if (lastName.length > 80) fields.lastName = 'Use no more than 80 characters.'
  if (message.length < 10 || message.length > 3000) fields.message = 'Enter a message between 10 and 3,000 characters.'
  if (subject.length > 160 || /[\r\n]/.test(subject)) fields.subject = 'Enter a single-line subject of up to 160 characters.'
  if (Object.keys(fields).length) return invalid()
  return { ok: true, submission: { kind, data: { firstName, lastName, email, ...(subject && { subject }), message } } }
}
