'use client';
import { useEffect, useState } from 'react';

export default function LiveStats() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const load = () => fetch('/api/stats').then((r) => (r.ok ? r.json() : null)).then((s) => s && setStats(s)).catch(() => {});
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  // Dashes until the bot has reported real numbers
  const n = (value) => <b>{value?.toLocaleString('en-US') ?? '–'}</b>;
  return (
    <p className="live" data-ready={!!stats}>
      <i aria-hidden="true" />
      <span>Serving {n(stats?.members)} members in {n(stats?.servers)} {stats?.servers === 1 ? 'server' : 'servers'}</span>
    </p>
  );
}
