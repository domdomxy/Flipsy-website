'use client';
import Submit from './Submit';
import Flash, { kindOf } from './Flash';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { send } from '../lib/actions';

// Reloads the data while the bot picks up a change
export function Waiting({ sent, notice }) {
  const router = useRouter();
  // Keep the change's number here and take it out of the address, so a page refresh doesn't replay the message
  const [id, setId] = useState('');
  useEffect(() => {
    if (!sent) return;
    setId(sent);
    // after the router has started, so it notices the new address
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.delete('sent');
      window.history.replaceState(null, '', url);
    }, 0);
    return () => clearTimeout(timer);
  }, [sent]);
  const answered = useRef('');
  useEffect(() => {
    if (!id) return;
    const timers = [4000, 8000, 13000, 20000].map((ms) => setTimeout(() => router.refresh(), ms));
    return () => timers.forEach(clearTimeout);
  }, [id, router]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    // the bot's reply expires after a while; once it was shown, that is not a new wait
    if (!notice && answered.current === id) return setMessage('');
    if (notice) answered.current = id;
    setMessage(notice ?? 'saving');
    // success flashes for 2s; refusals stay longer so they can be read
    // a message with a link stays until it is closed
    if (/https?:\/\//.test(notice ?? '')) return;
    const ms = !notice ? 20000 : notice === 'Done.' ? 2000 : 6000;
    // with no reply at all, say so instead of letting the spinner just disappear
    const timer = setTimeout(() => setMessage(notice ? '' : 'silent'), ms);
    return () => clearTimeout(timer);
  }, [id, notice]);

  const link = message.match(/https?:\/\/\S+/)?.[0];
  if (link) {
    return (
      <div role="status" className="flash success">
        <span><b>Invite ready</b><small>{message.replace(link, '')} <a href={link} target="_blank" rel="noreferrer">{link}</a></small></span>
        <button type="button" className="button ghost" onClick={() => setMessage('')}>Close</button>
      </div>
    );
  }

  return <div role="status">{message && (message === 'saving'
    ? <Flash kind="saving" text="Sending your change to Flipsy." />
    : message === 'silent'
      ? <Flash kind="success" title="Saved, waiting for Flipsy" text="Your change is queued and applies when Flipsy picks it up." />
      : <Flash kind={kindOf(message)} text={message === 'Done.' ? 'Flipsy applied your change.' : message} />)}</div>;
}

export function Form({ guild, type, label, remove, children }) {
  return (
    <form action={send} className="editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value={type} />
      {children}
      <p className="actions">
        <Submit className="button">{label}</Submit>
        {remove && <Submit className="button ghost" name="type" value={remove} formNoValidate>Delete</Submit>}
      </p>
    </form>
  );
}
