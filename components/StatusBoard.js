'use client';
import { useEffect, useState } from 'react';

const STALE = 120; // seconds without a report before Flipsy counts as offline

const HEADLINE = {
  loading: ['Checking on Flipsy', 'One moment.'],
  online: ['Flipsy is online', 'Everything is answering normally.'],
  offline: ['Flipsy is offline', 'Commands won’t work until the bot is back.'],
  unknown: ['Status unavailable', 'This page can’t reach its database, so it can’t tell how Flipsy is doing.'],
};

function duration(seconds) {
  const d = Math.floor(seconds / 86400), h = Math.floor((seconds % 86400) / 3600), m = Math.floor((seconds % 3600) / 60);
  if (d) return `${d}d ${h}h ${m}m`;
  if (h) return `${h}h ${m}m`;
  return m ? `${m}m` : `${seconds}s`;
}

const ago = (seconds) => (seconds < 60 ? `${seconds} seconds ago` : `${duration(seconds)} ago`);

export default function StatusBoard() {
  const [data, setData] = useState(null); // null until the first answer, false when the check failed

  useEffect(() => {
    const load = () => fetch('/api/status').then((r) => (r.ok ? r.json() : false)).then(setData).catch(() => setData(false));
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, []);

  const status = data?.status;
  const state = data === null ? 'loading' : data === false ? 'unknown' : status && data.age <= STALE ? 'online' : 'offline';
  const [title, text] = HEADLINE[state];
  const online = state === 'online';
  const pings = status?.pings ?? [];
  const values = pings.map((p) => p[1]);
  const top = Math.max(100, ...values);
  const average = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;
  const number = (value) => value?.toLocaleString('en-US') ?? '–';

  const services = [
    ['Discord bot', online ? 'Online' : state === 'offline' ? 'Offline' : 'Unknown', online ? 'good' : state === 'offline' ? 'bad' : 'idle'],
    ['Website', 'Online', 'good'],
    ['Database', data === false ? 'Not reachable' : data ? 'Online' : 'Unknown', data === false ? 'bad' : data ? 'good' : 'idle'],
  ];

  return (
    <>
      <section className="statusnow" data-state={state} role="status">
        <i aria-hidden="true" />
        <div>
          <h2>{title}</h2>
          <p>{text}{status && <> Last report {ago(data.age)}.</>}</p>
        </div>
        {online && <p className="uptime"><b>{duration(status.updated + data.age - status.since)}</b><span>uptime</span></p>}
      </section>

      <dl className="numbers">
        {[['Ping to Discord', online && status.ping != null ? `${status.ping} ms` : '–'], ['Servers', number(status?.servers)], ['Members', number(status?.members)],
          ['Commands', number(status?.commands)], ['Voice channels in use', online ? number(status.voice) : '–']].map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {state === 'offline' && status && <p className="hint">Server, member and command counts are from the last report.</p>}

      <section className="panel">
        <header><h2>Response time</h2>{average != null && <p>Average {average} ms</p>}</header>
        {values.length ? (
          <>
            <div className="pings" role="img" aria-label={`Ping over the last ${values.length} checks: lowest ${Math.min(...values)}, average ${average}, highest ${Math.max(...values)} milliseconds`}>
              {pings.map(([at, ms]) => <span key={at} style={{ height: `${Math.max(4, (ms / top) * 100)}%` }} title={`${new Date(at * 1000).toLocaleTimeString()}: ${ms} ms`} />)}
            </div>
            <p className="hint">The last {values.length} checks, up to 30 minutes, since Flipsy last started. Lower is better.</p>
          </>
        ) : <p className="hint">Nothing to draw yet.</p>}
      </section>

      <section className="panel">
        <header><h2>Services</h2></header>
        <ul className="services">
          {services.map(([name, label, tone]) => <li key={name}><span>{name}</span><b data-tone={tone}>{label}</b></li>)}
        </ul>
        {status && <p className="hint">Running {status.library} on Python {status.python}.</p>}
      </section>
    </>
  );
}
