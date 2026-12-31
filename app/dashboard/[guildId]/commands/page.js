import CommandSwitches from '../../../../components/CommandSwitches';
import { adminGuild } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';
import { overlay } from '../../../../lib/overlay';
import { queued } from '../../../../lib/queue';
import commands from '../../../../data/commands.json';

export const metadata = { title: 'Commands' };

export default async function Page({ params }) {
  const { guildId } = await params;
  if (!(await adminGuild(guildId))) return null;
  const [prefix, state] = await Promise.all([redis('HGET', 'prefixes', guildId), redis('GET', `state:${guildId}`)]);
  const data = overlay(JSON.parse(state ?? 'null'), await queued(guildId)) ?? {};
  return <CommandSwitches key={guildId} guild={guildId} prefix={prefix ?? '!'} commands={commands} rules={data.rules ?? null} channels={data.channelRules ? data.channels : null} channelRules={data.channelRules} />;
}
