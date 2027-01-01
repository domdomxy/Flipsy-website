'use client';
import Link from 'next/link';
import { useState } from 'react';
import RowMenu from './RowMenu';
import LocalTime from './LocalTime';
import ReasonDialog from './ReasonDialog';
import { Ban, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { blacklistDo, ownerDo, reportDo } from '../lib/actions';

const RUN = { server: ownerDo, blacklist: blacklistDo, report: reportDo };
const SIZE = 10;
const ICONS = { Invite: UserPlus, Leave: LogOut, Blacklist: Ban, 'Remove from blacklist': ShieldCheck };

// same look as DataTable. rows: { key, cells, find, actions: [{ run, label, fields, confirm, askFor, hint, danger }], href, tags }
// a cell can also be { time } for a date, or { text, time } for a date under the text
// filters: [{ key, label, options: [[value, text]] }] matched against row.tags
export default function OwnerTable({ noun, columns, rows, filters = [], newHref, newLabel, empty, initial = '', onNew, find: prompt }) {
  const [chosen, setChosen] = useState({});
  const [search, setSearch] = useState(initial);
  const [page, setPage] = useState(0);
  const [asking, setAsking] = useState(null);
  const q = search.trim().toLowerCase();
  const found = rows.filter((r) => r.find.toLowerCase().includes(q) && filters.every((f) => !chosen[f.key] || [r.tags[f.key]].flat().includes(chosen[f.key])));
  const pages = Math.max(1, Math.ceil(found.length / SIZE));
  const current = Math.min(page, pages - 1);
  const create = onNew ? <button type="button" className="button" onClick={onNew}>{newLabel}</button> : newHref && <Link href={newHref} className="button">{newLabel}</Link>;
  const filtered = q || Object.values(chosen).some(Boolean);

  const forms = (r) => r.actions.map((a) => {
    const Icon = r.menu && ICONS[a.label];
    return (
                      <form key={a.label} action={RUN[a.run]} onSubmit={(e) => { if (a.confirm) { e.preventDefault(); setAsking(a); } }}>
                        {Object.entries(a.fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
                        <button className={a.danger ? 'button ghost danger' : 'button ghost'}>{Icon && <Icon size={16} aria-hidden="true" />}{a.label}</button>
                      </form>
    );
  });

  // nothing to search yet, so no empty table and controls: say what goes here
  if (!rows.length) return <div className="blank"><p>{empty ?? `${noun[0].toUpperCase()}${noun.slice(1)}s will be listed here.`}</p>{create}</div>;

  return (
    <>
      <div className="toolbar">
        <input type="search" className="search" placeholder={prompt ?? `Search ${noun}s by name or ID…`} aria-label={`Search ${noun}s`} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        {filters.map((f) => (
          <select key={f.key} aria-label={f.label} value={chosen[f.key] ?? ''} onChange={(e) => { setChosen({ ...chosen, [f.key]: e.target.value }); setPage(0); }}>
            <option value="">{f.label}: all</option>
            {f.options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        ))}
        {filtered && <button type="button" className="button ghost" onClick={() => { setSearch(''); setChosen({}); setPage(0); }}>Clear filters</button>}
        {create}
      </div>
      <div className={rows.some((r) => r.menu) ? 'card table hasmenu' : 'card table'}>
        <table>
          <thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}<th>Actions</th></tr></thead>
          <tbody>
            {found.slice(current * SIZE, (current + 1) * SIZE).map((r) => (
              <tr key={r.key}>
                {r.cells.map((c, i) => (
                  <td key={i} data-label={columns[i]}>
                    {c.tone ? <span className={`badge ${c.tone}`}>{c.text}</span>
                      : c.thumb !== undefined ? (
                        <div className="who">
                          {c.thumb && <span className="thumb"><img src={c.thumb} alt="" /></span>}
                          <div><span className="primary">{c.text}</span><span className="secondary">{c.sub}</span></div>
                        </div>
                      ) : c.avatar !== undefined ? (
                        <div className="who">
                          {c.avatar ? <img src={c.avatar} alt="" /> : <i aria-hidden="true">{c.text[0].toUpperCase()}</i>}
                          <div><span className="primary">{c.text}</span><span className="secondary">{c.sub}</span></div>
                        </div>
                      ) : c.time !== undefined && c.text === undefined ? <span className="secondary when">{c.time ? <LocalTime seconds={c.time} /> : 'Not recorded'}</span>
                      : <><span className={c.wrap ? 'primary wrap' : 'primary'} title={c.wrap ? c.text : undefined}>{c.text}</span>{c.sub && <span className="secondary">{c.sub}</span>}{c.time && <span className="secondary when"><LocalTime seconds={c.time} /></span>}</>}
                  </td>
                ))}
                <td>
                  <div className="rowactions">
                    {r.onOpen && <button type="button" className="button ghost edit" onClick={r.onOpen}>Open</button>}
                    {r.href && <Link href={r.href} className="button ghost edit">Open</Link>}
                    {r.menu ? <RowMenu label={`Actions for ${r.cells[0].text}`} links={r.menu}>{forms(r)}</RowMenu> : forms(r)}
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
      {asking && (
        <ReasonDialog title={asking.confirm} confirmLabel={asking.label} danger={asking.danger} action={RUN[asking.run]}
          fields={asking.fields} askFor={asking.askFor && { name: 'reason', label: asking.askFor }} hint={asking.hint}
          onClose={() => setAsking(null)} />
      )}
    </>
  );
}
