'use client';
import Submit from './Submit';
import { useState } from 'react';
import Link from 'next/link';
import { send } from '../lib/actions';
import EmbedFields, { AboveField, embedState } from './EmbedFields';
import { Chat, Message, TagBody } from './Preview';
import Variables from './Variables';

const PANEL = ['server', 'membercount', 'channel', 'role'];
const Hidden = ({ guild, type }) => (<><input type="hidden" name="guild" value={guild} /><input type="hidden" name="type" value={type} /></>);

export function PanelEditor({ guild, panel = {}, channels }) {
  const [embed, setEmbed] = useState(embedState(panel, panel.title ?? ''));
  const [description, setDescription] = useState(panel.description ?? '');
  const [button, setButton] = useState(panel.button ?? '');

  return (
    <form action={send} className="card editor">
      <Hidden guild={guild} type="panel_save" />
      <input type="hidden" name="slot" value={panel.slot ?? ''} />
      <div className="editorform">
      <div className="pair">
        <label>Channel
          <select name="channel" defaultValue={panel.posted ?? ''}>
            <option value="">Don’t post yet</option>
            {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
          </select>
        </label>
        <label>Button text<input name="button" value={button} maxLength={80} placeholder="Open a ticket" onChange={(e) => setButton(e.target.value)} /></label>
      </div>
      <AboveField value={embed} onChange={setEmbed} />
      <EmbedFields value={embed} onChange={setEmbed} description={description} onDescription={setDescription}>
        <label>Message<textarea name="description" value={description} maxLength={2000} placeholder="Open a private ticket to talk with our staff." onChange={(e) => setDescription(e.target.value)} /></label>
        <Variables only={PANEL} />
      </EmbedFields>
      </div>
      <div className="previewpane">
      <span>Preview</span>
      <Chat channel={channels.find((c) => c.id === panel.posted)?.name ?? 'support'}>
        <Message>
          <TagBody embed only={PANEL} tag={{ title: embed.title || 'Need help?', content: description || 'Open a private ticket to talk with our staff.', options: embed }} />
          <span className="fakebutton">{button || 'Open a ticket'}</span>
        </Message>
      </Chat>
      </div>
      <p className="actions end">
        <Link href={`/dashboard/${guild}/tickets/panels`} className="button ghost">Cancel</Link>
        <Submit className="button">{panel.slot ? 'Save panel' : 'Create panel'}</Submit>
      </p>
    </form>
  );
}

export function TopicEditor({ guild, topic }) {
  const look = JSON.parse(topic?.look || '{}');
  const [embed, setEmbed] = useState(embedState(look, look.title ?? ''));
  const [name, setName] = useState(topic?.name ?? '');
  const [answer, setAnswer] = useState(topic?.answer ?? '');
  const [tickets, setTickets] = useState(topic ? !!topic.tickets : true);

  return (
    <form action={send} className="card editor">
      <Hidden guild={guild} type="topic_save" />
      {/* renamed to id in send(); an input named id would swallow the Delete button's value */}
      <input type="hidden" name="topicId" value={topic?.id ?? ''} />
      <div className="editorform">
      <div className="pair">
      <label>Name<input name="name" value={name} required maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
      <label>Short description<input name="summary" defaultValue={topic?.summary} maxLength={100} /></label>
      </div>
      <AboveField value={embed} onChange={setEmbed} />
      <label className="toggle">Members can open a ticket<input type="checkbox" role="switch" name="tickets" checked={tickets} onChange={(e) => setTickets(e.target.checked)} /></label>
      <EmbedFields value={embed} onChange={setEmbed} description={answer} onDescription={setAnswer} max={4000}>
        <label>Information shown when picked<textarea name="answer" value={answer} required={!tickets} maxLength={4000} onChange={(e) => setAnswer(e.target.value)} /></label>
        <Variables />
      </EmbedFields>
      </div>
      <div className="previewpane">
      <span>Preview</span>
      <Chat channel="support">
        <Message>
          <TagBody embed tag={{ title: embed.title || name || 'Category', content: answer || 'No information has been added yet.', options: embed }} />
          {tickets && <span className="fakebutton">I still need help</span>}
        </Message>
      </Chat>
      </div>
      <p className="actions end">
        {topic && <Submit className="button ghost danger" name="type" value="topic_delete" formNoValidate>Delete</Submit>}
        <Link href={`/dashboard/${guild}/tickets/categories`} className="button ghost">Cancel</Link>
        <Submit className="button">{topic ? 'Save category' : 'Create category'}</Submit>
      </p>
    </form>
  );
}
