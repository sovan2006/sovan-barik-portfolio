'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'

function usePortfolioForm(kind: 'contact' | 'newsletter') {
  const sending = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; message?: string; fields?: Record<string, string>; unsubscribeCode?: string }>({})
  useEffect(() => { setReady(true) }, [])
  useEffect(() => {
    if (!state.fields) return
    const invalid = formRef.current?.elements.namedItem(Object.keys(state.fields)[0])
    if (invalid instanceof HTMLElement) invalid.focus()
  }, [state.fields])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    sending.current = true
    setState({ busy: true })
    try {
      const response = await fetch('/api/portfolio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, kind }), signal: AbortSignal.timeout(15_000) })
      const result = await response.json()
      const ok = response.ok && result.ok === true
      setState({ ok, message: result.message, fields: result.fields, unsubscribeCode: ok ? result.unsubscribeCode : undefined })
      if (ok) form.reset()
    } catch {
      setState({ message: 'The form could not connect. Please try again.' })
    } finally { sending.current = false }
  }
  return { state, submit, ready, formRef }
}

function Trap() {
  return <div hidden aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
}

export function MessageForm({ compact = false }: { compact?: boolean }) {
  const { state, submit, ready, formRef } = usePortfolioForm('contact')
  const id = useId()
  const input = `mt-1 min-h-11 w-full px-3 py-2 text-base ${compact ? 'border border-line bg-paper' : 'border border-white/25 bg-[#262626] text-white'}`
  const invalid = (name: string) => ({ 'aria-invalid': !!state.fields?.[name], 'aria-describedby': state.fields?.[name] ? `${id}-${name}` : undefined })
  const error = (name: string) => state.fields?.[name] && <span id={`${id}-${name}`} className={`mt-1 block ${compact ? 'text-rust' : 'text-[#ffab94]'}`}>{state.fields[name]}</span>
  return <form ref={formRef} method="post" onSubmit={submit} aria-busy={!!state.busy} className={`grid gap-4 p-4 sm:p-6 ${compact ? 'bg-white text-ink lg:grid-cols-2' : 'bg-[#171717] text-white sm:grid-cols-2'}`}>
    <div className="col-span-full"><h2 className="text-xl font-extrabold tracking-tight">{compact ? 'Reach out to me' : 'Write a message'}</h2></div>
    <Trap />
    <label className={`text-sm font-bold ${compact ? 'col-span-full' : ''}`}>{compact ? 'Name' : 'First name'}<input className={input} name="firstName" autoComplete={compact ? 'name' : 'given-name'} required maxLength={80} {...invalid('firstName')} />{error('firstName')}</label>
    {!compact && <label className="text-sm font-bold">Last name <span className="font-normal text-[#d4d4d4]">(optional)</span><input className={input} name="lastName" autoComplete="family-name" maxLength={80} {...invalid('lastName')} />{error('lastName')}</label>}
    <label className="col-span-full text-sm font-bold">Email<input className={input} name="email" type="email" autoComplete="email" required maxLength={254} {...invalid('email')} />{error('email')}</label>
    {!compact && <label className="col-span-full text-sm font-bold">Subject <span className="font-normal text-[#d4d4d4]">(optional)</span><input className={input} name="subject" maxLength={160} {...invalid('subject')} />{error('subject')}</label>}
    <label className="col-span-full text-sm font-bold">Message<textarea className={input} name="message" rows={compact ? 2 : 5} required minLength={10} maxLength={3000} {...invalid('message')} />{error('message')}</label>
    <div className="col-span-full"><button type="submit" disabled={!ready || state.busy} className={`flex min-h-12 cursor-pointer items-center justify-between gap-4 p-1.5 pl-3 text-sm font-bold uppercase hover:bg-rust hover:text-white disabled:cursor-wait ${compact ? 'w-full bg-ink text-white' : 'bg-paper text-ink'}`}>{state.busy ? 'Saving…' : 'Send message'}<span className="grid size-8 place-items-center bg-rust text-white"><ArrowUpRight aria-hidden size={16} /></span></button>
      <noscript><p className="mt-2 text-sm">Enable JavaScript to send a message, or use the email link in the footer.</p></noscript>
      <p role="status" className={`mt-2 text-sm ${state.message && !state.ok ? compact ? 'text-rust' : 'text-[#ffab94]' : ''}`}>{state.message}</p>
    </div>
  </form>
}

export function NewsletterForm() {
  const { state, submit, ready, formRef } = usePortfolioForm('newsletter')
  const id = useId()
  return <form ref={formRef} method="post" onSubmit={submit} aria-busy={!!state.busy} className="grid w-full max-w-md gap-2 bg-white p-3 md:min-w-68">
    <label className="text-sm font-bold">Newsletter email<input className="mt-1 min-h-11 w-full border border-line bg-paper px-3 text-base" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} aria-invalid={!!state.fields?.email} aria-describedby={id} /></label>
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink"><input type="checkbox" name="consent" value="yes" required className="size-5 shrink-0 accent-rust" aria-invalid={!!state.fields?.consent} aria-describedby={id} />I agree to receive occasional portfolio updates by email.</label>
    <Trap />
    <button disabled={!ready || state.busy} type="submit" className="min-h-11 cursor-pointer bg-ink px-3 text-sm font-bold text-white uppercase hover:bg-rust disabled:cursor-wait">{state.busy ? 'Saving…' : 'Subscribe'}</button>
    <noscript><p className="text-sm text-muted">Enable JavaScript to subscribe.</p></noscript>
    <p id={id} role="status" className={`text-sm ${state.message && !state.ok ? 'text-rust' : 'text-muted'}`}>{[state.fields?.email, state.fields?.consent].filter(Boolean).join(' ') || state.message || 'This form records your signup; it does not send an email.'}</p>
    {state.unsubscribeCode && <code aria-label="Unsubscribe code" className="block bg-paper p-2 text-sm break-all text-ink">{state.unsubscribeCode}</code>}
    <a href="/unsubscribe" className="inline-flex min-h-11 items-center text-sm font-semibold underline">Manage or unsubscribe</a>
  </form>
}
