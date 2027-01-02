'use client';
import { useEffect, useRef, useState } from 'react';
import Submit from './Submit';
import { Chat, Message, TagBody } from './Preview';
import Variables from './Variables';
import EmbedFields, { AboveField, embedState } from './EmbedFields';
import { askPost, getPost, send } from '../lib/actions';

const VARIABLES = ['server', 'membercount', 'channel'];

export default function PostEditor({ guild, channels }) {
  const [channel, setChannel] = useState('');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState('embed');
  const [content, setContent] = useState('');
  const [look, setLook] = useState(embedState());
  const [status, setStatus] = useState('');
  const [loaded, setLoaded] = useState(''); // "channel/message" now in the editor
  const current = useRef('');
  const embed = mode === 'embed';
  const editing = message.trim() !== '';
  const id = message.match(/\d{15,21}(?=\D*$)/)?.[0];
  const ready = !editing || loaded === `${channel}/${id}`;

  useEffect(() => { askPost(guild).catch(() => {}); }, [guild]); // wakes the bot, so loading is quick

  // Load as soon as there is an ID; a message link also says which channel
  useEffect(() => {
    if (!id) { setStatus(message.trim() ? 'Paste a full message ID or link.' : ''); return; }
    const linked = message.match(/channels\/\d+\/(\d+)\//)?.[1];
    const where = linked ?? channel;
    if (loaded === `${where}/${id}`) return;
    let stopped = false;
    const run = `${where}/${id}`;
    current.current = run;
    const timer = setTimeout(async () => {
      setStatus('Loading the message…');
      try {
        const request = await askPost(guild, where, id);
        for (let i = 0; i < 25 && !stopped; i++) {
          await new Promise((done) => setTimeout(done, 700));
          const found = await getPost(guild, request);
          if (stopped || current.current !== run) return;
          if (!found) continue;
          if (found.error) return setStatus(found.error);
          setChannel(found.channel);
          setMode(found.mode);
          setContent(found.content);
          setLook(embedState(found.options, found.title));
          setLoaded(`${found.channel}/${id}`);
          return setStatus('Message loaded. Change it, then save.');
        }
        if (!stopped) setStatus('Flipsy didn’t answer. Check the bot is running, then paste the ID again.');
      } catch {
        if (!stopped) setStatus('Could not load the message. Try again.');
      }
    }, 400);
    return () => { stopped = true; clearTimeout(timer); };
  }, [guild, channel, message, id, loaded]);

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
        <small role="status">{status}</small>
        <div className="modepick" role="group" aria-label="Message type">
          {['text', 'embed'].map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'text' ? 'Plain text' : 'Embed'}</button>
          ))}
        </div>
        {embed && <AboveField value={look} onChange={setLook} />}
        {(() => {
          const body = (
            <>
              <label>{embed ? 'Embed description' : 'Message'}
                <textarea name="content" value={content} maxLength={embed ? 4096 : 2000} required={!embed} onChange={(e) => setContent(e.target.value)} />
              </label>
              <small>{content.length} / {embed ? 4096 : 2000}</small>
              <Variables only={VARIABLES} />
            </>
          );
          return embed ? <EmbedFields value={look} onChange={setLook} description={content} onDescription={setContent} max={4096}>{body}</EmbedFields> : body;
        })()}
      </div>
      <div className="previewpane">
        <span>Preview</span>
        <Chat channel={channels.find((c) => c.id === channel)?.name ?? 'channel'}>
          <Message><TagBody embed={embed} only={VARIABLES} tag={{ title: look.title, content, options: look }} /></Message>
        </Chat>
        <small>Mentions ping only from plain text, never from inside an embed, and only if you could ping them yourself. Edits don’t notify anyone.<br />In Discord, <code>!message</code> does this too.</small>
      </div>
      <p className="actions end">
        <Submit className="button" disabled={!ready}>{editing ? 'Save changes' : 'Send message'}</Submit>
      </p>
    </form>
  );
}
