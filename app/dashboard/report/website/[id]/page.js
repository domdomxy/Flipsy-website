import Link from 'next/link';
import { notFound } from 'next/navigation';
import LocalTime from '../../../../../components/LocalTime';
import ShotGallery from '../../../../../components/ShotGallery';
import { discord } from '../../../../../lib/discord';
import { STATUS, shortId } from '../../../../../lib/issueStatus';
import { botOwner } from '../../../../../lib/owner';
import { redis } from '../../../../../lib/redis';

const NEXT = {
  open: 'Your report is waiting to be read.',
  review: 'The problem is being looked into. There is nothing else you need to do.',
  fixed: 'This was marked as fixed. If you still see it, send a new report.',
  dismissed: 'No change was made for this report.',
};

export async function generateMetadata({ params }) {
  return { title: `Report ${shortId((await params).id)}` };
}

// what the sender sees of a website report; the owner's private note stays on the owner page
export default async function Page({ params }) {
  const { id } = await params;
  const user = await discord('/users/@me');
  if (!user) notFound();
  const issues = ((await redis('LRANGE', 'siteissues', 0, -1)) ?? []).map((raw) => JSON.parse(raw));
  const issue = issues.find((i) => i.id === id && i.by === user.id);
  if (!issue) notFound();
  const shots = JSON.parse((await redis('GET', `issueimg:${id}`)) ?? '[]');
  const status = issue.status ?? 'open';
  const [label, tone] = STATUS[status];
  return (
    <>
      <Link className="backlink" href="/dashboard/report">Back to my reports</Link>
      <h1>{shortId(id)} <span className={`badge ${tone}`}>{label}</span></h1>
      <div className="ticket reportview">
        <article>
          <h2>What went wrong</h2>
          <p className="reason quote">{issue.text}</p>
          <h2>Screenshots</h2>
          {shots.length ? <ShotGallery shots={shots} /> : <p className="quiet">None attached.</p>}
          <div className="next"><b>What happens next</b><p>{NEXT[status]}</p></div>
        </article>
        <aside aria-label="Report details">
          <p className="sent"><span>Page</span>{issue.page || 'Not given'}</p>
          <p className="sent"><span>Sent</span><LocalTime seconds={Math.floor(issue.at / 1000)} /></p>
          {issue.device && <p className="sent"><span>Browser</span>{issue.device}</p>}
          {(await botOwner()) && <Link className="button ghost" href={`/dashboard/owner/issues/${id}`}>Manage this issue</Link>}
        </aside>
      </div>
    </>
  );
}
