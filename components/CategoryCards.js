'use client';
import Toast from './Toast';
import { useState } from 'react';
import Link from 'next/link';
import { Shield, Wrench, PartyPopper, Coins, Trophy, Music, Mic, Ticket, Hand, Info } from 'lucide-react';
import SaveBar from './SaveBar';
import { saveToggles } from '../lib/actions';

const CATEGORIES = [
  ['moderation', 'Moderation', Shield], ['utility', 'Utility', Wrench], ['fun', 'Fun', PartyPopper],
  ['economy', 'Economy', Coins], ['levels', 'Levels', Trophy], ['music', 'Music', Music],
  ['voice', 'Voice', Mic], ['tickets', 'Tickets', Ticket], ['welcome', 'Welcome', Hand], ['general', 'General', Info],
];

// off is null until the bot has published its command rules
export default function CategoryCards({ guild, counts, off }) {
  const [saved, setSaved] = useState(off ?? []);
  const [disabled, setDisabled] = useState(off ?? []);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const changed = CATEGORIES.map(([key]) => key).filter((k) => saved.includes(k) !== disabled.includes(k));

  const set = (key, enabled) => setDisabled((list) => (enabled ? list.filter((k) => k !== key) : [...list, key]));

  async function save() {
    const next = disabled;
    setBusy(true); setError('');
    try {
      await saveToggles(guild, changed.map((k) => ({ target: k, category: true, on: !next.includes(k) })));
      setSaved(next);
    } catch { setError('Could not save your changes. Try again.'); }
    setBusy(false);
  }

  return (
    <>
      {!off && <p>Update and restart Flipsy to use the switches.</p>}
      {error && <Toast kind="error" text={error} onDone={() => setError('')} />}
      <div className="categories">
        {CATEGORIES.map(([key, name, Icon]) => {
          const on = !disabled.includes(key);
          return (
            <article key={key}>
              <div>
                <span className="pic"><Icon size={20} /></span>
                <label>{off && (on ? 'On' : 'Off')}
                  <input type="checkbox" role="switch" aria-label={`${name} commands`} checked={!!off && on} disabled={!off || busy} onChange={(e) => set(key, e.target.checked)} />
                </label>
              </div>
              <h3><Link href={`/dashboard/${guild}/commands#${key}`}>{name}</Link></h3>
              <p>{counts[key] ? `${counts[key]} commands` : 'Welcome messages'}</p>
            </article>
          );
        })}
      </div>
      <SaveBar count={changed.length} busy={busy} onSave={save} onDiscard={() => setDisabled(saved)} />
    </>
  );
}
