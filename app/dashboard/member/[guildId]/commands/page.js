import CommandSwitches from '../../../../../components/CommandSwitches';
import { discord } from '../../../../../lib/discord';
import { redis } from '../../../../../lib/redis';
import { servers } from '../../../../../lib/servers';
import commands from '../../../../../data/commands.json';

export const metadata = { title: 'Commands' };

export default async function Page({ params }) {
  const { guildId } = await params;
  const user = await discord('/users/@me');
  const server = user && (await servers())?.find((s) => s.id === guildId && s.hasBot);
  if (!server) return <><h1>No access</h1><p>Sign in, and make sure you and Flipsy are both in this server.</p></>;
  const [prefix, state] = await Promise.all([redis('HGET', 'prefixes', guildId), redis('GET', `state:${guildId}`)]);
  return <CommandSwitches key={guildId} readOnly prefix={prefix ?? '!'} commands={commands} rules={JSON.parse(state ?? '{}').rules ?? null} />;
}
