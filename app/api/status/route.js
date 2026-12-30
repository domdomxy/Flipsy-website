import { redis } from '../../../lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const status = JSON.parse((await redis('GET', 'status')) ?? 'null');
    // the age is worked out here, so a visitor's wrong clock can't make Flipsy look offline
    const age = status && Math.max(0, Math.floor(Date.now() / 1000) - status.updated);
    return Response.json({ status, age }, { headers: { 'Cache-Control': 'public, s-maxage=15' } });
  } catch {
    return Response.json({ error: 'database' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
