import { me, myGuilds } from './discord';
import { blocked } from './blocked';
import { redis } from './redis';

// Servers the user can manage, plus any others they share with Flipsy
export async function servers() {
  const guilds = await myGuilds();
  if (!guilds) return null;
  const botGuilds = JSON.parse((await redis('GET', 'guilds')) ?? '[]');
  const allowed = !!(await me());
  return Promise.all(guilds
    .filter((g) => g.owner || (BigInt(g.permissions) & 0x20n) !== 0n || botGuilds.includes(g.id))
    .map(async (g) => {
      const banned = await blocked(g.id);
      const admin = g.owner || (BigInt(g.permissions) & 0x8n) !== 0n;
      const manage = g.owner || (BigInt(g.permissions) & 0x20n) !== 0n;
      return { id: g.id, name: g.name, icon: g.icon, admin, manage, role: g.owner ? 'Owner' : admin ? 'Admin' : manage ? 'Manager' : 'Member', hasBot: allowed && !banned && botGuilds.includes(g.id), banned: banned ? banned.reason : null };
    }));
}
