import { cache } from 'react';
import { cookies } from 'next/headers';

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

// Flipsy only lets administrators change the prefix (0x8)
export async function adminGuild(id) {
  const guilds = await discord('/users/@me/guilds?with_counts=true');
  return guilds?.find((g) => g.id === id && (g.owner || (BigInt(g.permissions) & 0x8n) !== 0n));
}
