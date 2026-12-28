import Link from 'next/link';
import { SquareSlash, Shield, Trophy, Coins, Music, Mic, Ticket, Wrench } from 'lucide-react';
import { adminGuild } from '../../../lib/discord';
import { redis } from '../../../lib/redis';
import commands from '../../../data/commands.json';

const MODULES = [
  ['moderation', 'Moderation', Shield], ['levels', 'Levels', Trophy], ['economy', 'Economy', Coins],
  ['music', 'Music', Music], ['voice', 'Voice', Mic], ['tickets', 'Tickets', Ticket], ['utility', 'Utility', Wrench],
];

export default async function Overview({ params }) {
  const { guildId } = await params;
  const guild = await adminGuild(guildId);
  if (!guild) return null;
  const prefix = (await redis('HGET', 'prefixes', guildId)) ?? '!';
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
      <h2>Set up in Discord</h2>
      <div className="tiles">
        {MODULES.map(([key, name, Icon]) => (
          <Link key={key} href="/commands"><Icon /><h3>{name}</h3><p>{commands.filter((c) => c.category === key).length} commands</p></Link>
        ))}
      </div>
    </>
  );
}
