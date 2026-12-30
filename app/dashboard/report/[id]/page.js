import Submit from '../../../../components/Submit';
import LocalTime from '../../../../components/LocalTime';
import InfoTip from '../../../../components/InfoTip';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Waiting } from '../../../../components/Editor';
import Decide from '../../../../components/Decide';
import Party from '../../../../components/Party';
import ReportHistory from '../../../../components/ReportHistory';
import { discord } from '../../../../lib/discord';
import { botOwner } from '../../../../lib/owner';
import { cancelReport } from '../../../../lib/actions';
import { redis } from '../../../../lib/redis';
import { LABEL, NEXT, TONE } from '../../../../lib/reports';

export async function generateMetadata({ params }) {
  return { title: `Report ${(await params).id}` };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const { sent } = await searchParams;
  const user = await discord('/users/@me');
  if (!user) notFound();
  const owner = await botOwner();
  const reports = JSON.parse((await redis('GET', 'owner:reports')) ?? '[]');
  const report = reports.find((r) => r.id === id);
  // only the owner and the person who sent it may see a report
  if (!report || (!owner && report.reporter !== user.id)) notFound();
  const [images, notice] = await Promise.all([redis('GET', `reportimg:${id}`), owner ? redis('GET', `ownernotice:${user.id}`) : null]);
  const shots = JSON.parse(images ?? '[]');
  return (
    <>
      <Link className="backlink" href={owner ? '/dashboard/owner/reports' : '/dashboard/report'}>Back to reports</Link>
      <h1>{id} <span className={`badge ${TONE[report.status]}`}>{LABEL[report.status] ?? report.status}</span><InfoTip text="Open: waiting to be read. In review: the bot owner is looking at it. Actioned or dismissed: a decision was made." /></h1>
      <Waiting sent={sent} notice={notice} />
      <div className="ticket reportview">
        <article>
          <h2>What happened</h2>
          <p className="reason quote">{report.reason}</p>
          <h2>Screenshots</h2>
          {shots.length ? <div className="shots full">{shots.map((s, i) => <img key={i} src={s} alt={`Screenshot ${i + 1}`} />)}</div> : <p className="quiet">None attached.</p>}
          {report.note && <><h2>Reason from the bot owner</h2><p className="reason quote owner">{report.note}</p></>}
          {!owner && NEXT[report.status] && (
            <div className="next" role="status"><b>What happens next</b><p>{NEXT[report.status]}</p></div>
          )}
          {!owner && report.status === 'open' && (
            <form action={cancelReport} className="cancelreport">
              <input type="hidden" name="id" value={id} />
              <Submit className="button ghost danger">Cancel report</Submit>
            </form>
          )}
          {owner && ['open', 'review'].includes(report.status) && <Decide id={id} kind={report.kind} status={report.status} />}
        </article>
        <aside aria-label="People involved and report history">
          {owner && <Party role="Reporter" name={report.reporterName} ids={[['ID', report.reporter]]} />}
          <Party role={`Reported ${report.kind}`} name={report.targetName} server={report.kind === 'server'} reported
            ids={[['ID', report.target], ...(report.server ? [['Server', report.server]] : [])]} />
          <p className="sent"><span>Sent</span><LocalTime seconds={report.created} /></p>
          {/* other people's reports: the owner only */}
          {owner && <ReportHistory report={report} reports={reports} />}
        </aside>
      </div>
    </>
  );
}
