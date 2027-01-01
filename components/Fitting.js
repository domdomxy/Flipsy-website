'use client';
import Submit from './Submit';
import { useEffect, useRef, useState } from 'react';
import { askPreview, choose, getPreview } from '../lib/actions';
import { coins } from './Coins';

const paint = (item) => {
  if (!item) return undefined;
  if (item.card) return { background: `url("${item.card}") center/contain no-repeat` };
  const gradient = item.colors && `linear-gradient(135deg,${item.colors.map((c) => `rgb(${c.join(',')})`).join(',')})`;
  // a dark veil keeps the text readable over pictures, the colours show if a picture fails
  return { background: item.image ? `linear-gradient(#0006,#0006), url("${item.image}") center/cover, ${gradient || '#222327'}` : gradient || '#222327' };
};

export default function Fitting({ guildId, items, mine, kinds }) {
  const [tried, setTried] = useState({});
  const [buying, setBuying] = useState(null);
  const dialog = useRef(null);
  const mock = useRef(null);
  const cache = useRef({});
  const [image, setImage] = useState('');
  const [status, setStatus] = useState('');
  const [away, setAway] = useState(false);
  const [closed, setClosed] = useState(false);
  const [show, setShow] = useState('all');
  const find = (kind, key) => items[kind].find((i) => i.key === key);
  const board = kinds.some(([kind]) => kind === 'boards');
  const key = (kind) => tried[kind] ?? mine[kind].active;
  const look = JSON.stringify(board ? { view: 'boards', board: key('boards') } : { view: 'rank', background: key('backgrounds'), frame: key('frames') });

  useEffect(() => {
    let stale = false;
    const saved = cache.current[look];
    if (saved) { setImage(saved); setStatus(''); return; }
    setStatus('Drawing your preview…');
    (async () => {
      const id = await askPreview(guildId, JSON.parse(look));
      for (let i = 0; id && i < 25 && !stale; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const png = await getPreview(id);
        if (png && !stale) { cache.current[look] = png; setImage(png); setStatus(''); return; }
      }
      if (!stale) setStatus('No preview yet. Make sure Flipsy is running, then try again.');
    })().catch(() => !stale && setStatus('The preview couldn’t load.'));
    return () => { stale = true; };
  }, [guildId, look]);

  // show the small copy only while the big one is scrolled out of sight
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    watch.observe(mock.current);
    return () => watch.disconnect();
  }, []);
  const tryOn = (kind, item) => { setClosed(false); setTried({ ...tried, [kind]: item }); };
  const hidden = (kind, key) => [['guild', guildId], ['kind', kind], ['key', key]].map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />);
  const ask = (kind, item) => { setBuying({ kind, item }); dialog.current.showModal(); };

  return (
    <>
      <div className="mock" ref={mock}>
        {image && <img src={image} alt="Preview of your card" style={{ opacity: status ? 0.5 : 1 }} />}
        {status && <p role="status">{status}</p>}
      </div>
      {away && !closed && image && (
        <div className={`floating${board ? ' tall' : ''}`}>
          <img src={image} alt="Preview of your card" />
          <button type="button" aria-label="Close preview" onClick={() => setClosed(true)}>×</button>
        </div>
      )}
      <p className="note fitnote">{board ? 'The first page of this server’s leaderboard, drawn by Flipsy.' : 'Your card, drawn by Flipsy.'}
        {Object.keys(tried).length > 0 && <button type="button" className="button ghost" onClick={() => setTried({})}>Back to equipped</button>}</p>

      <div className="shopfilter" role="group" aria-label="Show items">
        {[['all', 'All'], ['owned', 'Owned'], ['shop', 'Not owned'], ['exclusive', 'Exclusive']].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={show === value} onClick={() => setShow(value)}>{label}</button>
        ))}
      </div>
      {kinds.map(([kind, heading]) => {
        const list = items[kind].filter((item) => show === 'all' || (show === 'exclusive' ? !!item.ends : mine[kind].owned.includes(item.key) === (show === 'owned')));
        return (
        <section key={kind}>
          <h2>{heading}</h2>
          {!list.length && <p className="note">{show === 'exclusive' ? 'No exclusive items right now. They appear here for a limited time.' : show === 'owned' ? 'You don’t own any of these yet.' : 'You own everything here.'}</p>}
          <div className="looks">
            {list.map((item) => {
              const owned = mine[kind].owned.includes(item.key);
              const active = mine[kind].active === item.key;
              return (
                <form key={item.key} action={choose} className="card look" data-tried={tried[kind] === item.key} data-active={active}>
                  {hidden(kind, item.key)}
                  <button type="button" className={`swatch ${kind}`} style={kind === 'frames' ? undefined : paint(item)} aria-label={`Try ${item.name}`} onClick={() => tryOn(kind, item.key)}>
                    {kind === 'frames' && item.image && <img src={item.image} alt="" />}
                  </button>
                  <b>{item.name}</b>
                  {(item.fresh || item.ends) && (
                    <span className="tags">{item.fresh && <span className="tag new">New</span>}{item.ends && <span className="tag limited">Exclusive · {item.ends} left</span>}</span>
                  )}
                  <small>{item.about}</small>
                  <button type="button" className="button ghost" onClick={() => tryOn(kind, item.key)}>Try it</button>
                  {owned ? <Submit className="button ghost" disabled={active}>{active ? 'Equipped' : 'Equip'}</Submit>
                    : <button type="button" className="button" disabled={mine.balance < item.price} onClick={() => ask(kind, item)}>Buy for {coins(item.price)}</button>}
                </form>
              );
            })}
          </div>
        </section>
        );
      })}

      {/* the form fills the dialog, so a click that lands on the dialog itself is outside it */}
      <dialog ref={dialog} className="confirm" aria-labelledby="buytitle"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {buying && (
          <form action={choose} onSubmit={() => dialog.current.close()}>
            {hidden(buying.kind, buying.item.key)}
            <div className={`swatch ${buying.kind}`} style={buying.kind === 'frames' ? undefined : paint(buying.item)}>
              {buying.kind === 'frames' && buying.item.image && <img src={buying.item.image} alt="" />}
            </div>
            <div className="confirmbody">
              <h2 id="buytitle">Buy {buying.item.name}?</h2>
              <p>{buying.item.about}</p>
              <dl>
                <div><dt>Your balance</dt><dd>{coins(mine.balance)}</dd></div>
                <div><dt>Price</dt><dd>− {coins(buying.item.price)}</dd></div>
                <div className="after"><dt>Balance after</dt><dd>{coins(mine.balance - buying.item.price)}</dd></div>
              </dl>
              <div className="actions">
                <button type="button" className="button ghost" onClick={() => dialog.current.close()}>Cancel</button>
                <Submit className="button">Confirm purchase</Submit>
              </div>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
