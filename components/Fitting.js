'use client';
import { useRef, useState } from 'react';
import { choose } from '../lib/actions';

export const coins = (amount) => <span className="coins"><img src="/logo.png" alt="noodle coins" />{amount.toLocaleString('en-US')}</span>;
const paint = (item) => {
  if (!item) return undefined;
  const gradient = item.colors && `linear-gradient(135deg,${item.colors.map((c) => `rgb(${c.join(',')})`).join(',')})`;
  // a dark veil keeps the text readable over pictures, the colours show if a picture fails
  return { background: item.image ? `linear-gradient(#0006,#0006), url("${item.image}") center/cover, ${gradient || '#222327'}` : gradient || '#222327' };
};

export default function Fitting({ guildId, items, mine, kinds, name, avatar }) {
  const [tried, setTried] = useState({});
  const [buying, setBuying] = useState(null);
  const dialog = useRef(null);
  const find = (kind, key) => items[kind].find((i) => i.key === key);
  const shown = (kind) => find(kind, tried[kind] ?? mine[kind].active);
  const frame = shown('frames');
  const board = kinds.some(([kind]) => kind === 'boards');

  const face = (
    <span className="face">
      <img src={avatar} alt="" />
      {frame?.image && <img className="ring" src={frame.image} alt="" style={{ width: `${(frame.span ?? 1.5) * 100}%` }} />}
    </span>
  );
  const bar = <span className="meter"><i /></span>;
  const hidden = (kind, key) => [['guild', guildId], ['kind', kind], ['key', key]].map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />);
  const ask = (kind, item) => { setBuying({ kind, item }); dialog.current.showModal(); };

  return (
    <>
      <div className="mock" style={board ? paint(shown('boards')) : undefined}>
        <div className="mockcard" style={paint(shown('backgrounds'))}>
          {board && <b>#1</b>}
          {face}
          <div><b>{name}</b><small>Level 12 · 640 / 1,000 XP</small>{bar}</div>
        </div>
        {board && [2, 3].map((n) => <div key={n} className="mockcard other"><b>#{n}</b><span className="face" /><div><b>Member {n}</b>{bar}</div></div>)}
      </div>
      <p className="note">Preview only, with sample level and XP. The card in Discord differs slightly.
        {Object.keys(tried).length > 0 && <button type="button" className="button ghost" onClick={() => setTried({})}>Back to equipped</button>}</p>

      {kinds.map(([kind, heading]) => (
        <section key={kind}>
          <h2>{heading}</h2>
          <div className="looks">
            {items[kind].map((item) => {
              const owned = mine[kind].owned.includes(item.key);
              const active = mine[kind].active === item.key;
              return (
                <form key={item.key} action={choose} className="card look" data-tried={tried[kind] === item.key}>
                  {hidden(kind, item.key)}
                  <button type="button" className={`swatch ${kind}`} style={kind === 'frames' ? undefined : paint(item)} aria-label={`Try ${item.name}`} onClick={() => setTried({ ...tried, [kind]: item.key })}>
                    {kind === 'frames' && item.image && <img src={item.image} alt="" />}
                  </button>
                  <b>{item.name}</b>
                  <small>{item.about}</small>
                  <button type="button" className="button ghost" onClick={() => setTried({ ...tried, [kind]: item.key })}>Try it</button>
                  {owned ? <button className="button ghost" disabled={active}>{active ? 'Equipped' : 'Equip'}</button>
                    : <button type="button" className="button" disabled={mine.balance < item.price} onClick={() => ask(kind, item)}>Buy for {coins(item.price)}</button>}
                </form>
              );
            })}
          </div>
        </section>
      ))}

      <dialog ref={dialog} className="confirm">
        {buying && (
          <form action={choose} onSubmit={() => dialog.current.close()}>
            {hidden(buying.kind, buying.item.key)}
            <h2>Buy {buying.item.name}?</h2>
            <p>Price: {coins(buying.item.price)}</p>
            <p>Balance after: {coins(mine.balance - buying.item.price)}</p>
            <div className="actions">
              <button className="button">Confirm purchase</button>
              <button type="button" className="button ghost" onClick={() => dialog.current.close()}>Cancel</button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
