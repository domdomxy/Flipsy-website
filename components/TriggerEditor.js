'use client';
import Submit from './Submit';
import { useState } from 'react';
import Link from 'next/link';
import { send } from '../lib/actions';
import { Chat, Message, TagBody } from './Preview';
import { Filled } from '../lib/variables';
import Variables from './Variables';
import EmojiField, { Emoji } from './EmojiField';
import { splitEmojis } from '../lib/emojis';
import EmbedFields, { AboveField, embedState } from './EmbedFields';

export default function TriggerEditor({ guild, trigger, tags, emojis }) {
  const saved = trigger?.kind === 'embed' ? JSON.parse(trigger.value) : null;
  const [t, setT] = useState(saved ? { ...trigger, value: saved.content } : trigger ?? { phrase: '', action: 'respond', kind: 'text', value: '' });
  const [look, setLook] = useState(embedState(saved?.options, saved?.title));
  const react = t.action === 'react';
  const change = (next) => setT({ ...t, ...next });
  const tag = tags.find((x) => x.name === t.value);
  const chosen = react ? splitEmojis(t.value) : [];

  return (
    <form action={send} className="card editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value="trigger_save" />
      <div className="editorform">
      <label>Phrase<input name="phrase" value={t.phrase} onChange={(e) => change({ phrase: e.target.value })} placeholder="good morning" readOnly={!!trigger} required minLength={2} maxLength={100} /></label>
      {trigger && <input type="hidden" name="action" value={t.action} />}
      <label>Type
        <select name="action" value={t.action} disabled={!!trigger} onChange={(e) => change({ action: e.target.value, kind: e.target.value === 'react' ? 'emoji' : 'text', value: '' })}>
          <option value="respond">Reply</option><option value="react">React</option>
        </select>
      </label>
      {react ? <input type="hidden" name="kind" value="emoji" /> : (
        <label>Reply with
          <select name="kind" value={t.kind} onChange={(e) => change({ kind: e.target.value, value: '' })}>
            <option value="text">Text</option><option value="tag">A tag</option><option value="embed">An embed</option>
          </select>
        </label>
      )}
      {react ? (
        <>
          <input type="hidden" name="value" value={chosen.join(' ')} />
          <EmojiField value={chosen} onChange={(list) => change({ value: list.join(' ') })} custom={emojis} />
        </>
      ) : t.kind === 'tag' ? (
        <label>Tag
          <select name="value" value={t.value} onChange={(e) => change({ value: e.target.value })} required>
            <option value="">{tags.length ? 'Choose a tag' : 'Create a tag first'}</option>
            {tags.map((x) => <option key={x.name}>{x.name}</option>)}
          </select>
        </label>
      ) : (() => {
        const body = (
          <>
            <label>{t.kind === 'embed' ? 'Embed description' : 'Reply text'}<textarea name="value" value={t.value} onChange={(e) => change({ value: e.target.value })} placeholder="Good morning!" required maxLength={2000} /></label>
            <Variables />
          </>
        );
        return t.kind !== 'embed' ? body : (
          <>
            <AboveField value={look} onChange={setLook} />
            <EmbedFields value={look} onChange={setLook} description={t.value} onDescription={(value) => change({ value })}>{body}</EmbedFields>
          </>
        );
      })()}

      </div>
      <div className="previewpane">
      <span>Response preview</span>
      <Chat>
        <Message name="domdom" bot={false}>
          <p>{t.phrase || <i>Type a phrase</i>}</p>
          {chosen.length > 0 && <span className="reactions">{chosen.map((e) => <span key={e} className="reaction"><Emoji value={e} /> 1</span>)}</span>}
        </Message>
        {!react && <Message>{t.kind === 'tag' && tag ? <TagBody tag={tag} /> : t.kind === 'embed' ? <TagBody embed tag={{ title: look.title, content: t.value, options: look }} /> : <p>{(t.kind === 'text' && t.value) ? <Filled text={t.value} /> : <i>Nothing to preview yet.</i>}</p>}</Message>}
      </Chat>
      </div>

      <p className="actions end">
        {trigger && <Submit className="button ghost danger" name="type" value="trigger_delete" formNoValidate>Delete</Submit>}
        <Link href={`/dashboard/${guild}/triggers`} className="button ghost">Cancel</Link>
        <Submit className="button" disabled={react && !chosen.length}>{trigger ? 'Save trigger' : 'Create trigger'}</Submit>
      </p>
    </form>
  );
}
