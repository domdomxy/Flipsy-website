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
  const people = [
    ...(owner ? [['Reporter', [['Username', report.reporterName || 'Unknown'], ['ID', report.reporter]]]] : []),
    [report.kind === 'server' ? 'Reported server' : 'Reported user', [
      [report.kind === 'server' ? 'Name' : 'Username', report.targetName || 'Unknown'], ['ID', report.target],
      ...(report.server ? [['Server ID', report.server]] : []),
    ]],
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
          {report.note && <><h2>Reason from the bot owner</h2><p className="reason">{report.note}</p></>}
          {owner && report.status === 'open' && <Decide id={id} kind={report.kind} />}
        </article>
        <aside>
          {people.map(([title, rows]) => (
            <section key={title} className="person">
              <h2>{title}</h2>
              {rows.map(([k, v]) => <p key={k}><span>{k} :</span> {v}</p>)}
            </section>
          ))}
          <p className="quiet">Sent {day(report.created)}</p>
        </aside>
      </div>
    </>
  );
}
