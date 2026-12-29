'use client';
import { useEffect } from 'react';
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
  const text = notice ?? (sent && 'Sent. Waiting for Flipsy…');
  return text ? <p role="status" className="card">{text}</p> : null;
}

export function Form({ guild, type, label, remove, children }) {
  return (
    <form action={send} className="editor">
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="type" value={type} />
      {children}
      <p className="actions">
        <button className="button">{label}</button>
        {remove && <button className="button ghost" name="type" value={remove} formNoValidate>Delete</button>}
      </p>
    </form>
  );
}
