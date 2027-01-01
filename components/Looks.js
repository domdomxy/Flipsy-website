import InfoTip from './InfoTip';
import { Waiting } from './Editor';
import Fitting from './Fitting';
import { coins } from './Coins';
import { discord } from '../lib/discord';
import { redis } from '../lib/redis';
import { servers } from '../lib/servers';

export default async function Looks({ guildId, sent, title, kinds }) {
  const user = await discord('/users/@me');
  if (!user || !(await servers())?.some((s) => s.id === guildId && s.hasBot)) return <p>You need to be in this server.</p>;
  const [catalog, art, wallets, notice] = await Promise.all([redis('GET', 'cosmetics'), redis('GET', 'cardart'), redis('GET', `wallets:${guildId}`), redis('GET', `notice:${guildId}:${user.id}`)]);
  const mine = JSON.parse(wallets ?? '{}')[user.id];
  if (!catalog || !mine) return <><h1>{title}</h1><p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p></>;
  const now = Date.now() / 1000;
  const cards = JSON.parse(art ?? '{}');
  // unreleased and ended items only show to members who own them
  const items = Object.fromEntries(Object.entries(JSON.parse(catalog)).map(([kind, list]) => [kind, list
    .filter((i) => mine[kind]?.owned.includes(i.key) || ((!i.starts || i.starts <= now) && (i.until == null || i.until > now)))
    .map((i) => ({
      ...i,
      card: kind === 'backgrounds' ? cards[i.key] : undefined,
      fresh: !!i.starts && i.starts <= now && now - i.starts < 7 * 86400,
      featured: (!i.starts || i.starts <= now) && (i.until > now || (!!i.starts && now - i.starts < 7 * 86400)),
      ends: i.until > now ? (i.until - now >= 86400 ? `${Math.ceil((i.until - now) / 86400)}d` : `${Math.ceil((i.until - now) / 3600)}h`) : null,
    })).sort((a, b) => b.featured - a.featured)]));

  return (
    <>
      <div className="lookhead">
        <h1>{title}<InfoTip text="Buy a look with your coins, or switch to one you own." /></h1>
        <p className="balance">Your balance {coins(mine.balance)}</p>
      </div>
      <Waiting sent={sent} notice={notice} />
      <Fitting guildId={guildId} items={items} mine={mine} kinds={kinds} />
    </>
  );
}
