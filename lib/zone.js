'use server';
import { cookies } from 'next/headers';
import { me } from './discord';
import { redis } from './redis';

// Hands the browser's time zone to the bot, at most once a week unless it changes
export async function saveZone() {
  const jar = await cookies();
  const zone = jar.get('tz')?.value ?? '';
  if (!/^[A-Za-z0-9_+\-/]{1,64}$/.test(zone) || jar.get('tz_sent')?.value === zone) return;
  const user = await me();
  if (!user) return;
  await redis('RPUSH', 'actions', JSON.stringify({ guild: '0', type: 'zone', data: { zone, by: user.id } }));
  jar.set('tz_sent', zone, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800, path: '/' });
}
