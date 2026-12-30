import Link from 'next/link';
import { day } from '../lib/ownerData';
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
                <div><Link href={`/dashboard/report/${r.id}`}>{r.id}</Link><span className={`badge ${TONE[r.status]}`}>{LABEL[r.status] ?? r.status}</span></div>
                <small>{day(r.created)}, from {r.reporterName || r.reporter}</small>
                <p>{r.note ? `Decision: ${r.note}` : r.reason}</p>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="quiet">None. This is the only one.</p>}
    </section>
  );
}
