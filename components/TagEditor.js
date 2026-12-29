'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Message, TagBody } from './Preview';
import { send } from '../lib/actions';

const BLANK = { name: '', title: '', content: '', options: {} };
const FIELDS = [
  ['url', 'Title link'], ['author', 'Author'], ['authoricon', 'Author icon URL'],
  ['thumbnail', 'Thumbnail URL'], ['image', 'Image URL'], ['footer', 'Footer'], ['footericon', 'Footer icon URL'],
];
const isLink = (key) => key === 'url' || key.endsWith('icon') || key === 'image' || key === 'thumbnail';

export default function TagEditor({ guild, tag = BLANK }) {
  const [value, setValue] = useState({ name: tag.name, title: tag.title, content: tag.content, color: '4f56c4', ...tag.options });
  const [embed, setEmbed] = useState(!!tag.title || Object.keys(tag.options ?? {}).length > 0);
  const field = (name, max) => ({ name, maxLength: max, value: value[name] ?? '', onChange: (e) => setValue({ ...value, [name]: e.target.value }) });

  return (
    <form action={send} className="card editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value="tag_save" />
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
        <Message><TagBody embed={embed} tag={{ title: value.title, content: value.content, options: value }} /></Message>
      </div>

      <p className="actions end">
        {tag.name && <button className="button ghost danger" name="type" value="tag_delete" formNoValidate>Delete</button>}
        <Link href={`/dashboard/${guild}/tags`} className="button ghost">Cancel</Link>
        <button className="button">{tag.name ? 'Save tag' : 'Create tag'}</button>
      </p>
    </form>
  );
}
