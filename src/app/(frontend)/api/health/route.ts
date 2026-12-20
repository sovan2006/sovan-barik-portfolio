import { checkDatabaseHealth } from '@/lib/portfolio-db'

export const dynamic = 'force-dynamic'

export async function GET() {
  const database = await checkDatabaseHealth()
  const ok = database === 'connected'
  return Response.json(
    { status: ok ? 'ok' : 'degraded', database },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
