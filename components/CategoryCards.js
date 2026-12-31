'use client';
import Toast from './Toast';
import { useState } from 'react';
import Link from 'next/link';
import { Shield, Wrench, PartyPopper, Coins, Trophy, Music, Mic, Ticket, Hand, Info } from 'lucide-react';
import { toggleCategory } from '../lib/actions';

const CATEGORIES = [
  ['moderation', 'Moderation', Shield], ['utility', 'Utility', Wrench], ['fun', 'Fun', PartyPopper],
  ['economy', 'Economy', Coins], ['levels', 'Levels', Trophy], ['music', 'Music', Music],
  ['voice', 'Voice', Mic], ['tickets', 'Tickets', Ticket], ['welcome', 'Welcome', Hand], ['general', 'General', Info],
];

// off is null until the bot has published its command rules
export default function CategoryCards({ guild, counts, off }) {
  const [disabled, setDisabled] = useState(off ?? []);
  const [error, setError] = useState('');

  async function set(key, enabled) {
    const before = disabled;
    setError('');
    setDisabled(enabled ? before.filter((k) => k !== key) : [...before, key]);
    try { await toggleCategory(guild, key, enabled); }
    catch { setDisabled(before); setError('Could not save that change. Try again.'); }
  }

  return (
    <>
      <p>{off ? 'Changes reach Flipsy in about 10 seconds.' : 'Update and restart Flipsy to use the switches.'}</p>
      {error && <Toast kind="error" text={error} onDone={() => setError('')} />}
      <div className="categories">
        {CATEGORIES.map(([key, name, Icon]) => {
          const on = !disabled.includes(key);
          return (
            <article key={key}>
              <div>
                <span className="pic"><Icon size={20} /></span>
                <label>{off && (on ? 'On' : 'Off')}
                  <input type="checkbox" role="switch" aria-label={`${name} commands`} checked={!!off && on} disabled={!off} onChange={(e) => set(key, e.target.checked)} />
                </label>
              </div>
              <h3><Link href={`/dashboard/${guild}/commands#${key}`}>{name}</Link></h3>
              <p>{counts[key] ? `${counts[key]} commands` : 'Welcome messages'}</p>
            </article>
          );
        })}
      </div>
    </>
  );
}
