'use client';
import InfoTip from './InfoTip';
import { useEffect, useState } from 'react';
import PingChart from './PingChart';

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

      <div className="statusgrid">
      <section className="panel">
        <header><h2>Response time<InfoTip text="How quickly Discord answers Flipsy. Lower is better." /></h2>{values.length > 0 && <p>Last {values.length} checks</p>}</header>
        {values.length ? <PingChart pings={pings} /> : <p className="hint">Nothing to draw yet.</p>}
      </section>

      <section className="panel">
        <header><h2>Services<InfoTip text="Whether each part of Flipsy is working right now." /></h2></header>
        <ul className="services">
          {services.map(([name, label, tone]) => <li key={name}><span>{name}</span><b data-tone={tone}>{label}</b></li>)}
        </ul>
        {status && <p className="hint">Running {status.library} on Python {status.python}.</p>}
      </section>
      </div>
    </>
  );
}
