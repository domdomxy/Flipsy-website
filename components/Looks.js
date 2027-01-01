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
  const [catalog, wallets, notice] = await Promise.all([redis('GET', 'cosmetics'), redis('GET', `wallets:${guildId}`), redis('GET', `notice:${guildId}:${user.id}`)]);
  const mine = JSON.parse(wallets ?? '{}')[user.id];
  if (!catalog || !mine) return <><h1>{title}</h1><p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p></>;
  const items = Object.fromEntries(Object.entries(JSON.parse(catalog)).map(([kind, list]) => [kind, list.filter((i) => !i.hidden || mine[kind]?.owned.includes(i.key))]));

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
