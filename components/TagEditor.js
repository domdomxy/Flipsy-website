'use client';
import { useState } from 'react';
import { send } from '../lib/actions';

const BLANK = { name: '', title: '', content: '', options: {} };
const FIELDS = [
  ['url', 'Title link'], ['author', 'Author'], ['authoricon', 'Author icon URL'],
  ['thumbnail', 'Thumbnail URL'], ['image', 'Image URL'], ['footer', 'Footer'], ['footericon', 'Footer icon URL'],
];
const isLink = (key) => key === 'url' || key.endsWith('icon') || key === 'image' || key === 'thumbnail';

export default function TagEditor({ guild, tags, sent }) {
  const [selected, setSelected] = useState('');
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0);
  const tag = tags.find((t) => t.name === selected) ?? BLANK;
  const shown = tags.filter((t) => t.name.includes(search.trim().toLowerCase()));
  const pick = (name) => { setSelected(name); setVersion(version + 1); };

  return (
    <div className="tagpage">
      <section>
        <div className="listhead">
          <h2>Tags <small>{tags.length}</small></h2>
          <button type="button" className="button ghost" onClick={() => pick('')}>New tag</button>
        </div>
        <input type="search" className="search" placeholder="Search tags…" aria-label="Search tags" value={search} onChange={(e) => setSearch(e.target.value)} />
        <ul className="taglist">
          {shown.map((t) => <li key={t.name}><button type="button" aria-pressed={selected === t.name} onClick={() => pick(t.name)}>{t.name}</button></li>)}
          {!shown.length && <li>{tags.length ? 'No tags match.' : 'No tags yet.'}</li>}
        </ul>
      </section>
      <Fields key={`${version} ${sent} ${JSON.stringify(tag)}`} guild={guild} tag={tag} cancel={() => pick('')} />
    </div>
  );
}

function Fields({ guild, tag, cancel }) {
  const [value, setValue] = useState({ name: tag.name, title: tag.title, content: tag.content, color: '4f56c4', ...tag.options });
  const [embed, setEmbed] = useState(!!tag.title || Object.keys(tag.options ?? {}).length > 0);
  const field = (name, max) => ({ name, maxLength: max, value: value[name] ?? '', onChange: (e) => setValue({ ...value, [name]: e.target.value }) });
  const link = (key) => (value[key]?.startsWith('https://') ? value[key] : null);

  return (
    <form action={send} className="card editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value="tag_save" />
      <h3>{tag.name ? `Edit ${tag.name}` : 'New tag'}</h3>
      <label>Name<input {...field('name', 32)} placeholder="rules" pattern="[A-Za-z0-9_\-]+" readOnly={!!tag.name} required /></label>
      <label>Content<textarea {...field('content', 2000)} placeholder="Read the rules before posting." required /></label>
      <small>{(value.content ?? '').length} / 2000</small>
      <label className="toggle">Send as embed<input type="checkbox" role="switch" name="embed" checked={embed} onChange={(e) => setEmbed(e.target.checked)} /></label>
      {embed && (
        <div className="embedfields">
          <label>Title<input {...field('title', 256)} /></label>
          <label>Color<input type="color" name="color" value={`#${value.color.replace('#', '')}`} onChange={(e) => setValue({ ...value, color: e.target.value.slice(1) })} /></label>
          {FIELDS.map(([key, label]) => (
            <label key={key}>{label}<input {...field(key, isLink(key) ? 500 : 256)} type={isLink(key) ? 'url' : 'text'} pattern={isLink(key) ? 'https://.*' : undefined} placeholder={isLink(key) ? 'https://' : ''} /></label>
          ))}
        </div>
      )}

      <span>Response preview</span>
      <div className="preview">
        <img src="/logo.png" alt="" className="avatar" />
        <div>
          <b>Flipsy</b> <em>APP</em>
          {!embed ? <p>{value.content || <i>Nothing to preview yet. Type a message.</i>}</p> : (
            <div className="embed" style={{ borderColor: `#${value.color.replace('#', '')}` }}>
              {link('thumbnail') && <img className="thumb" src={link('thumbnail')} alt="" />}
              {(value.author || link('authoricon')) && <small>{link('authoricon') && <img className="icon" src={link('authoricon')} alt="" />}{value.author}</small>}
              {value.title && <b>{link('url') ? <a href={link('url')} target="_blank" rel="noreferrer">{value.title}</a> : value.title}</b>}
              <p>{value.content}</p>
              {link('image') && <img className="picture" src={link('image')} alt="" />}
              {(value.footer || link('footericon')) && <small>{link('footericon') && <img className="icon" src={link('footericon')} alt="" />}{value.footer}</small>}
            </div>
          )}
        </div>
      </div>

      <p className="actions end">
        {tag.name && <button className="button ghost danger" name="type" value="tag_delete" formNoValidate>Delete</button>}
        <button type="button" className="button ghost" onClick={cancel}>Cancel</button>
        <button className="button">{tag.name ? 'Save tag' : 'Create tag'}</button>
      </p>
    </form>
  );
}
