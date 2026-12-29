import { discord } from './discord';
import { redis } from './redis';

// Servers the user can manage, plus any others they share with Flipsy
export async function servers() {
  const guilds = await discord('/users/@me/guilds?with_counts=true');
  if (!guilds) return null;
  const botGuilds = JSON.parse((await redis('GET', 'guilds')) ?? '[]');
  return guilds
    .filter((g) => g.owner || (BigInt(g.permissions) & 0x20n) !== 0n || botGuilds.includes(g.id))
    .map((g) => {
      const admin = g.owner || (BigInt(g.permissions) & 0x8n) !== 0n;
      const manage = g.owner || (BigInt(g.permissions) & 0x20n) !== 0n;
      return { id: g.id, name: g.name, icon: g.icon, admin, manage, role: g.owner ? 'Owner' : admin ? 'Admin' : manage ? 'Manager' : 'Member', hasBot: botGuilds.includes(g.id) };
    });
}
