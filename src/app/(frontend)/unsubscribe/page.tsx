import Link from 'next/link'
import { redirect } from 'next/navigation'
import { unsubscribeNewsletter } from '@/lib/portfolio-db'

export const metadata = { title: 'Unsubscribe', robots: { index: false, follow: false } }

async function unsubscribe(form: FormData) {
  'use server'
  const code = form.get('code')
  let status = 'invalid'
  if (typeof code === 'string') try {
    if (await unsubscribeNewsletter(code.trim())) status = 'done'
  } catch { status = 'offline' }
  redirect(`/unsubscribe?status=${status}`)
}

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  return <main className="mx-auto max-w-lg px-5 py-16">
    <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold underline">Back to portfolio</Link>
    <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Unsubscribe</h1>
    <p className="mt-3 text-muted">Enter the private code shown when you signed up. If you no longer have it, use the contact page to ask for help.</p>
    {status === 'done' ? <p role="status" className="mt-5 border border-line bg-white p-4">Your subscription was cancelled.</p> :
      <form action={unsubscribe} className="mt-5 grid gap-3 border border-line bg-white p-5">
        {status && <p role="alert" className="text-rust">{status === 'offline' ? 'The subscription service is unavailable. Try again later.' : 'The code is invalid or has already been used.'}</p>}
        <label className="grid gap-2 text-sm font-semibold">Unsubscribe code<input name="code" className="min-h-11 border border-line p-2 font-mono" required maxLength={43} autoComplete="off" /></label>
        <button className="min-h-11 bg-rust px-4 font-semibold text-white">Cancel subscription</button>
      </form>}
    <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline">Contact for help</Link>
  </main>
}
