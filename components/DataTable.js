'use client';
import { useState } from 'react';
import Link from 'next/link';
import { send } from '../lib/actions';
import ReasonDialog from './ReasonDialog';

const SIZE = 10;

// previews show the words, not the Discord markdown around them
const plain = (s) => String(s).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/^(#{1,3}|>|-#) /gm, '').replace(/\*\*|__|~~|\|\||`/g, '');

// rows: { key, cells, edit: href, remove: { hidden fields } }
// a cell is text, { text, sub } for a name with details, or { text, tone } for a badge
export default function DataTable({ guild, noun, columns, rows, newHref, removeType, plural = `${noun}s`, full }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [doomed, setDoomed] = useState(null);
  const q = search.trim().toLowerCase();
  const found = rows.filter((r) => r.cells.map((c) => (typeof c === 'object' ? `${c.text} ${c.sub ?? ''}` : c)).join(' ').toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(found.length / SIZE));
  const current = Math.min(page, pages - 1);

  return (
    <>
      <div className="toolbar">
        <input type="search" className="search" placeholder={`Search ${plural}…`} aria-label={`Search ${plural}`} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        {full ? <span className="limit">{full}</span> : <Link href={newHref} className="button">New {noun}</Link>}
      </div>
      <div className="card table">
        <table>
          <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}<th>Actions</th></tr></thead>
          <tbody>
            {found.slice(current * SIZE, (current + 1) * SIZE).map((r) => (
              <tr key={r.key}>
                {r.cells.map((c, i) => (
                  <td key={i} data-label={columns[i]}>
                    {c?.tone ? <span className={c.tone === 'mention' ? 'mention' : `badge ${c.tone}`}>{c.text}</span>
                      : c?.text !== undefined ? <><span className="primary">{c.text}</span>{c.sub && <span className="secondary">{plain(c.sub)}</span>}</>
                      : <span>{c}</span>}
                  </td>
                ))}
                <td>
                  <div className="rowbuttons">
                    <Link href={r.edit} className="button ghost edit">Edit</Link>
                    <button type="button" className="button ghost danger" onClick={() => setDoomed(r)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!found.length && <tr><td colSpan={columns.length + 1}>{rows.length ? `No ${plural} match.` : `No ${plural} yet.`}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <span>Page {current + 1} of {pages}, {found.length} {found.length === 1 ? noun : plural}</span>
        <button type="button" className="button ghost" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
        <button type="button" className="button ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
      </div>
      {doomed && (
        <ReasonDialog title={`Delete this ${noun}?`} text={`“${doomed.cells[0]?.text ?? doomed.cells[0]}” will be deleted. This can’t be undone.`}
          confirmLabel={`Delete ${noun}`} danger action={send} fields={{ guild, type: removeType, ...doomed.remove }} onClose={() => setDoomed(null)} />
      )}
    </>
  );
}
