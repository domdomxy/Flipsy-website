'use client';
import { useState } from 'react';
import commands from '../../data/commands.json';
import './commands.css';

const CATEGORIES = ['moderation', 'utility', 'fun', 'economy', 'levels', 'music', 'voice', 'tickets', 'welcome', 'general'];
const title = (s) => s[0].toUpperCase() + s.slice(1);

export default function Commands() {
  const [q, setQ] = useState('');
  const found = commands.filter((c) => `${c.name} ${c.category} ${c.description}`.toLowerCase().includes(q.toLowerCase()));
  const groups = CATEGORIES.map((key) => [key, found.filter((c) => c.category === key)]).filter(([, list]) => list.length);

  return (
    <main className="catalog">
      <h1>Commands list</h1>
      <input className="search" aria-label="Search commands" placeholder="Search commands" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">
        {groups.map(([key, list]) => <a key={key} href={`#${key}`}>{title(key)} <small>{list.length}</small></a>)}
      </div>
      {found.length === 0 && <p>No command matches. Try another word.</p>}
      {groups.map(([key, list]) => (
        <section key={key} id={key}>
          <h2>{title(key)}</h2>
          <dl>
            {list.map((c) => (
              <div key={c.name}>
                <dt><code>!{c.name}</code></dt>
                <dd>{c.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </main>
  );
}
