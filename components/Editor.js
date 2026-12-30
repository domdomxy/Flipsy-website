'use client';
import Submit from './Submit';
import Flash, { kindOf } from './Flash';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { send } from '../lib/actions';

// Reloads the data while the bot picks up a change
export function Waiting({ sent, notice }) {
  const router = useRouter();
  useEffect(() => {
    if (!sent) return;
    const timers = [4000, 8000, 13000, 20000].map((ms) => setTimeout(() => router.refresh(), ms));
    return () => timers.forEach(clearTimeout);
  }, [sent, router]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!sent) return;
    setMessage(notice ?? 'saving');
    // success flashes for 2s; refusals stay longer so they can be read
    const ms = !notice ? 20000 : notice === 'Done.' ? 2000 : 6000;
    // with no reply at all, say so instead of letting the spinner just disappear
    const timer = setTimeout(() => setMessage(notice ? '' : 'silent'), ms);
    return () => clearTimeout(timer);
  }, [sent, notice]);

  return <div role="status">{message && (message === 'saving'
    ? <Flash kind="saving" text="Sending your change to Flipsy." />
    : message === 'silent'
      ? <Flash kind="error" title="No reply from Flipsy" text="Refresh in a minute to check whether your change was saved." />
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
