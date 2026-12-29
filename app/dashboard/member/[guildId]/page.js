import Link from 'next/link';
import { Chat, Message, TagBody } from '../../../../components/Preview';
import { coins } from '../../../../components/Coins';
import { discord } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';
import { servers } from '../../../../lib/servers';

// Read-only page for any member. Only public data is rendered: no staff tags, triggers or channel list.
export default async function Page({ params }) {
  const { guildId } = await params;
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

  const [raw, saved, wallets] = await Promise.all([redis('GET', `state:${guildId}`), redis('HGET', 'prefixes', guildId), redis('GET', `wallets:${guildId}`)]);
  const mine = JSON.parse(wallets ?? '{}')[user.id];
  const number = (n) => n.toLocaleString('en-US');
  const stats = mine && [
    ['Level', mine.rank?.level ?? 0],
    ['Server rank', mine.rank ? `#${mine.rank.position}` : '—'],
    ['XP to next level', mine.rank ? number(mine.rank.needed - mine.rank.xp) : '—'],
    ['Balance', coins(mine.balance)],
  ];
  const state = JSON.parse(raw ?? 'null');
  const prefix = saved ?? '!';
  const name = user.global_name || user.username;
  const words = { server: server.name, user: `@${name}`, 'user.mention': `@${name}`, username: name, 'user.name': name };
  const fill = (value) => typeof value === 'string' ? value.replace(/\{([a-z.]+)\}/g, (all, key) => Object.hasOwn(words, key) ? words[key] : all)
    : Array.isArray(value) ? value.map(fill)
    : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v)])) : value;

  const tags = (state?.tags ?? []).filter((t) => !t.options?.staff);
  const topics = state?.topics ?? [];

  const answer = (tag, embed) => (
    <Chat channel="flipsy">
      <Message><TagBody {...(embed ? { embed } : {})} only={[]} tag={fill(tag)} /></Message>
    </Chat>
  );

  return (
    <>
      <section className="banner">
        {server.icon && <img src={`https://cdn.discordapp.com/icons/${server.id}/${server.icon}.png?size=128`} alt="" />}
        <div><h1>{server.name}</h1><p>Your overview, {name}.</p></div>
        {stats && <dl>{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      </section>
      <p>Type <code>{prefix}help</code> in the server to use Flipsy. <Link href="/commands">See all commands</Link>.</p>
      {!state ? <p>Flipsy hasn’t shared this server’s information yet. Try again shortly.</p> : (
        <>
          <h2>Help and answers</h2>
          {!topics.length && <p>No help topics yet.</p>}
          <div className="topics">
            {topics.map((t) => {
              const look = JSON.parse(t.look || '{}');
              return (
                <details key={t.id} className="card">
                  <summary>{t.name}</summary>
                  {t.summary && <p>{t.summary}</p>}
                  {answer({ title: look.title || t.name, content: t.answer || 'No information has been added yet.', options: look }, true)}
                  {!!t.tickets && <p>Still stuck? Open a ticket from the ticket panel in the server.</p>}
                </details>
              );
            })}
          </div>
          <h2>Tags</h2>
          {!tags.length && <p>No tags yet.</p>}
          <div className="topics">
            {tags.map((t) => (
              <details key={t.name} className="card">
                <summary><code>{prefix}tag {t.name}</code></summary>
                {answer(t)}
              </details>
            ))}
          </div>
        </>
      )}
    </>
  );
}
