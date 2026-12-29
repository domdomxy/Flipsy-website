import { redis } from '../../../lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stats = JSON.parse((await redis('GET', 'stats')) ?? 'null');
  // Visitors share one cached answer, which spares the database
  return Response.json(stats, { headers: { 'Cache-Control': 'public, s-maxage=30' } });
}
