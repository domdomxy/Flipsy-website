import Link from 'next/link';
import LocalTime from './LocalTime';
import { LABEL, TONE } from '../lib/reports';

// Every other report about the same user or server, newest first
export default function ReportHistory({ report, reports }) {
  const others = reports.filter((r) => r.id !== report.id && r.kind === report.kind && r.target === report.target);
  const actioned = others.filter((r) => r.status === 'actioned').length;
  return (
    <section className="history">
      <h2>Other reports about this {report.kind}</h2>
      {others.length ? (
        <>
          <p className="quiet">{others.length} {others.length === 1 ? 'report' : 'reports'}, {actioned} actioned</p>
          <ul>
            {others.map((r) => (
              <li key={r.id}>
                <Link href={`/dashboard/report/${r.id}`}>
                  <span className="top"><b>{r.id}</b><span className={`badge ${TONE[r.status]}`}>{LABEL[r.status] ?? r.status}</span></span>
                  <span className="what">{r.note ? `Decision: ${r.note}` : r.reason}</span>
                  <small><LocalTime seconds={r.created} />, from {r.reporterName || r.reporter}</small>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="quiet">None. This is the only one.</p>}
    </section>
  );
}
