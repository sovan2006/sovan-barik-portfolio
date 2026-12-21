import Link from 'next/link'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { redirect } from 'next/navigation'
import { adminAuthReady, readAdmin } from '@/lib/admin-auth'
import { AuthButton } from '@/components/admin-controls'

export const dynamic = 'force-dynamic'

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const ready = adminAuthReady()
  if (await readAdmin()) redirect('/admin')
  const { error } = await searchParams
  return <main className="mx-auto grid min-h-screen max-w-6xl content-center gap-6 p-5 sm:p-10">
    <Link href="/" className="flex min-h-11 w-fit items-center gap-2 font-semibold"><ArrowLeft size={17} aria-hidden /> Back to portfolio</Link>
    <div className="grid max-w-5xl overflow-hidden border border-line bg-white md:grid-cols-[.85fr_1fr]">
      <div className="flex min-h-48 flex-col justify-between gap-6 bg-ink p-6 text-white sm:p-10"><LockKeyhole aria-hidden size={30} className="text-orange" /><div><p className="font-mono text-sm uppercase tracking-widest text-orange">Private workspace</p><p className="mt-2 text-3xl font-extrabold tracking-tight">Sovan Barik</p></div></div>
      <section className="p-6 sm:p-10"><h1 className="text-4xl font-extrabold tracking-tight">Admin sign-in</h1><p className="mt-3 max-w-sm leading-relaxed text-muted">Access is limited to the portfolio owner’s verified Google account. Public registration is not available.</p>
        {error && <p role="alert" className="mt-5 border-l-4 border-rust bg-[#fff0e9] p-3 text-sm text-ink">Sign-in was not authorized. Use the configured owner account or contact the site operator.</p>}
        {ready && !process.env.FIGMA_PREVIEW_OAUTH_REDIRECT_URI
          ? <div className="mt-6"><AuthButton /></div>
          : <p role="status" className="mt-6 border border-line bg-paper p-4 text-sm text-ink">Google sign-in is not available here. Use the approved HTTPS site once its OAuth configuration is verified.</p>}
      </section>
    </div>
  </main>
}
