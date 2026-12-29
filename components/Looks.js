import { Waiting } from './Editor';
import { choose } from '../lib/actions';
import { discord } from '../lib/discord';
import { redis } from '../lib/redis';
import { servers } from '../lib/servers';

export default async function Looks({ guildId, sent, title, kinds }) {
  const user = await discord('/users/@me');
  if (!user || !(await servers())?.some((s) => s.id === guildId && s.hasBot)) return <p>You need to be in this server.</p>;
  const [catalog, wallets, notice] = await Promise.all([redis('GET', 'cosmetics'), redis('GET', `wallets:${guildId}`), redis('GET', `notice:${guildId}:${user.id}`)]);
  const mine = JSON.parse(wallets ?? '{}')[user.id];
  if (!catalog || !mine) return <><h1>{title}</h1><p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p></>;
  const items = JSON.parse(catalog);
  const coins = (amount) => <span className="coins"><img src="/logo.png" alt="noodle coins" />{amount.toLocaleString('en-US')}</span>;

  return (
    <>
      <h1>{title}</h1>
      <p>You have <b>{coins(mine.balance)}</b> in this server.</p>
      <Waiting sent={sent} notice={notice} />
      {kinds.map(([kind, heading]) => (
        <section key={kind}>
          <h2>{heading}</h2>
          <div className="looks">
            {items[kind].map((item) => {
              const owned = mine[kind].owned.includes(item.key);
              const active = mine[kind].active === item.key;
              const colors = item.colors?.map((c) => `rgb(${c.join(',')})`).join(',');
              return (
                <form key={item.key} action={choose} className="card look">
                  <input type="hidden" name="guild" value={guildId} />
                  <input type="hidden" name="kind" value={kind} />
                  <input type="hidden" name="key" value={item.key} />
                  <div className={`swatch ${kind}`} style={colors && { background: `linear-gradient(135deg,${colors})` }}>
                    {item.image && <img src={item.image} alt="" loading="lazy" />}
                  </div>
                  <b>{item.name}</b>
                  <small>{item.about}</small>
                  <button className={owned ? 'button ghost' : 'button'} disabled={active || (!owned && mine.balance < item.price)}>
                    {active ? 'Equipped' : owned ? 'Equip' : <>Buy for {coins(item.price)}</>}
                  </button>
                </form>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
