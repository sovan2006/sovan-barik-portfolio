import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../(frontend)/styles.css'

export const metadata: Metadata = { title: 'Portfolio administration', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="min-h-screen bg-[#f5ede2] text-ink antialiased">{children}</body></html>
}
