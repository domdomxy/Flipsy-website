'use client';
import { useState } from 'react';
import { blacklistDo, ownerDo, reportDo } from '../lib/actions';

const RUN = { server: ownerDo, blacklist: blacklistDo, report: reportDo };
const SIZE = 10;

// same look as DataTable. rows: { key, cells, find, actions: [{ run, label, fields, confirm, danger }] }
export default function OwnerTable({ noun, columns, rows }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const q = search.trim().toLowerCase();
  const found = rows.filter((r) => r.find.toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(found.length / SIZE));
  const current = Math.min(page, pages - 1);

  return (
    <>
      <div className="toolbar">
        <input type="search" className="search" placeholder={`Search ${noun}s by name or ID…`} aria-label={`Search ${noun}s`} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
      </div>
      <div className="card table">
        <table>
          <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}<th>Actions</th></tr></thead>
          <tbody>
            {found.slice(current * SIZE, (current + 1) * SIZE).map((r) => (
              <tr key={r.key}>
                {r.cells.map((c, i) => (
                  <td key={i} data-label={columns[i]}>
                    {c.tone ? <span className={`badge ${c.tone}`}>{c.text}</span>
                      : <><span className="primary">{c.text}</span>{c.sub && <span className="secondary">{c.sub}</span>}</>}
                  </td>
                ))}
                <td>
                  <div className="rowactions">
                    {r.actions.map((a) => (
                      <form key={a.label} action={RUN[a.run]} onSubmit={(e) => { if (a.confirm && !window.confirm(a.confirm)) e.preventDefault(); }}>
                        {Object.entries(a.fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
                        <button className={a.danger ? 'button ghost danger' : 'button ghost'}>{a.label}</button>
                      </form>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
            {!found.length && <tr><td colSpan={columns.length + 1}>{rows.length ? `No ${noun}s match.` : `No ${noun}s yet.`}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <span>Page {current + 1} of {pages}, {found.length} {found.length === 1 ? noun : `${noun}s`}</span>
        <button type="button" className="button ghost" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
        <button type="button" className="button ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
      </div>
    </>
  );
}
