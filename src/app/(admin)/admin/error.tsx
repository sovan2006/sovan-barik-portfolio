'use client'

import Link from 'next/link'

export default function AdminError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl px-5 py-12">
    <h1 className="text-3xl font-bold">Workspace unavailable</h1>
    <p className="mt-3 text-muted">The workspace could not load. Try again or return to sign-in.</p>
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" onClick={reset} className="min-h-11 bg-rust px-4 font-semibold text-white">Try again</button>
      <Link href="/admin/login" className="inline-flex min-h-11 items-center border border-line bg-white px-4 font-semibold">Return to sign-in</Link>
    </div>
  </main>
}
