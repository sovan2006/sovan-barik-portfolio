import { adminAuthReady, handlers } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

function unavailable() {
  return new Response('Administrator sign-in is not configured.', { status: 503, headers: { 'Cache-Control': 'no-store' } })
}

export const GET: typeof handlers.GET = async request => adminAuthReady() ? handlers.GET(request) : unavailable()
export const POST: typeof handlers.POST = async request => adminAuthReady() ? handlers.POST(request) : unavailable()
