import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Waiting } from '../../../../components/Editor';
import Decide from '../../../../components/Decide';
import { discord } from '../../../../lib/discord';
import { botOwner } from '../../../../lib/owner';
import { day } from '../../../../lib/ownerData';
import { redis } from '../../../../lib/redis';
import { TONE } from '../../../../lib/reports';

export async function generateMetadata({ params }) {
  return { title: `Report ${(await params).id}` };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const { sent } = await searchParams;
  const user = await discord('/users/@me');
  if (!user) notFound();
  const owner = await botOwner();
  const report = JSON.parse((await redis('GET', 'owner:reports')) ?? '[]').find((r) => r.id === id);
  // only the owner and the person who sent it may see a report
  if (!report || (!owner && report.reporter !== user.id)) notFound();
  const [images, notice] = await Promise.all([redis('GET', `reportimg:${id}`), owner ? redis('GET', `ownernotice:${user.id}`) : null]);
  const shots = JSON.parse(images ?? '[]');
  const facts = [
    ['Reported', `${report.targetName || `Unknown ${report.kind}`} (${report.kind} ${report.target})`],
    ...(report.server ? [['Server', report.server]] : []),
    ...(owner ? [['Reporter', `${report.reporterName || 'Unknown'} (${report.reporter})`]] : []),
    ['Sent', day(report.created)],
  ];
  return (
    <>
      <Link className="backlink" href={owner ? '/dashboard/owner/reports' : '/dashboard/report'}>Back to reports</Link>
      <h1>{id} <span className={`badge ${TONE[report.status]}`}>{report.status}</span></h1>
      <Waiting sent={sent} notice={notice} />
      <div className="ticket">
        <article>
          <h2>What happened</h2>
          <p className="reason">{report.reason}</p>
          <h2>Screenshots</h2>
          {shots.length ? <div className="shots full">{shots.map((s, i) => <img key={i} src={s} alt={`Screenshot ${i + 1}`} />)}</div> : <p className="quiet">None attached.</p>}
        </article>
        <aside>
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {owner && report.status === 'open' && (
            <div className="decide">
              <Decide id={id} value="blacklist" label={`Blacklist ${report.kind}`} style="" confirm={`Blacklist this ${report.kind}?`} />
              <Decide id={id} value="dismiss" label="Dismiss report" style="ghost" />
              <Decide id={id} value="reporter" label="Block reporter" style="ghost danger" confirm="Blacklist the reporter and dismiss this report?" />
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
