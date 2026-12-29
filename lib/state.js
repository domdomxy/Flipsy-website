import { adminGuild } from './discord';
import { redis } from './redis';

// What the bot last published for a server, plus its latest reply to a change
export async function load(guildId) {
  if (!(await adminGuild(guildId))) return {};
  const [raw, notice] = await Promise.all([redis('GET', `state:${guildId}`), redis('GET', `notice:${guildId}`)]);
  return { state: JSON.parse(raw ?? 'null'), notice };
}
