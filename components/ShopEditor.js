'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CookingPot, Crosshair, Bike, ChevronDown, EyeOff, Frame, Gem, Hourglass, Image, Infinity as Forever, Plus, Trophy, X } from 'lucide-react';
import { shopDo } from '../lib/actions';
import InfoTip from './InfoTip';
import PictureField from './PictureField';
import ReasonDialog from './ReasonDialog';
import ShopPreview from './ShopPreview';
import { coins } from './Coins';

const KINDS = { weapons: ['Hunting', Crosshair], kitchen: ['Kitchen', CookingPot], delivery: ['Delivery', Bike], backgrounds: ['Rank cards', Image], boards: ['Leaderboards', Trophy], frames: ['Decorations', Frame], collectibles: ['Collectibles', Gem] };
const PATTERNS = ['none', 'dots', 'grid', 'waves', 'noodles', 'naruto', 'bowls', 'stars'];
const BLANK = { kind: 'backgrounds', name: '', about: '', price: 1000, color1: '#5865f2', color2: '#23244a', pattern: 'dots', until: null };
const STATES = { all: 'All', permanent: 'Permanent', limited: 'Limited time', scheduled: 'Scheduled', removed: 'Removed' };
const SIZE = 10;
const GEAR = ['weapons', 'kitchen'];
const NEW = { kitchen: 'New kitchen tool', delivery: 'New delivery item', weapons: 'New weapon' };

// One button for the three kinds of gear. Closes on Escape or when focus leaves it.
function AddMenu({ onPick }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="additem"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setShown(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setShown(false); }}>
      <button type="button" className="button" aria-expanded={shown} onClick={(e) => { e.currentTarget.focus(); setShown(!shown); }}><Plus size={18} aria-hidden="true" /> Add item <ChevronDown size={16} aria-hidden="true" /></button>
      {shown && (
        <div>
          {[['kitchen', 'Kitchen tool', CookingPot], ['delivery', 'Delivery item', Bike], ['weapons', 'Weapon', Crosshair]].map(([kind, text, Icon]) => (
            <button key={kind} type="button" onClick={(e) => { e.currentTarget.blur(); setShown(false); onPick(kind); }}><Icon size={18} aria-hidden="true" />{text}</button>
          ))}
        </div>
      )}
    </div>
  );
}
const EFFECTS = { pot: '+15% cooking pay', stove: '13% shorter cooldown', chopsticks: 'Better chance of rare dishes', wok: '+20% cooking XP', knife: '+10% cooking pay', charm: '+4% chance of double cooking pay' };
const RIDES = { bag: '+10% delivery pay', ride: '8% shorter delivery wait', tip: '+5% chance of double delivery pay' };
const ALL_EFFECTS = { ...EFFECTS, ...RIDES };
// delivery items are stored as kitchen tools; only this page tells them apart
const groupOf = (i) => (i.kind === 'kitchen' && (i.delivery || i.key === 'bag' || i.stats?.[0] in RIDES) ? 'delivery' : i.kind);

// One card per level, sent as one tall picture
function LevelCards({ count, onChange }) {
  const cards = useRef([]);
  const state = useRef({});
  state.current = { count, onChange };
  const join = useCallback(() => {
    const { count: total, onChange: send } = state.current;
    const picked = cards.current.slice(0, total);
    if (picked.filter(Boolean).length < total) return send('');
    Promise.all(picked.map((src) => new Promise((done) => { const img = new window.Image(); img.onload = () => done(img); img.src = src; }))).then((images) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 800, height: 340 * total });
      images.forEach((img, i) => canvas.getContext('2d').drawImage(img, 0, i * 340, 800, 340));
      // the bot refuses more than 400,000 characters, so detailed art is compressed harder
      let quality = 0.8;
      let data = canvas.toDataURL('image/jpeg', quality);
      while (data.length > 400_000 && quality > 0.3) data = canvas.toDataURL('image/jpeg', (quality -= 0.1));
      send(data);
    });
  }, []);
  const pickers = useRef([0, 1, 2, 3, 4].map((i) => (data) => { cards.current[i] = data; join(); }));
  useEffect(() => { join(); }, [count, join]);
  return pickers.current.slice(0, count).map((send, i) => <div key={i}><span>Level {i + 1} card</span><PictureField width={800} height={340} onChange={send} /></div>);
}
const TONES = { permanent: 'good', limited: 'warn', scheduled: 'plain', removed: 'plain' };
const SORTS = { cheap: 'Lowest price', dear: 'Highest price', name: 'Name' };
const LOOKS = ['backgrounds', 'boards', 'frames', 'collectibles']; // what members can be shown a picture of
const ORDER = { name: (a, b) => a.name.localeCompare(b.name), cheap: (a, b) => a.price - b.price || a.name.localeCompare(b.name), dear: (a, b) => b.price - a.price };

const stateOf = (i, now) => (i.until != null && i.until <= now ? 'removed' : i.starts > now ? 'scheduled' : i.until != null ? 'limited' : 'permanent');
const when = (epoch) => new Date(epoch * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const SALE = [['permanent', 'Permanent', Forever], ['limited', 'Limited time', Hourglass], ['removed', 'Removed', EyeOff]];
const LENGTHS = [['1 day', 1], ['3 days', 3], ['1 week', 7], ['30 days', 30]];
const left = (seconds) => (seconds >= 86400 ? `${Math.ceil(seconds / 86400)}d` : seconds >= 3600 ? `${Math.ceil(seconds / 3600)}h` : `${Math.ceil(seconds / 60)}m`);
// datetime-local wants the viewer's own clock, not UTC
const local = (epoch) => { const d = new Date(epoch * 1000); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const colors = (c) => c && { background: `linear-gradient(135deg, ${c[0]}, ${c[1]})` };

function Thumb({ item, look, card }) {
  const Icon = KINDS[groupOf(item)][1];
  const own = item.color1 && item.kind === 'backgrounds' ? [item.color1, item.color2] : look?.colors?.map((c) => `rgb(${c})`);
  if (item.thumb) return <span className="thumb" aria-hidden="true"><img src={item.thumb} alt="" /></span>;
  if (card) return <span className="thumb art" aria-hidden="true"><img src={card} alt="" loading="lazy" /></span>;
  return (
    <span className="thumb" style={colors(own)} aria-hidden="true">
      {look?.image ? <img src={look.image} alt="" loading="lazy" /> : !own && <Icon size={28} />}
    </span>
  );
}

function Dialog({ open, onClose, look, card }) {
  const ref = useRef(null);
  const { item, editing } = open;
  const now = Date.now() / 1000;
  const [form, setForm] = useState(() => ({
    shots: item.stats?.[0] ?? 3, accuracy: item.stats?.[1] ?? 60, spread: item.stats?.[2] ?? 0, level: item.stats?.[4] ?? 0,
    ...item,
    ...(item.kind === 'kitchen' && item.stats && { effect: item.stats[0], level: item.stats[3] }),
    levels: item.uses?.length ?? (item.id ? 1 : 3),
    prices: [...(item.prices ?? [])],
    uses: [...(item.uses ?? [])],
    art: '',
    pattern: item.pattern === 'image' ? 'none' : item.pattern,
    look: item.picture || GEAR.includes(item.kind) ? 'image' : item.kind === 'backgrounds' ? 'colors' : 'none',
    sale: item.until != null && item.until <= now ? 'removed' : item.until != null ? 'limited' : 'permanent',
    release: item.starts > now ? 'later' : 'now',
    begin: local(item.starts > now ? item.starts : now + 86400),
    end: local(item.until > now ? item.until : Math.max(item.starts || 0, now) + 7 * 86400),
  }));
  const [sure, setSure] = useState(false);
  const [upload, setUpload] = useState(''); // a newly cropped picture
  const [cleared, setCleared] = useState(0); // a new number empties the picture field
  // stable, because the cropper sends the picture again whenever this changes
  const pickCollectible = useCallback((data) => { setUpload(data); setForm((old) => (old.look === 'image' ? old : { ...old, look: 'image' })); }, []);
  const set = (key) => (e) => { const value = e.target.value; setForm((old) => ({ ...old, [key]: value })); };
  const put = (next) => setForm((old) => ({ ...old, ...next }));
  useEffect(() => { ref.current.showModal(); }, []);
  const painted = form.kind === 'backgrounds';
  const rides = groupOf(item) === 'delivery';
  const effects = rides ? RIDES : EFFECTS;
  const effect = form.effect ?? Object.keys(effects)[0];
  const resized = !!item.id && GEAR.includes(form.kind) && Number(form.levels) !== (item.uses?.length ?? 1);
  const unit = form.kind === 'weapons' ? 'hunts' : rides ? 'deliveries' : 'dishes';
  // new gear, or gear the bot has sent level details for
  const levelled = GEAR.includes(form.kind) && (!item.key || !!item.uses);
  const row = (key, i, value) => { const next = [...form[key]]; next[i] = value; put({ [key]: next }); };
  const usual = (i) => (form.uses[i] ?? (form.kind === 'weapons' ? 10 : rides ? 30 : 150));
  const levelFields = levelled && (
    <>
      <label>Number of levels<select name="levels" value={form.levels} onChange={(e) => { setUpload(''); put({ levels: Number(e.target.value) }); }}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      <input type="hidden" name="prices" value={form.prices.slice(0, form.levels - 1).join(',')} />
      <input type="hidden" name="uses" value={Array.from({ length: form.levels }, (_, i) => usual(i)).join(',')} />
      {Array.from({ length: form.levels }, (_, i) => (
        <div className="pair" key={i}>
          {i > 0 && <label>Level {i + 1} price<input type="number" min="1" max="10000000" required value={form.prices[i - 1] ?? ''} onChange={(e) => row('prices', i - 1, e.target.value)} /></label>}
          <label>Level {i + 1} uses ({unit})<input type="number" min="1" max="1000" required value={usual(i)} onChange={(e) => row('uses', i, e.target.value)} /></label>
        </div>
      ))}
    </>
  );
  const pictured = form.look === 'image';
  const missing = editing && (painted || GEAR.includes(form.kind)) && pictured && !upload && (!item.picture || resized);
  const epoch = (value) => (value ? Math.floor(new Date(value).getTime() / 1000) : '');
  const later = form.sale !== 'removed' && form.release === 'later';
  const starts = later ? epoch(form.begin) : '';
  const until = form.sale === 'limited' ? epoch(form.end) : '';
  const summary = form.sale === 'removed' ? 'Nobody new can buy it. Owners keep it.'
    : `On sale ${later && starts ? `from ${when(starts)}` : 'now'}${until ? ` until ${when(until)}` : ', with no end date'}.`;

  // Flipsy's own drawing while the design is unchanged, otherwise one made here
  const same = !editing || (!!item.id && !upload && form.look === (item.picture ? 'image' : 'colors')
    && (pictured || (form.color1 === item.color1 && form.color2 === item.color2 && form.pattern === item.pattern)));
  const art = form.kind === 'collectibles' ? (upload || (pictured ? item.thumb : ''))
    : painted ? card : look?.image ?? (look?.colors ? undefined : card);
  const design = painted && editing && !(same && card) && !(pictured && !upload)
    ? { color1: form.color1, color2: form.color2, pattern: form.pattern, upload: pictured ? upload : '' } : null;
  const goesLive = later ? starts : item.id ? item.starts : now;
  const tags = {
    fresh: form.sale !== 'removed' && !!goesLive && (later || now - goesLive < 7 * 86400),
    left: until && until > (starts || now) ? left(until - (starts || now)) : null,
  };
  const note = form.sale === 'removed' ? 'Hidden from the shop. Only members who own it still see it.'
    : later && starts ? `Appears on ${when(starts)}.` : '';
  const preview = LOOKS.includes(form.kind) && (
    <ShopPreview kind={form.kind} name={form.name} about={form.about} price={Number(form.price || 0)}
      art={missing ? '' : art} design={design} tags={tags} note={note} />
  );

  return (
    <>
    <dialog ref={ref} className="shopdialog" onClose={onClose} aria-labelledby="shopdialog-title">
      <form action={shopDo} onSubmit={() => ref.current.close()}>
        <header>
                    <div>
            <h2 id="shopdialog-title">{editing ? (item.id ? `Edit ${item.name}` : NEW[groupOf(item)] ?? 'New item') : item.name}</h2>
            {!editing && <p>{coins(item.price)} · {item.about}</p>}
          </div>
          <button type="button" className="iconbutton" aria-label="Close" onClick={() => ref.current.close()}><X size={20} /></button>
        </header>
        <input type="hidden" name="type" value={editing ? 'item_save' : 'item_sale'} />
        <input type="hidden" name="id" value={item.id ?? ''} />
        <input type="hidden" name="key" value={item.key ?? ''} />
        <input type="hidden" name="kind" value={form.kind} />
        <input type="hidden" name="until" value={until} />
        <input type="hidden" name="starts" value={starts} />
        <input type="hidden" name="release" value={form.release} />
        <input type="hidden" name="look" value={form.look} />
        <input type="hidden" name="image" value={pictured ? upload : ''} />
        <input type="hidden" name="art" value={form.art === 'original' ? 'original' : ''} />
        <div className="dialogbody">
        {preview && <div className="dialogpreview">{preview}</div>}
        {!editing && GEAR.includes(form.kind) && (
          <div className="dialogpreview gearcard">
            <Thumb item={item} />
            <b>{form.name}</b>
            <small>{form.about}</small>
            <span className="button" aria-hidden="true">Buy for {coins(Number(form.price || 0))}</span>
            {levelled && item.key && (
              <>
                {form.art !== 'original' && <LevelCards count={Number(form.levels)} onChange={setUpload} />}
                <small>{form.art === 'original' ? 'Saving brings back the original drawing.' : `To replace the art, add all ${form.levels} cards.`}</small>
                {item.art && <label><input type="checkbox" name="art-choice" checked={form.art === 'original'} onChange={(e) => { setUpload(''); put({ art: e.target.checked ? 'original' : '' }); }} /> Use the original drawing</label>}
              </>
            )}
          </div>
        )}
        {editing && GEAR.includes(form.kind) && (
          <div className="dialogpreview">
            {item.thumb && !upload && <img src={item.thumb} alt="Current level cards" style={{ width: '100%' }} />}
            <LevelCards count={Number(form.levels)} onChange={setUpload} />
          </div>
        )}
        <div className="dialogfields">
        {!editing && (
          <>
            {form.kind !== 'weapons' && <label>Name<input name="name" value={form.name} onChange={set('name')} minLength={2} maxLength={40} required /></label>}
            {form.kind !== 'kitchen' && <label>Description<input name="about" value={form.about} onChange={set('about')} maxLength={100} required /></label>}
            <label>{form.kind === 'kitchen' ? 'Level 1 price' : 'Price'}<input name="price" type="number" min="1" max="10000000" value={form.price} onChange={set('price')} required /></label>
            {levelFields}
          </>
        )}
        {editing && (
          <>
            {!item.id && !GEAR.includes(item.kind) && <label>Type<select value={form.kind} onChange={(e) => { setUpload(''); put({ kind: e.target.value, look: { backgrounds: 'colors', weapons: 'image', kitchen: 'image' }[e.target.value] ?? 'none' }); }}><option value="backgrounds">Rank card background</option><option value="collectibles">Collectible</option></select></label>}
            <label>Name<input name="name" value={form.name} onChange={set('name')} readOnly={form.kind === 'weapons' && !!item.id} minLength={2} maxLength={40} required /></label>
            {form.kind !== 'kitchen' && <label>Description<input name="about" value={form.about} onChange={set('about')} maxLength={100} required /></label>}
            <label>{GEAR.includes(form.kind) ? 'Level 1 price in noodles' : 'Price in noodles'}<input name="price" type="number" min="1" max="10000000" value={form.price} onChange={set('price')} required /></label>
            {form.kind === 'weapons' && (
              <>
                <div className="pair">
                  {[['shots', 'Shots', 1, 6], ['accuracy', 'Hit chance %', 10, 95], ['level', 'Player level needed', 0, 100]].map(([key, text, min, max]) => (
                    <label key={key}>{text}<input type="number" name={key} min={min} max={max} value={form[key]} onChange={set(key)} required /></label>
                  ))}
                  <label>Reach<select name="spread" value={form.spread} onChange={set('spread')}><option value={0}>Aimed square only</option><option value={1}>Neighbouring squares too</option></select></label>
                </div>
              </>
            )}
            {form.kind === 'kitchen' && (
              <>
                <input type="hidden" name="about" value={ALL_EFFECTS[effect]} />
                <label>Effect per level<select name="effect" value={effect} onChange={set('effect')}>{Object.entries(effects).map(([k, text]) => <option key={k} value={k}>{text}</option>)}</select></label>
                <div className="pair">
                  {[['level', 'Player level needed', 0, 100]].map(([key, text, min, max]) => (
                    <label key={key}>{text}<input type="number" name={key} min={min} max={max} value={form[key] ?? ''} onChange={set(key)} required /></label>
                  ))}
                </div>
              </>
            )}
            {levelFields}
            {painted && (
              <fieldset className="choice two">
                <legend>Background</legend>
                {[['colors', 'Colors and pattern'], ['image', 'Picture']].map(([value, name]) => (
                  <label key={value}><input type="radio" checked={form.look === value} onChange={() => { setUpload(''); put({ look: value }); }} />{name}</label>
                ))}
              </fieldset>
            )}
            {painted && !pictured && (
              <div className="pair">
                <label>First color<input type="color" name="color1" value={form.color1} onChange={set('color1')} /></label>
                <label>Second color<input type="color" name="color2" value={form.color2} onChange={set('color2')} /></label>
                <label>Pattern<select name="pattern" value={form.pattern} onChange={set('pattern')}>{PATTERNS.map((p) => <option key={p}>{p}</option>)}</select></label>
              </div>
            )}
            {painted && pictured && (
              <>
                {item.picture && !upload && <p>Choose a new picture only if you want to replace the current one.</p>}
                <PictureField width={1200} height={352} onChange={setUpload} />
              </>
            )}
            {form.kind === 'collectibles' && (
              <div className="collectpicture">
                <span>Picture <small>optional</small></span>
                <PictureField key={cleared} width={512} height={512} onChange={pickCollectible} />
                {pictured && <button type="button" className="button ghost" onClick={() => { setUpload(''); setCleared(cleared + 1); put({ look: 'none' }); }}>Remove picture</button>}
              </div>
            )}
          </>
        )}
        <fieldset className="choice">
          <legend>Availability<InfoTip text="Removing an item or ending its sale never takes it from members who own it." /></legend>
          {SALE.map(([value, name, Icon]) => (
            <label key={value}><input type="radio" name="sale" value={value} checked={form.sale === value} onChange={set('sale')} /><Icon size={20} aria-hidden="true" />{name}</label>
          ))}
        </fieldset>
        {form.sale !== 'removed' && (
          <fieldset className="choice two">
            <legend>Release</legend>
            {[['now', item.starts <= now ? 'Already out' : 'Right away'], ['later', 'Schedule']].map(([value, name]) => (
              <label key={value}><input type="radio" checked={form.release === value} onChange={() => put({ release: value })} />{name}</label>
            ))}
          </fieldset>
        )}
        {later && <label>Release on (your time)<input type="datetime-local" value={form.begin} min={local(now)} onChange={set('begin')} required /></label>}
        {form.sale === 'limited' && (
          <div className="ends">
            <label>Ends on (your time)<input type="datetime-local" value={form.end} min={later ? form.begin : local(now)} onChange={set('end')} required /></label>
            <div role="group" aria-label="Quick lengths">
              {LENGTHS.map(([name, days]) => <button key={days} type="button" onClick={() => put({ end: local((starts || now) + days * 86400) })}>{name}</button>)}
            </div>
          </div>
        )}
        <p className="summary" role="status">{summary}</p>
        </div>
        </div>
        <div className="savebar">
          {editing && item.id && <button type="button" className="button ghost danger remove" aria-haspopup="dialog" onClick={() => setSure(true)}>Delete item</button>}
          {missing && <small>{GEAR.includes(form.kind) ? 'Add a card for every level to save.' : 'Choose a picture to save.'}</small>}
          <button className="button" disabled={missing}>{editing && !item.id ? 'Add to shop' : 'Save'}</button>
          <button type="button" className="button ghost" onClick={() => ref.current.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
    {/* beside the item dialog, not inside it, so closing one doesn't close the other */}
    {sure && (
      <ReasonDialog title={`Delete ${item.name}?`} text="It leaves the shop and this list for good. Members who bought it keep it."
        confirmLabel="Delete for good" danger fields={{ type: 'item_delete', id: item.id, kind: item.kind }} onClose={() => setSure(false)}
        action={(data) => { ref.current.close(); return shopDo(data); }} />
    )}
    </>
  );
}

export default function ShopEditor({ items: everything, looks, art, section }) {
  const kinds = Object.entries(KINDS).filter(([k]) => (GEAR.includes(k) || k === 'delivery') === (section === 'gear'));
  const items = everything.filter((i) => kinds.some(([k]) => k === groupOf(i)));
  const [tab, setTab] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('cheap');
  const [find, setFind] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  // the clock starts after loading, so server and browser render the same first page
  const [now, setNow] = useState(0);
  useEffect(() => { const tick = () => setNow(Date.now() / 1000); tick(); const timer = setInterval(tick, 30000); return () => clearInterval(timer); }, []);

  const q = find.trim().toLowerCase();
  const found = items.filter((i) => (tab === 'all' || groupOf(i) === tab) && `${i.name} ${i.key}`.toLowerCase().includes(q));
  const shown = found.filter((i) => status === 'all' || stateOf(i, now) === status).sort(ORDER[sort]);
  const pages = Math.max(1, Math.ceil(shown.length / SIZE));
  const current = Math.min(page, pages - 1);
  const filtered = q || tab !== 'all' || status !== 'all';
  const change = (setter) => (e) => { setter(e.target.value); setPage(0); };
  const clear = () => { setTab('all'); setStatus('all'); setFind(''); setPage(0); };
  const count = (state) => items.filter((i) => stateOf(i, now) === state).length;

  return (
    <>
      <dl className="summary">
        <div><dt>Items</dt><dd>{items.length}</dd></div>
        <div><dt>Limited time</dt><dd>{count('limited')}</dd></div>
        <div><dt>Scheduled</dt><dd>{count('scheduled')}</dd></div>
      </dl>
      {!items.length ? <div className="blank"><p>Waiting for Flipsy to send the shop. Make sure the bot is running, then refresh.</p></div> : (
        <>
          <div className="toolbar">
            <input type="search" className="search" placeholder="Search items by name…" aria-label="Search items" value={find} onChange={change(setFind)} />
            <select aria-label="Category" value={tab} onChange={change(setTab)}>
              <option value="all">Category: all</option>
              {kinds.map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}
            </select>
            <select aria-label="Status" value={status} onChange={change(setStatus)}>
              <option value="all">Status: all</option>
              {Object.entries(STATES).filter(([k]) => k !== 'all').map(([k, name]) => <option key={k} value={k}>{name}</option>)}
            </select>
            <select aria-label="Sort by" value={sort} onChange={change(setSort)}>{Object.entries(SORTS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select>
            {filtered && <button type="button" className="button ghost" onClick={clear}>Clear filters</button>}
            {section === 'gear'
              ? <AddMenu onPick={(kind) => setOpen({ item: { ...BLANK, kind: kind === 'delivery' ? 'kitchen' : kind, delivery: kind === 'delivery' }, editing: true })} />
              : <button type="button" className="button" aria-haspopup="dialog" onClick={() => setOpen({ item: BLANK, editing: true })}><Plus size={18} aria-hidden="true" /> New item</button>}
          </div>
          <div className="card table shoptable">
            <table>
              <thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {shown.slice(current * SIZE, (current + 1) * SIZE).map((i) => {
                  const state = stateOf(i, now);
                  return (
                    <tr key={`${i.kind}:${i.key}`} data-state={state}>
                      <td data-label="Item">
                        <div className="who">
                          <Thumb item={i} look={looks[i.kind]?.find((l) => l.key === i.key)} card={i.kind === 'backgrounds' ? art[i.key] : undefined} />
                          <div><span className="primary">{i.name}</span><span className="secondary">{i.starter ? 'Everyone has it' : i.id ? 'Added by staff' : 'Built in'}</span></div>
                        </div>
                      </td>
                      <td data-label="Category"><span className="primary">{KINDS[groupOf(i)][0]}</span></td>
                      <td data-label="Price"><span className="primary">{i.price ? coins(i.price) : 'Free'}</span></td>
                      <td data-label="Status"><span className={`badge ${TONES[state]}`}>{state === 'limited' && now ? `Ends in ${left(i.until - now)}` : state === 'scheduled' ? `Out ${when(i.starts)}` : STATES[state]}</span></td>
                      <td>
                        <div className="rowactions">
                          {!i.starter && <button type="button" className="button ghost edit" aria-haspopup="dialog" aria-label={`Open ${i.name}`} onClick={() => setOpen({ item: i, editing: !!i.id })}>Open</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!shown.length && <tr><td colSpan={5}>No items match.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <span>Page {current + 1} of {pages}, {shown.length} {shown.length === 1 ? 'item' : 'items'}</span>
            <button type="button" className="button ghost" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
            <button type="button" className="button ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </>
      )}
      {open && <Dialog open={open} onClose={() => setOpen(null)} look={looks[open.item.kind]?.find((l) => l.key === open.item.key)} card={open.item.kind === 'backgrounds' ? art[open.item.key] : undefined} />}
    </>
  );
}
