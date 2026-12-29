import Link from 'next/link';
import { SquareSlash } from 'lucide-react';
import CategoryCards from '../../../components/CategoryCards';
import { adminGuild } from '../../../lib/discord';
import { redis } from '../../../lib/redis';
import commands from '../../../data/commands.json';

export default async function Overview({ params }) {
  const { guildId } = await params;
  const guild = await adminGuild(guildId);
  if (!guild) return null;
  const prefix = (await redis('HGET', 'prefixes', guildId)) ?? '!';
  const state = JSON.parse((await redis('GET', `state:${guildId}`)) ?? '{}');
  const counts = {};
  for (const c of commands) counts[c.category] = (counts[c.category] ?? 0) + 1;
  const stats = [['Members', guild.approximate_member_count ?? 'Unknown'], ['Prefix', prefix], ['Commands', commands.length]];

  return (
    <>
      <section className="banner">
        {guild.icon && <img src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`} alt="" />}
        <div><h1>{guild.name}</h1><p>Manage Flipsy in this server.</p></div>
        <dl>{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      <h2>Settings</h2>
      <div className="tiles">
        <Link href={`/dashboard/${guildId}/prefix`}><SquareSlash /><h3>Prefix</h3><p>Change how text commands start.</p></Link>
      </div>
      <h2>Command categories</h2>
      <CategoryCards key={guildId} guild={guildId} counts={counts} off={state.off ?? null} />
    </>
  );
}
