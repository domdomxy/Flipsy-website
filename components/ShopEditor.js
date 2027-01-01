'use client';
import { useEffect, useRef, useState } from 'react';
import { CookingPot, Crosshair, EyeOff, Frame, Gem, Hourglass, Image, Infinity as Forever, PackageSearch, Plus, Search, Trophy, X } from 'lucide-react';
import { shopDo } from '../lib/actions';
import InfoTip from './InfoTip';

const KINDS = { weapons: ['Hunting', Crosshair], kitchen: ['Cooking and delivery', CookingPot], backgrounds: ['Rank cards', Image], boards: ['Leaderboards', Trophy], frames: ['Decorations', Frame], collectibles: ['Collectibles', Gem] };
const PATTERNS = ['none', 'dots', 'grid', 'waves', 'noodles', 'naruto', 'bowls', 'stars'];
const BLANK = { kind: 'backgrounds', name: '', about: '', price: 1000, color1: '#5865f2', color2: '#23244a', pattern: 'dots', until: null };
const STATES = { all: 'All', permanent: 'Permanent', limited: 'Limited time', scheduled: 'Scheduled', removed: 'Removed' };
const GEAR = ['weapons', 'kitchen']; // no artwork: listed as rows
const SORTS = { shop: 'Shop order', name: 'Name', cheap: 'Lowest price', dear: 'Highest price' };
const ORDER = { name: (a, b) => a.name.localeCompare(b.name), cheap: (a, b) => a.price - b.price, dear: (a, b) => b.price - a.price };

const stateOf = (i, now) => (i.until != null && i.until <= now ? 'removed' : i.starts > now ? 'scheduled' : i.until != null ? 'limited' : 'permanent');
const when = (epoch) => new Date(epoch * 1000).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const SALE = [['permanent', 'Permanent', Forever], ['limited', 'Limited time', Hourglass], ['removed', 'Removed', EyeOff]];
const LENGTHS = [['1 day', 1], ['3 days', 3], ['1 week', 7], ['30 days', 30]];
const left = (seconds) => (seconds >= 86400 ? `${Math.ceil(seconds / 86400)}d` : seconds >= 3600 ? `${Math.ceil(seconds / 3600)}h` : `${Math.ceil(seconds / 60)}m`);
// datetime-local wants the viewer's own clock, not UTC
const local = (epoch) => { const d = new Date(epoch * 1000); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const colors = (c) => c && { background: `linear-gradient(135deg, ${c[0]}, ${c[1]})` };

function Thumb({ item, look, card }) {
  const Icon = KINDS[item.kind][1];
  const own = item.color1 && item.kind === 'backgrounds' ? [item.color1, item.color2] : look?.colors?.map((c) => `rgb(${c})`);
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
    ...item,
    sale: item.until != null && item.until <= now ? 'removed' : item.until != null ? 'limited' : 'permanent',
    release: item.starts > now ? 'later' : 'now',
    begin: local(item.starts > now ? item.starts : now + 86400),
    end: local(item.until > now ? item.until : Math.max(item.starts || 0, now) + 7 * 86400),
  }));
  const [sure, setSure] = useState(false);
  const set = (key) => (e) => { const value = e.target.value; setForm((old) => ({ ...old, [key]: value })); };
  const put = (next) => setForm((old) => ({ ...old, ...next }));
  useEffect(() => { ref.current.showModal(); }, []);
  const painted = form.kind === 'backgrounds';
  const epoch = (value) => (value ? Math.floor(new Date(value).getTime() / 1000) : '');
  const later = form.sale !== 'removed' && form.release === 'later';
  const starts = later ? epoch(form.begin) : '';
  const until = form.sale === 'limited' ? epoch(form.end) : '';
  const summary = form.sale === 'removed' ? 'Nobody new can buy it. Owners keep it.'
    : `On sale ${later && starts ? `from ${when(starts)}` : 'now'}${until ? ` until ${when(until)}` : ', with no end date'}.`;

  return (
    <dialog ref={ref} className="shopdialog" onClose={onClose} aria-labelledby="shopdialog-title">
      <form action={shopDo} onSubmit={() => ref.current.close()}>
        <header>
          {!editing && <Thumb item={item} look={look} card={card} />}
          <div>
            <h2 id="shopdialog-title">{editing ? (item.id ? `Edit ${item.name}` : 'New item') : item.name}</h2>
            {!editing && <p>{item.price.toLocaleString('en')} noodles · {item.about}</p>}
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
        {editing && (
          <>
            {!item.id && <label>Type<select value={form.kind} onChange={set('kind')}><option value="backgrounds">Rank card background</option><option value="collectibles">Collectible</option></select></label>}
            <label>Name<input name="name" value={form.name} onChange={set('name')} minLength={2} maxLength={40} required /></label>
            <label>Description<input name="about" value={form.about} onChange={set('about')} maxLength={100} required /></label>
            <label>Price in noodles<input name="price" type="number" min="1" max="10000000" value={form.price} onChange={set('price')} required /></label>
            {painted && (
              <div className="pair">
                <label>First color<input type="color" name="color1" value={form.color1} onChange={set('color1')} /></label>
                <label>Second color<input type="color" name="color2" value={form.color2} onChange={set('color2')} /></label>
                <label>Pattern<select name="pattern" value={form.pattern} onChange={set('pattern')}>{PATTERNS.map((p) => <option key={p}>{p}</option>)}</select></label>
              </div>
            )}
            <div className="swatch" style={painted ? colors([form.color1, form.color2]) : undefined}>
              <b>{form.name || 'Item name'}</b><span>{form.about || 'Description'}</span><small>{Number(form.price || 0).toLocaleString('en')} noodles</small>
            </div>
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
        <div className="savebar">
          <button className="button">{editing && !item.id ? 'Add to shop' : 'Save'}</button>
          <button type="button" className="button ghost" onClick={() => ref.current.close()}>Cancel</button>
        </div>
      </form>
      {editing && item.id && (
        <form action={shopDo} onSubmit={() => ref.current.close()} className="deleteitem">
          <input type="hidden" name="type" value="item_delete" />
          <input type="hidden" name="id" value={item.id} />
          {sure ? <><p>It leaves the shop and this list for good. Members who bought it keep it.</p><button className="button ghost danger">Delete for good</button></>
            : <button type="button" className="button ghost danger" onClick={() => setSure(true)}>Delete item</button>}
        </form>
      )}
    </dialog>
  );
}

export default function ShopEditor({ items, looks, art }) {
  const [tab, setTab] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('shop');
  const [find, setFind] = useState('');
  const [open, setOpen] = useState(null);
  // the clock starts after loading, so server and browser render the same first page
  const [now, setNow] = useState(0);
  useEffect(() => { const tick = () => setNow(Date.now() / 1000); tick(); const timer = setInterval(tick, 30000); return () => clearInterval(timer); }, []);

  const found = items.filter((i) => (tab === 'all' || i.kind === tab) && i.name.toLowerCase().includes(find.trim().toLowerCase()));
  const shown = found.filter((i) => status === 'all' || stateOf(i, now) === status);
  if (ORDER[sort]) shown.sort(ORDER[sort]);
  const groups = Object.keys(KINDS).map((kind) => [kind, shown.filter((i) => i.kind === kind)]).filter(([, list]) => list.length);
  const clear = () => { setTab('all'); setStatus('all'); setFind(''); };

  const entry = (i) => {
    const state = stateOf(i, now);
    const body = (
      <>
        {!GEAR.includes(i.kind) && <Thumb item={i} look={looks[i.kind]?.find((l) => l.key === i.key)} card={i.kind === 'backgrounds' ? art[i.key] : undefined} />}
        <span className="what">
          <b>{i.name}</b>
          <small>{i.price ? `${i.kind === 'kitchen' ? 'From ' : ''}${i.price.toLocaleString('en')} noodles` : 'Free'}{i.id ? ' · Added by staff' : ''}{i.starter ? ' · Everyone has it' : ''}</small>
        </span>
        {state !== 'permanent' && <span className="badge">{state === 'limited' && now ? `Ends in ${left(i.until - now)}` : state === 'scheduled' ? `Out ${when(i.starts)}` : STATES[state]}</span>}
      </>
    );
    return (
      <li key={i.key} data-state={state}>
        {i.starter ? <div className="item">{body}</div> : <button type="button" className="item" aria-haspopup="dialog" onClick={() => setOpen({ item: i, editing: !!i.id })}>{body}</button>}
      </li>
    );
  };

  return (
    <div className="shopadmin">
      <div className="shopbar">
        <label className="find"><Search size={18} aria-hidden="true" /><input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search items" aria-label="Search items" /></label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">{Object.entries(SORTS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}</select>
        <button type="button" className="button" onClick={() => setOpen({ item: BLANK, editing: true })}><Plus size={18} aria-hidden="true" /> New item</button>
      </div>
      <div className="shoptabs" role="group" aria-label="Category">
        {[['all', 'Everything'], ...Object.entries(KINDS).map(([k, [name]]) => [k, name])].map(([key, name]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>
        ))}
      </div>
      <div className="shopstatus" role="group" aria-label="Status">
        {Object.entries(STATES).map(([key, name]) => (
          <button key={key} type="button" aria-pressed={status === key} onClick={() => setStatus(key)}>{name} <span>{found.filter((i) => key === 'all' || stateOf(i, now) === key).length}</span></button>
        ))}
      </div>
      {!items.length && <p>Waiting for Flipsy to send the shop. Make sure the bot is running, then refresh.</p>}
      {items.length > 0 && !shown.length && (() => {
        const where = tab === 'all' ? 'the shop' : KINDS[tab][0];
        const [Icon, title, text] = find.trim() ? [Search, `Nothing called “${find.trim()}”`, 'Check the spelling, or search the whole shop.']
          : status === 'limited' ? [Hourglass, `No limited-time items in ${where}`, 'Open any item and choose Limited time to give it an end date.']
            : status === 'scheduled' ? [Hourglass, `Nothing scheduled in ${where}`, 'Open any item and schedule its release.']
              : status === 'removed' ? [EyeOff, `Nothing removed from ${where}`, 'Removed items are listed here, ready to bring back.']
                : [PackageSearch, `No items in ${where} yet`, 'Items you add appear here.'];
        return (
          <div className="emptyshop" role="status">
            <span><Icon size={28} aria-hidden="true" /></span>
            <h2>{title}</h2>
            <p>{text}</p>
            <div>
              {status !== 'all' && found.length > 0 && <button type="button" className="button" onClick={() => setStatus('all')}>Show all {found.length} items</button>}
              <button type="button" className="button ghost" onClick={clear}>Clear filters</button>
            </div>
          </div>
        );
      })()}
      {groups.map(([kind, list]) => {
        const Icon = KINDS[kind][1];
        return (
          <section key={kind}>
            <h2><Icon size={18} aria-hidden="true" />{KINDS[kind][0]} <span>{list.length}</span></h2>
            <ul className={GEAR.includes(kind) ? 'rows' : 'tiles'}>{list.map(entry)}</ul>
          </section>
        );
      })}
      {open && <Dialog open={open} onClose={() => setOpen(null)} look={looks[open.item.kind]?.find((l) => l.key === open.item.key)} card={open.item.kind === 'backgrounds' ? art[open.item.key] : undefined} />}
    </div>
  );
}
