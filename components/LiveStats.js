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

  // Nothing is shown until the bot has reported real numbers
  return (
    <dl className="live" data-ready={!!stats}>
      {[['Servers', stats?.servers], ['Members', stats?.members]].map(([label, n]) => (
        <div key={label}><dd>{n?.toLocaleString('en-US') ?? '–'}</dd><dt>{label}</dt></div>
      ))}
    </dl>
  );
}
