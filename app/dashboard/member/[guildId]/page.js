import InfoTip from '../../../../components/InfoTip';
import Submit from '../../../../components/Submit';
import { Waiting } from '../../../../components/Editor';
import { claimDaily } from '../../../../lib/actions';
import Link from 'next/link';
import { Star, Trophy, TrendingUp, Wallet, ChevronRight } from 'lucide-react';
import { coins } from '../../../../components/Coins';
import { discord } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';
import { servers } from '../../../../lib/servers';

// A member's own page: only their own numbers are shown
const wait = (ready) => {
  const minutes = Math.ceil((ready * 1000 - Date.now()) / 60000);
  return minutes <= 0 ? 'Ready now.' : `Ready in ${Math.floor(minutes / 60)}h ${minutes % 60}m.`;
};

export const metadata = { title: 'My profile' };

export default async function Page({ params, searchParams }) {
  const { guildId } = await params;
  const { sent } = await searchParams;
  const user = await discord('/users/@me');
  const server = user && (await servers())?.find((s) => s.id === guildId && s.hasBot);
  if (!server) {
    return (
      <section className="empty">
        <h1>{user ? 'No access' : 'Sign in to continue'}</h1>
        <p>{user ? 'You need to be in this server, and Flipsy does too.' : 'Sign in to see your servers.'}</p>
        <Link href="/dashboard" className="button">Back to servers</Link>
      </section>
    );
  }

  const [saved, wallets, catalog, notice] = await Promise.all([redis('HGET', 'prefixes', guildId), redis('GET', `wallets:${guildId}`), redis('GET', 'cosmetics'), redis('GET', `notice:${guildId}:${user.id}`)]);
  const prefix = saved ?? '!';
  const name = user.global_name || user.username;
  const mine = JSON.parse(wallets ?? '{}')[user.id];
  const items = JSON.parse(catalog ?? 'null');
  const number = (n) => n.toLocaleString('en-US');
  const stats = mine && [
    ['Level', Star, mine.rank?.level ?? 0],
    ['Server rank', Trophy, mine.rank ? `#${mine.rank.position}` : '—'],
    ['XP to next level', TrendingUp, mine.rank ? number(mine.rank.needed - mine.rank.xp) : '—'],
    ['Balance', Wallet, coins(mine.balance)],
  ];
  return (
    <>
      <section className="banner profile">
        {server.icon && <img src={`https://cdn.discordapp.com/icons/${server.id}/${server.icon}.png?size=128`} alt="" />}
        <div><h1>{server.name}</h1><p>Your overview, {name}.</p></div>
        {stats && <dl>{stats.map(([k, I, v]) => <div key={k}><dt><I size={16} />{k}</dt><dd>{v}</dd></div>)}</dl>}
      </section>
      <Waiting sent={sent} notice={notice} />
      {!mine ? <p>Flipsy hasn’t shared your information yet. Try again shortly.</p> : (
        <div className="facts">
          <section className="card">
            <h2>Level progress<InfoTip text="You earn XP by chatting. A full bar takes you to the next level." /></h2>
            {mine.rank ? (
              <>
                <progress value={mine.rank.xp} max={mine.rank.needed} aria-label="XP towards the next level" />
                <p>{number(mine.rank.xp)} of {number(mine.rank.needed)} XP towards level {mine.rank.level + 1}</p>
              </>
            ) : <p>Send a message in the server to earn your first XP.</p>}
          </section>
          <section className="card">
            <h2>This week<InfoTip text="XP you earned this week, compared with others here." /></h2>
            {mine.rank?.weeklyXp ? <p><b>{number(mine.rank.weeklyXp)} XP</b>, ranked #{mine.rank.weeklyPosition} in this server.</p> : <p>No XP yet this week.</p>}
          </section>
          {mine.daily && (
            <section className="card">
              <h2>Daily bowl<InfoTip text="A reward you can claim once a day." /></h2>
              <p><b>{wait(mine.daily.ready)}</b> Current streak: {mine.daily.streak}.</p>
              <form action={claimDaily} className="claim">
                <input type="hidden" name="guild" value={guildId} />
                <Submit className="button" disabled={mine.daily.ready * 1000 > Date.now()}>Claim daily bowl</Submit>
              </form>
              <p className="quiet">You can also use <code>{prefix}daily</code> in Discord.</p>
            </section>
          )}
          {items && (
            <section className="card">
              <h2>Your collection<InfoTip text="Backgrounds and frames you own, and the ones in use." /></h2>
              <ul className="collection">
                {[['backgrounds', 'Rank background', 'rank'], ['frames', 'Frame', 'rank'], ['boards', 'Leaderboard', 'leaderboard']].map(([kind, label, page]) => (
                  <li key={kind}>
                    <Link href={`/dashboard/member/${guildId}/backgrounds/${page}`}>
                      <span><small>{label}</small>{items[kind].find((i) => i.key === mine[kind].active)?.name}</span>
                      <em>{mine[kind].owned.length}/{items[kind].length}</em>
                      <ChevronRight size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
      <p><Link href="/commands">See all commands</Link></p>
    </>
  );
}
