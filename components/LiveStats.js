'use client';
import { useEffect, useState } from 'react';
import { SLASH_COMMANDS } from '../lib/counts';

export default function LiveStats({ commands }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const load = () => fetch('/api/stats').then((r) => (r.ok ? r.json() : null)).then((s) => s && setStats(s)).catch(() => {});
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  // Dashes until the bot has reported real numbers
  const rows = [['Members served', stats?.members], ['Servers', stats?.servers], ['Prefix commands', commands], ['Slash commands', SLASH_COMMANDS]];
  return (
    <section className="live" data-ready={!!stats} aria-label="Flipsy in numbers">
      <p><i aria-hidden="true" />{stats ? 'Live from Flipsy' : 'Waiting for Flipsy'}</p>
      <dl>
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value?.toLocaleString('en-US') ?? '–'}</dd></div>)}
      </dl>
      <p>Most commands work both ways, with the prefix or a slash.</p>
    </section>
  );
}
