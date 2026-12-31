'use client';
import { useState } from 'react';
import Submit from './Submit';
import { Chat, Message, TagBody } from './Preview';
import Variables from './Variables';
import EmbedFields, { AboveField, embedState } from './EmbedFields';
import { send } from '../lib/actions';

const VARIABLES = ['server', 'membercount'];

export default function PostEditor({ guild, channels, draft }) {
  const [channel, setChannel] = useState(draft?.channel ?? '');
  const [message, setMessage] = useState(draft?.message ?? '');
  const [mode, setMode] = useState(draft?.mode ?? 'embed');
  const [content, setContent] = useState(draft?.content ?? '');
  const [look, setLook] = useState(embedState(draft?.options, draft?.title));
  const embed = mode === 'embed';
  const editing = message.trim() !== '';

  return (
    <form action={send} className="card editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value="post_send" />
      <input type="hidden" name="mode" value={mode} />
      <div className="editorform">
        <label>Channel
          <select name="channel" value={channel} onChange={(e) => setChannel(e.target.value)} required>
            <option value="">Choose a channel</option>
            {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
          </select>
        </label>
        <label>Message ID or link (only to edit)
          <input name="message" value={message} maxLength={200} placeholder="Leave empty to send a new message" onChange={(e) => setMessage(e.target.value)} />
        </label>
        {editing && (
          <>
            <Submit className="button ghost" name="type" value="post_load" formNoValidate>Load message</Submit>
            <small>Load it first. Saving replaces its text and embed with what is shown here.</small>
          </>
        )}
        <div className="modepick" role="group" aria-label="Message type">
          {['text', 'embed'].map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'text' ? 'Plain text' : 'Embed'}</button>
          ))}
        </div>
        <Variables only={VARIABLES} />
        {embed && <AboveField value={look} onChange={setLook} />}
        <label>{embed ? 'Embed description' : 'Message'}
          <textarea name="content" value={content} maxLength={embed ? 4096 : 2000} required={!embed} onChange={(e) => setContent(e.target.value)} />
        </label>
        <small>{content.length} / {embed ? 4096 : 2000}</small>
        {embed && <EmbedFields value={look} onChange={setLook} />}
      </div>
      <div className="previewpane">
        <span>Preview</span>
        <Chat channel={channels.find((c) => c.id === channel)?.name ?? 'channel'}>
          <Message><TagBody embed={embed} only={VARIABLES} tag={{ title: look.title, content, options: look }} /></Message>
        </Chat>
        <small>@everyone and role mentions won’t ping.</small>
      </div>
      <p className="actions end">
        <Submit className="button">{editing ? 'Save changes' : 'Send message'}</Submit>
      </p>
    </form>
  );
}
