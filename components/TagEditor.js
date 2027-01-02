'use client';
import Submit from './Submit';
import { useState } from 'react';
import Link from 'next/link';
import { Chat, Message, TagBody } from './Preview';
import LinkButtons from './LinkButtons';
import Variables from './Variables';
import EmbedFields, { AboveField, embedState } from './EmbedFields';
import { send } from '../lib/actions';

const BLANK = { name: '', title: '', content: '', options: {} };
export default function TagEditor({ guild, tag = BLANK }) {
  const [value, setValue] = useState({ name: tag.name, content: tag.content });
  const [look, setLook] = useState(embedState(tag.options, tag.title));
  const [buttons, setButtons] = useState(tag.options?.buttons ?? []);
  const [embed, setEmbed] = useState(!!tag.title || Object.keys(tag.options ?? {}).some((k) => !['staff', 'buttons'].includes(k)));
  const field = (name, max) => ({ name, maxLength: max, value: value[name] ?? '', onChange: (e) => setValue({ ...value, [name]: e.target.value }) });

  return (
    <form action={send} className="card editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value="tag_save" />
      <div className="editorform">
      <label>Name<input {...field('name', 32)} placeholder="rules" pattern="[A-Za-z0-9_\-]+" readOnly={!!tag.name} required /></label>
      <label>Who can use it
        <select name="access" defaultValue={tag.options?.staff ? 'staff' : 'everyone'}>
          <option value="everyone">Everyone</option><option value="staff">Staff only</option>
        </select>
      </label>
      <label className="toggle">Send as embed<input type="checkbox" role="switch" name="embed" checked={embed} onChange={(e) => setEmbed(e.target.checked)} /></label>
      {embed && <AboveField value={look} onChange={setLook} />}
      {(() => {
        const body = (
          <>
            <label>{embed ? 'Embed description' : 'Content'}<textarea {...field('content', 2000)} placeholder="Read the rules before posting." required /></label>
            <small>{(value.content ?? '').length} / 2000</small>
            <Variables />
          </>
        );
        return embed ? <EmbedFields value={look} onChange={setLook} description={value.content} onDescription={(content) => setValue((v) => ({ ...v, content }))}>{body}</EmbedFields> : body;
      })()}
      <LinkButtons value={buttons} onChange={setButtons} />

      </div>
      <div className="previewpane">
      <span>Response preview</span>
      <Chat>
        <Message><TagBody embed={embed} tag={{ title: look.title, content: value.content, options: { ...look, buttons } }} /></Message>
      </Chat>
      </div>

      <p className="actions end">
        {tag.name && <Submit className="button ghost danger" name="type" value="tag_delete" formNoValidate>Delete</Submit>}
        <Link href={`/dashboard/${guild}/tags`} className="button ghost">Cancel</Link>
        <Submit className="button">{tag.name ? 'Save tag' : 'Create tag'}</Submit>
      </p>
    </form>
  );
}
