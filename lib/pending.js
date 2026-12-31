'use server';
import { adminGuild } from './discord';
import { redis } from './redis';
import { queued } from './queue';

const NAMES = { modlog: 'Mod logs', antispam: 'Anti-spam', antiraid: 'Anti-raid', greeting: 'Welcome messages', follow: 'Follows', desk: 'Ticket setup', tag: 'Tags', trigger: 'Triggers', topic: 'Ticket categories', panel: 'Ticket panels' };
const describe = ({ type, data }) => {
  if (type.endsWith('_toggle')) return `Turn ${data.command ?? data.category} ${data.enabled === '1' ? 'on' : 'off'}`;
  const [area, verb] = type.split('_');
  return `${NAMES[area] ?? area}: ${['delete', 'remove'].includes(verb) ? 'remove' : 'save'}`;
};

export async function pending(guildId) {
  if (!(await adminGuild(guildId))) return null;
  const [status, actions] = await Promise.all([redis('GET', 'status'), queued(guildId)]);
  // same limit as the status page
  const offline = Date.now() / 1000 - (JSON.parse(status ?? 'null')?.updated ?? 0) > 120;
  return { offline, items: actions.map(describe) };
}
