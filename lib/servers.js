import { discord } from './discord';
import { redis } from './redis';

// Servers the user can manage, marked with whether Flipsy is in them
export async function servers() {
  const guilds = await discord('/users/@me/guilds?with_counts=true');
  if (!guilds) return null;
  const botGuilds = JSON.parse((await redis('GET', 'guilds')) ?? '[]');
  return guilds
    .filter((g) => g.owner || (BigInt(g.permissions) & 0x20n) !== 0n)
    .map((g) => {
      const admin = g.owner || (BigInt(g.permissions) & 0x8n) !== 0n;
      return { id: g.id, name: g.name, icon: g.icon, admin, role: g.owner ? 'Owner' : admin ? 'Admin' : 'Manager', hasBot: botGuilds.includes(g.id) };
    });
}
