'use client';
import Link from 'next/link';
import { Flag, MoreHorizontal } from 'lucide-react';

// Closes when focus moves elsewhere or Escape is pressed
export default function RowMenu({ label, links, children }) {
  return (
    <details className="rowmenu"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}
      onKeyDown={(e) => { if (e.key === 'Escape') e.currentTarget.open = false; }}>
      <summary className="button ghost" tabIndex={0} aria-label={label} onClick={(e) => e.currentTarget.focus()}><MoreHorizontal size={18} /></summary>
      <div tabIndex={-1}>
        {links.map((l) => <Link key={l.href} href={l.href}><Flag size={16} aria-hidden="true" />{l.label}</Link>)}
        <hr />
        {children}
      </div>
    </details>
  );
}
