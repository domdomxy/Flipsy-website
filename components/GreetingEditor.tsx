'use client';
import Toast from './Toast';
import { useState } from 'react';
import Submit from './Submit';
import { Chat, Message, TagBody } from './Preview';
import LinkButtons from './LinkButtons';
import Variables from './Variables';
import EmbedFields, { AboveField, embedState } from './EmbedFields';
import { send, toggleCommand } from '../lib/actions';

export type Kind = 'join' | 'leave' | 'dm';
export type Greeting = {
  mode: 'text' | 'embed';
  content: string;
  channel?: string;
  title?: string;
  options?: Record<string, unknown>;
};
// Submit is plain JavaScript, so its optional props are loosened here
const Button = Submit as any;

type Props = {
  guild: string;
  kind: Kind;
  command: string;
  saved?: Greeting;
  channels: { id: string; name: string }[];
  enabled: boolean;
};

const STARTERS: Record<Kind, string> = {
  join: 'Welcome {user} to {server}! You are member number {membercount}.',
  leave: '{username} left {server}.',
  dm: 'Hi {username}, welcome to {server}. Take a look at the rules before posting.',
};

export default function GreetingEditor({ guild, kind, command, saved, channels, enabled }: Props) {
  const [mode, setMode] = useState<Greeting['mode']>(saved?.mode ?? 'text');
  const [content, setContent] = useState(saved?.content ?? STARTERS[kind]);
  const [channel, setChannel] = useState(saved?.channel ?? '');
  const [look, setLook] = useState<any>(embedState(saved?.options as any, saved?.title));
  const [buttons, setButtons] = useState<any[]>((saved?.options as any)?.buttons ?? []);
  const [on, setOn] = useState(enabled);
  const [error, setError] = useState('');
  const embed = mode === 'embed';

  async function toggle(next: boolean) {
    setOn(next);
    setError('');
    try { await toggleCommand(guild, command, next); }
    catch { setOn(!next); setError('Could not save the switch. Try again.'); }
  }

  return (
    <form action={send} className="card editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value="greeting_save" />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="mode" value={mode} />
      <div className="editorform">
        <label className="toggle">Send this message
          <input type="checkbox" role="switch" checked={on} onChange={(e) => toggle(e.target.checked)} />
        </label>
        {error && <Toast kind="error" text={error} onDone={() => setError('')} />}
        {kind !== 'dm' && (
          <label>Channel
            <select name="channel" value={channel} onChange={(e) => setChannel(e.target.value)} required>
              <option value="">Choose a channel</option>
              {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
            </select>
          </label>
        )}
        <div className="modepick" role="group" aria-label="Message type">
          {(['text', 'embed'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'text' ? 'Plain text' : 'Embed'}</button>
          ))}
        </div>
        {embed && <AboveField value={look} onChange={setLook} />}
        {(() => {
          const body = (
            <>
              <label>{embed ? 'Embed description' : 'Message'}
                <textarea name="content" value={content} maxLength={2000} required={!embed} onChange={(e) => setContent(e.target.value)} />
              </label>
              <small>{content.length} / 2000</small>
              <Variables only={['user', 'username', 'server', 'membercount', 'channel']} />
            </>
          );
          return embed ? <EmbedFields value={look} onChange={setLook} description={content} onDescription={setContent}>{body}</EmbedFields> : body;
        })()}
        {kind === 'dm' && <LinkButtons value={buttons} onChange={setButtons} />}
      </div>
      <div className="previewpane">
        <span>Preview</span>
        <Chat channel={kind === 'dm' ? 'direct message' : channels.find((c) => c.id === channel)?.name ?? 'welcome'}>
          <Message><TagBody embed={embed} only={undefined} tag={{ title: look.title, content, options: { ...look, buttons } }} /></Message>
        </Chat>
      </div>
      <p className="actions end">
        {saved && <Button className="button ghost danger" name="type" value="greeting_delete" formNoValidate>Delete</Button>}
        <Button className="button">Save message</Button>
      </p>
    </form>
  );
}
