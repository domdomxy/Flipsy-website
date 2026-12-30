import Submit from '../../../../components/Submit';
import LocalTime from '../../../../components/LocalTime';
import InfoTip from '../../../../components/InfoTip';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Waiting } from '../../../../components/Editor';
import Decide from '../../../../components/Decide';
import Party from '../../../../components/Party';
import ShotGallery from '../../../../components/ShotGallery';
import ReportHistory from '../../../../components/ReportHistory';
import { discord } from '../../../../lib/discord';
import { reviewer, visibleTo } from '../../../../lib/owner';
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
  const staff = await reviewer();
  const reports = JSON.parse((await redis('GET', 'owner:reports')) ?? '[]');
  const report = reports.find((r) => r.id === id);
  if (!report) notFound();
  const mine = report.reporter === user.id;
  const mod = staff && visibleTo([report], staff).length > 0;
  // only moderators and the person who sent it may see a report
  if (!mod && !mine) notFound();
  const [images, notice] = await Promise.all([redis('GET', `reportimg:${id}`), mod ? redis('GET', `ownernotice:${user.id}`) : null]);
  const shots = JSON.parse(images ?? '[]');
  return (
    <>
      <Link className="backlink" href={mod ? '/dashboard/owner/reports' : '/dashboard/report'}>Back to reports</Link>
      <h1>{id} <span className={`badge ${TONE[report.status]}`}>{LABEL[report.status] ?? report.status}</span><InfoTip text="Open: waiting to be read. In review: a moderator is looking at it. Actioned or dismissed: a decision was made." /></h1>
      <Waiting sent={sent} notice={notice} />
      <div className="ticket reportview">
        <article>
          <h2>What happened</h2>
          <p className="reason quote">{report.reason}</p>
          <h2>Screenshots</h2>
          {shots.length ? <ShotGallery shots={shots} /> : <p className="quiet">None attached.</p>}
          {report.note && <><h2>{mod ? 'Reason sent to the reporter' : 'Reason for the decision'}</h2><p className="reason quote owner">{report.note}</p></>}
          {/* never shown to the reporter */}
          {mod && (staff.owner || !mine) && report.targetReason && (
            <><h2>Reason sent to the {report.status === 'blocked' ? 'reporter in the blacklist notice' : `reported ${report.kind}`}</h2><p className="reason quote">{report.targetReason}</p></>
          )}
          {mine && NEXT[report.status] && (
            <div className="next" role="status"><b>What happens next</b><p>{NEXT[report.status]}</p></div>
          )}
          {mine && report.status === 'open' && (
            <form action={cancelReport} className="cancelreport">
              <input type="hidden" name="id" value={id} />
              <Submit className="button ghost danger">Cancel report</Submit>
            </form>
          )}
          {mod && (staff.owner || !mine) && ['open', 'review'].includes(report.status) && <Decide id={id} kind={report.kind} status={report.status} />}
        </article>
        <aside aria-label="People involved and report history">
          {mod && <Party role="Reporter" name={report.reporterName} ids={[['ID', report.reporter]]} />}
          <Party role={`Reported ${report.kind}`} name={report.targetName} server={report.kind === 'server'} reported
            ids={[['ID', report.target], ...(report.server ? [['Server', report.server]] : [])]} />
          <p className="sent"><span>Sent</span><LocalTime seconds={report.created} /></p>
          {/* other people's reports: moderators only */}
          {mod && <ReportHistory report={report} reports={visibleTo(reports, staff)} />}
        </aside>
      </div>
    </>
  );
}
