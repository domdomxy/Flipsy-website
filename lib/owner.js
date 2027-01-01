import { discord, me } from './discord';
import { redis } from './redis';

// the signed-in user if they own the bot, otherwise null
export async function botOwner() {
  const user = await discord('/users/@me');
  const owners = JSON.parse((await redis('GET', 'owners')) ?? '[]');
  return user && owners.includes(user.id) ? user : null;
}

// whoever may handle reports: the owner, or a member of the support server's moderator role
export async function reviewer() {
  const user = await me();
  if (!user) return null;
  const [owners, mods] = (await Promise.all(['owners', 'report_mods'].map((key) => redis('GET', key)))).map((raw) => JSON.parse(raw ?? '[]'));
  const owner = owners.includes(user.id);
  return owner || mods.includes(user.id) ? { ...user, owner } : null;
}

// moderators don't get reports about themselves, which would show who sent them
export const visibleTo = (reports, staff) => (staff.owner ? reports : reports.filter((r) => !(r.kind === 'user' && r.target === staff.id)));

// the bot owner, or a member of the support server's shop role
export async function shopStaff() {
  const user = await me();
  if (!user) return null;
  const [owners, managers] = (await Promise.all(['owners', 'shop_mods'].map((key) => redis('GET', key)))).map((raw) => JSON.parse(raw ?? '[]'));
  const owner = owners.includes(user.id);
  return owner || managers.includes(user.id) ? { ...user, owner } : null;
}
