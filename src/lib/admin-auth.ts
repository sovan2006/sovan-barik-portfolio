import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import { redirect } from 'next/navigation'
import { isOwnerIdentity, normalizedAdminEmail, ownerEmail } from './admin-policy'
import { parsePortfolioOrigin } from './portfolio-origin'

export function adminAuthReady() {
  return !!(parsePortfolioOrigin(process.env.AUTH_URL) &&
    (process.env.AUTH_SECRET?.length ?? 0) >= 32 &&
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)
}

declare module 'next-auth' {
  interface Session { ownerUntil?: number }
}

const { auth, handlers } = NextAuth(() => ({
  trustHost: true, // Used only when a fixed HTTPS AUTH_URL is configured.
  useSecureCookies: true,
  secret: process.env.AUTH_SECRET,
  logger: { error: () => console.error('[portfolio-admin] authentication failed') },
  providers: [Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET, checks: ['pkce', 'state', 'nonce'] })],
  pages: { signIn: '/admin/login', error: '/admin/login' },
  session: { strategy: 'jwt', maxAge: 60 * 60 },
  callbacks: {
    signIn: ({ account, profile }) => adminAuthReady() && isOwnerIdentity(account, profile),
    jwt: ({ token, account, profile }) => {
      if (account) {
        if (!isOwnerIdentity(account, profile)) return null
        token.email = ownerEmail
        token.ownerUntil = Date.now() + 3_600_000
      }
      return typeof token.ownerUntil === 'number' && token.ownerUntil > Date.now() ? token : null
    },
    session: ({ session, token }) => ({ ...session, ownerUntil: Number(token.ownerUntil) }),
    redirect: ({ url, baseUrl }) => {
      const origin = parsePortfolioOrigin(process.env.AUTH_URL)
      if (!origin) return baseUrl
      const allowed = new Set(['/admin', '/admin/login'])
      try {
        const destination = new URL(url, origin)
        if (destination.origin === origin && allowed.has(destination.pathname)) return `${origin}${destination.pathname}`
      } catch { /* use the fixed admin destination */ }
      return `${origin}/admin`
    },
  },
}))

export { handlers }

export async function readAdmin() {
  if (!adminAuthReady()) return null
  const session = await auth()
  const email = normalizedAdminEmail(session?.user?.email)
  return email === ownerEmail && (session?.ownerUntil ?? 0) > Date.now()
    ? { email, role: 'SUPER_ADMIN' as const }
    : null
}

export async function requireAdmin() {
  const admin = await readAdmin()
  if (!admin) redirect('/admin/login')
  return admin
}
