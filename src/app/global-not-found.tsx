import type { Metadata } from 'next'
import Link from 'next/link'
import { profile } from '@/portfolio-data'
import './(frontend)/styles.css'

export const metadata: Metadata = { title: `Page not found — ${profile.name}` }

export default function GlobalNotFound() {
  return <html lang="en"><body className="bg-paper text-ink">
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col justify-center px-5 py-12 sm:px-12">
      <p className="font-mono text-sm font-medium tracking-widest text-rust uppercase">404 / {profile.name}</p>
      <h1 className="mt-4 text-[clamp(3rem,10vw,9rem)] leading-[.9] font-black tracking-[-.08em] uppercase">Page not found<span className="text-rust">.</span></h1>
      <p className="mt-5 text-muted">This page may have moved or no longer exists.</p>
      <Link className="mt-6 inline-flex min-h-12 w-fit items-center border border-ink px-4 text-sm font-bold uppercase hover:bg-ink hover:text-white" href="/">Back to home ↗</Link>
    </main>
  </body></html>
}
