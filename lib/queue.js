import { redis } from './redis';

// Member and bot-owner requests are not server settings
const PERSONAL = /^(preview|daily|cosmetic|owner|reminder_)/;

export async function queued(guildId) {
  const raw = (await redis('LRANGE', 'actions', 0, -1)) ?? [];
  return raw.map((r) => JSON.parse(r)).filter((a) => a.guild === guildId && !PERSONAL.test(a.type));
}
