import { cache } from 'react';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
import { redis } from './redis';
import { blocked } from './blocked';

export const discord = cache(async (path) => {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`https://discord.com/api${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (res.status !== 429) return res.ok ? res.json() : null;
    const { retry_after = 1 } = await res.json();
    await new Promise((r) => setTimeout(r, retry_after * 1000));
  }
  return null;
});

// Discord rate limits the server list hard, so keep each person's copy for a minute
export const myGuilds = cache(async () => {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;
  const key = `mine:${createHash('sha256').update(token).digest('hex')}`;
  const saved = await redis('GET', key);
  if (saved) return JSON.parse(saved);
  const fresh = await discord('/users/@me/guilds?with_counts=true');
  if (fresh) await redis('SET', key, JSON.stringify(fresh), 'EX', 60);
  return fresh;
});

// the signed-in user, unless they are blacklisted
export async function me() {
  const user = await discord('/users/@me');
  return user && !(await blocked(user.id)) ? user : null;
}

// Flipsy only lets administrators change the prefix (0x8)
export async function adminGuild(id) {
  if (!(await me()) || (await blocked(id))) return undefined;
  const guilds = await myGuilds();
  return guilds?.find((g) => g.id === id && (g.owner || (BigInt(g.permissions) & 0x8n) !== 0n));
}
