'use client';
import { useState } from 'react';
import { Check, Copy, Flag, Server, UserRound } from 'lucide-react';

// One side of a report: who they are, with IDs that copy in one click
export default function Party({ role, name, ids, reported, server }) {
  const [copied, setCopied] = useState('');
  const Icon = server ? Server : reported ? Flag : UserRound;
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(''), 1500);
    } catch {} // the ID can still be selected by hand
  }
  return (
    <section className={`party${reported ? ' reported' : ''}`}>
      <span className="partyicon"><Icon size={18} aria-hidden="true" /></span>
      <div>
        <h2>{name || 'Unknown'}</h2>
        <p>{role}</p>
        {ids.map(([label, value]) => (
          <button key={label} type="button" className="copyid" onClick={() => copy(value)} aria-label={`Copy ${role} ${label}`}>
            <span>{label} {value}</span>
            {copied === value ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          </button>
        ))}
        <span className="srstatus" role="status">{copied && 'Copied'}</span>
      </div>
    </section>
  );
}
