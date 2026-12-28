'use client';
import { useState } from 'react';
import commands from '../../data/commands.json';

export default function Commands() {
  const [q, setQ] = useState('');
  const found = commands.filter((c) => `${c.name} ${c.category} ${c.description}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <main>
      <h1>Commands</h1>
      <input className="search" aria-label="Search commands" placeholder="Search commands" value={q} onChange={(e) => setQ(e.target.value)} />
      {found.length === 0 && <p>No command matches. Try another word.</p>}
      {found.map((c) => (
        <p className="command" key={c.name}><code>!{c.name}</code> {c.description} <small>{c.category}</small></p>
      ))}
    </main>
  );
}
