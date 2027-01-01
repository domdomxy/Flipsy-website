'use client';
import { useEffect, useRef, useState } from 'react';
import { CookingPot, Crosshair, Frame, Gem, Image, Plus, Search, Trophy, X } from 'lucide-react';
import { shopDo } from '../lib/actions';
import InfoTip from './InfoTip';

const KINDS = { weapons: ['Hunting', Crosshair], kitchen: ['Cooking and delivery', CookingPot], backgrounds: ['Rank cards', Image], boards: ['Leaderboards', Trophy], frames: ['Decorations', Frame], collectibles: ['Collectibles', Gem] };
const PATTERNS = ['none', 'dots', 'grid', 'waves', 'noodles', 'naruto', 'bowls', 'stars'];
const BLANK = { kind: 'backgrounds', name: '', about: '', price: 1000, color1: '#5865f2', color2: '#23244a', pattern: 'dots', until: null };
const STATES = { all: 'All', permanent: 'Permanent', limited: 'Limited time', removed: 'Removed' };
const GEAR = ['weapons', 'kitchen']; // no artwork: listed as rows
const SORTS = { shop: 'Shop order', name: 'Name', cheap: 'Lowest price', dear: 'Highest price' };
const ORDER = { name: (a, b) => a.name.localeCompare(b.name), cheap: (a, b) => a.price - b.price, dear: (a, b) => b.price - a.price };

const stateOf = (i, now) => (i.until == null ? 'permanent' : i.until > now ? 'limited' : 'removed');
const left = (seconds) => (seconds >= 86400 ? `${Math.ceil(seconds / 86400)}d` : seconds >= 3600 ? `${Math.ceil(seconds / 3600)}h` : `${Math.ceil(seconds / 60)}m`);
// datetime-local wants the viewer's own clock, not UTC
const local = (epoch) => { const d = new Date(epoch * 1000); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const colors = (c) => c && { background: `linear-gradient(135deg, ${c[0]}, ${c[1]})` };

function Thumb({ item, look }) {
  const Icon = KINDS[item.kind][1];
  const own = item.color1 && item.kind === 'backgrounds' ? [item.color1, item.color2] : look?.colors?.map((c) => `rgb(${c})`);
  return (
    <span className="thumb" style={colors(own)} aria-hidden="true">
      {look?.image ? <img src={look.image} alt="" loading="lazy" /> : !own && <Icon size={28} />}
    </span>
  );
}

function Dialog({ open, onClose }) {
  const ref = useRef(null);
  const { item, editing } = open;
  const now = Date.now() / 1000;
  const [form, setForm] = useState(() => ({ ...item, sale: stateOf(item, now), end: local(item.until > now ? item.until : now + 7 * 86400) }));
  const [sure, setSure] = useState(false);
  const set = (key) => (e) => { const value = e.target.value; setForm((old) => ({ ...old, [key]: value })); };
  useEffect(() => { ref.current.showModal(); }, []);
  const card = form.kind === 'backgrounds';
  const until = form.sale === 'limited' && form.end ? Math.floor(new Date(form.end).getTime() / 1000) : '';

  return (
    <dialog ref={ref} className="shopdialog" onClose={onClose} aria-labelledby="shopdialog-title">
      <form action={shopDo} onSubmit={() => ref.current.close()}>
        <header>
          <h2 id="shopdialog-title">{editing ? (item.id ? `Edit ${item.name}` : 'New item') : item.name}</h2>
          <button type="button" className="iconbutton" aria-label="Close" onClick={() => ref.current.close()}><X size={20} /></button>
        </header>
        {!editing && <p>{item.about}</p>}
        <input type="hidden" name="type" value={editing ? 'item_save' : 'item_sale'} />
        <input type="hidden" name="id" value={item.id ?? ''} />
        <input type="hidden" name="key" value={item.key ?? ''} />
        <input type="hidden" name="kind" value={form.kind} />
        <input type="hidden" name="until" value={until} />
        {editing && (
          <>
            {!item.id && <label>Type<select value={form.kind} onChange={set('kind')}><option value="backgrounds">Rank card background</option><option value="collectibles">Collectible</option></select></label>}
            <label>Name<input name="name" value={form.name} onChange={set('name')} minLength={2} maxLength={40} required /></label>
            <label>Description<input name="about" value={form.about} onChange={set('about')} maxLength={100} required /></label>
            <label>Price in noodles<input name="price" type="number" min="1" max="10000000" value={form.price} onChange={set('price')} required /></label>
            {card && (
              <div className="pair">
                <label>First color<input type="color" name="color1" value={form.color1} onChange={set('color1')} /></label>
                <label>Second color<input type="color" name="color2" value={form.color2} onChange={set('color2')} /></label>
                <label>Pattern<select name="pattern" value={form.pattern} onChange={set('pattern')}>{PATTERNS.map((p) => <option key={p}>{p}</option>)}</select></label>
              </div>
            )}
            <div className="swatch" style={card ? colors([form.color1, form.color2]) : undefined}>
              <b>{form.name || 'Item name'}</b><span>{form.about || 'Description'}</span><small>{Number(form.price || 0).toLocaleString('en')} noodles</small>
            </div>
          </>
        )}
        <fieldset className="sale">
          <legend>Availability<InfoTip text="Removing an item or ending its sale never takes it from members who own it." /></legend>
          {[['permanent', 'Permanent', 'Always on sale'], ['limited', 'Limited time', 'Leaves the shop on a date'], ['removed', 'Removed', 'Nobody new can buy it']].map(([value, name, about]) => (
            <label key={value}><input type="radio" name="sale" value={value} checked={form.sale === value} onChange={set('sale')} /><b>{name}</b><small>{about}</small></label>
          ))}
        </fieldset>
        {form.sale === 'limited' && <label>On sale until (your time)<input type="datetime-local" value={form.end} min={local(now)} onChange={set('end')} required /></label>}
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

export default function ShopEditor({ items, looks }) {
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
        {!GEAR.includes(i.kind) && <Thumb item={i} look={looks[i.kind]?.find((l) => l.key === i.key)} />}
        <span className="what">
          <b>{i.name}</b>
          <small>{i.price ? `${i.kind === 'kitchen' ? 'From ' : ''}${i.price.toLocaleString('en')} noodles` : 'Free'}{i.id ? ' · Added by staff' : ''}{i.starter ? ' · Everyone has it' : ''}</small>
        </span>
        {state !== 'permanent' && <span className="badge">{state === 'limited' && now ? `Ends in ${left(i.until - now)}` : STATES[state]}</span>}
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
      {items.length > 0 && !shown.length && <p>No item matches. <button type="button" className="linklike" onClick={clear}>Clear filters</button></p>}
      {groups.map(([kind, list]) => {
        const Icon = KINDS[kind][1];
        return (
          <section key={kind}>
            <h2><Icon size={18} aria-hidden="true" />{KINDS[kind][0]} <span>{list.length}</span></h2>
            <ul className={GEAR.includes(kind) ? 'rows' : 'tiles'}>{list.map(entry)}</ul>
          </section>
        );
      })}
      {open && <Dialog open={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
