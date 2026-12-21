'use client'

import { useActionState, useState, type ReactNode } from 'react'
import { signIn, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, LogOut } from 'lucide-react'
import { applyAdminChange } from '@/lib/admin-actions'

const button = 'inline-flex min-h-11 items-center justify-center gap-2 border px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-70'

export function AuthButton({ logout = false }: { logout?: boolean }) {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  return <div><button type="button" disabled={pending} className={`${button} w-fit ${logout ? 'border-line bg-white text-ink' : 'border-rust bg-rust text-white'}`}
    onClick={async () => {
      setPending(true)
      setFailed(false)
      try {
        if (logout) await signOut({ redirectTo: '/admin/login' })
        else await signIn('google', { redirectTo: '/admin' })
      } catch { setFailed(true); setPending(false) }
    }}>{pending ? 'Working…' : logout ? 'Sign out' : 'Continue with Google'} {logout ? <LogOut size={16} aria-hidden /> : <ArrowUpRight size={16} aria-hidden />}</button>
    {failed && <p role="alert" className="mt-2 text-sm text-rust">Could not reach sign-in services. Try again.</p>}
  </div>
}

export function AdminForm({ section, record, children, editor }: {
  section: string
  record: string
  children?: ReactNode
  editor?: { revision: number; draft: unknown }
}) {
  const router = useRouter()
  const [json, setJSON] = useState(() => editor ? JSON.stringify(editor.draft, null, 2) : '')
  const [result, action, pending] = useActionState(async (previous: { ok: boolean; message: string }, form: FormData) => {
    const response = await applyAdminChange(previous, form)
    if (response.ok) router.refresh()
    return response
  }, { ok: false, message: '' })
  return <form action={action} aria-busy={pending}>
    <input type="hidden" name="section" value={section} />
    <input type="hidden" name="key" value={record} />
    {editor && <>
      <input type="hidden" name="revision" value={editor.revision} />
      <label className="grid gap-2 text-sm font-semibold">Draft content (JSON)
        <textarea name="draft" required spellCheck={false} maxLength={120000} rows={17} value={json}
          onChange={event => setJSON(event.target.value)}
          className="min-h-44 w-full resize-y border border-line bg-paper p-3 font-mono text-sm font-normal text-ink focus-visible:outline-2 focus-visible:outline-rust" />
      </label>
    </>}
    <fieldset disabled={pending} className="mt-3 flex flex-wrap items-center gap-2">
      {children}
      {editor && <><AdminSubmit operation="draft">Save draft</AdminSubmit><AdminSubmit operation="publish" confirm="Publish this draft to the public portfolio?">Publish changes</AdminSubmit></>}
    </fieldset>
    <p role="status" className="mt-2 text-sm text-ink">{pending ? 'Saving…' : result.message}</p>
  </form>
}

export function AdminSubmit({ operation, confirm, children }: { operation: string; confirm?: string; children: ReactNode }) {
  return <button name="operation" value={operation} type="submit" className={`${button} ${operation === 'publish' ? 'border-rust bg-rust text-white hover:bg-[#80250f]' : 'border-line bg-white text-ink hover:bg-paper'}`}
    onClick={confirm ? event => { if (!window.confirm(confirm)) event.preventDefault() } : undefined}>{children}</button>
}
