'use client';
import { useState } from 'react';
import { saveItem } from '../lib/actions';
import InfoTip from './InfoTip';

const PATTERNS = ['none', 'dots', 'grid', 'waves', 'noodles', 'naruto', 'bowls', 'stars'];
const BLANK = { id: '', kind: 'backgrounds', name: '', about: '', price: 1000, color1: '#5865f2', color2: '#23244a', pattern: 'dots', hidden: 0 };
const hex = (c) => `linear-gradient(135deg, ${c.color1}, ${c.color2})`;

export default function ShopEditor({ items }) {
  const [item, setItem] = useState(BLANK);
  const [find, setFind] = useState('');
  const set = (key) => (e) => { const value = e.target.type === 'checkbox' ? Number(e.target.checked) : e.target.value; setItem((old) => ({ ...old, [key]: value })); };
  const card = item.kind === 'backgrounds';
  const shown = items.filter((i) => i.name.toLowerCase().includes(find.toLowerCase()));

  return (
    <div className="shopadmin">
      <form action={saveItem} className="card editor">
        <h2>{item.id ? 'Edit item' : 'New item'}</h2>
        <input type="hidden" name="id" value={item.id} />
        <label>Type<select name="kind" value={item.kind} onChange={set('kind')} disabled={!!item.id}>
          <option value="backgrounds">Rank card background</option>
          <option value="collectibles">Collectible</option>
        </select></label>
        {item.id && <input type="hidden" name="kind" value={item.kind} />}
        <label>Name<input name="name" value={item.name} onChange={set('name')} minLength={2} maxLength={40} required placeholder={card ? 'Midnight Broth' : '🏆 Golden Chopsticks'} /></label>
        <label>Description<input name="about" value={item.about} onChange={set('about')} maxLength={100} required /></label>
        <label>Price in noodles<input name="price" type="number" min="1" max="10000000" value={item.price} onChange={set('price')} required /></label>
        {card && (
          <div className="pair">
            <label>First color<input type="color" name="color1" value={item.color1} onChange={set('color1')} /></label>
            <label>Second color<input type="color" name="color2" value={item.color2} onChange={set('color2')} /></label>
            <label>Pattern<select name="pattern" value={item.pattern} onChange={set('pattern')}>{PATTERNS.map((p) => <option key={p}>{p}</option>)}</select></label>
          </div>
        )}
        <label className="check"><input type="checkbox" name="hidden" checked={!!item.hidden} onChange={set('hidden')} /><span>Take off sale<InfoTip text="Members who own it keep it. Nobody else can buy it." /></span></label>
        <div className={card ? 'swatch' : 'swatch plain'} style={card ? { background: hex(item) } : undefined} aria-label="Preview">
          <b>{item.name || 'Item name'}</b><span>{item.about || 'Description'}</span><small>{Number(item.price || 0).toLocaleString('en')} noodles</small>
        </div>
        <div className="savebar">
          <button className="button">{item.id ? 'Save changes' : 'Add to shop'}</button>
          {item.id && <button type="button" className="button ghost" onClick={() => setItem(BLANK)}>New item</button>}
        </div>
      </form>
      <section aria-label="Items added by staff">
        <h2>Added items <span>{items.length}</span></h2>
        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search items" aria-label="Search items" />
        {!shown.length && <p>{items.length ? 'No item matches.' : 'Nothing yet. Items you add appear here and in the shop.'}</p>}
        <ul>
          {shown.map((i) => (
            <li key={i.id}>
              <i style={i.kind === 'backgrounds' ? { background: hex(i) } : undefined} aria-hidden="true" />
              <div><b>{i.name}</b><small>{i.price.toLocaleString('en')} noodles{i.hidden ? ', off sale' : ''}</small></div>
              <button type="button" className="button ghost" onClick={() => setItem({ ...i, id: String(i.id) })}>Edit<span className="sr"> {i.name}</span></button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
