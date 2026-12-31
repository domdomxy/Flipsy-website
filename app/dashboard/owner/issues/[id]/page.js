import Toast from '../../../../../components/Toast';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import InfoTip from '../../../../../components/InfoTip';
import LocalTime from '../../../../../components/LocalTime';
import Party from '../../../../../components/Party';
import ShotGallery from '../../../../../components/ShotGallery';
import { issueDo } from '../../../../../lib/issues';
import { MOVES, STATUS, shortId } from '../../../../../lib/issueStatus';
import { botOwner } from '../../../../../lib/owner';
import { redis } from '../../../../../lib/redis';

export async function generateMetadata({ params }) {
  return { title: `Issue ${shortId((await params).id)}` };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const { done, short } = await searchParams;
  if (!(await botOwner())) notFound();
  const issues = ((await redis('LRANGE', 'siteissues', 0, -1)) ?? []).map((raw) => JSON.parse(raw));
  const issue = issues.find((i) => i.id === id);
  if (!issue) notFound();
  const shots = JSON.parse((await redis('GET', `issueimg:${id}`)) ?? '[]');
  const status = issue.status ?? 'open';
  const [label, tone] = STATUS[status];
  const others = issues.filter((i) => i.by === issue.by && i.id !== id);
  return (
    <>
      <Link className="backlink" href="/dashboard/owner/issues">Back to website issues</Link>
      {done && <Toast key={done} text="Issue updated." clear={['done']} />}
      {short && <Toast key={short} kind="error" text="Write a note of at least 3 characters." clear={['short']} />}
      <h1>{shortId(id)} <span className={`badge ${tone}`}>{label}</span><InfoTip text="Open: not looked at yet. In review: being worked on. Fixed or dismissed: closed." /></h1>
      <div className="ticket reportview">
        <article>
          <h2>What went wrong</h2>
          <p className="reason quote">{issue.text}</p>
          <h2>Screenshots</h2>
          {shots.length ? <ShotGallery shots={shots} /> : <p className="quiet">None attached.</p>}
          <form className="decide">
            {/* not name="id": that hides the form's own id and the clicked button's value gets lost */}
            <input type="hidden" name="issue" value={id} />
            {issue.note && <p className="lastnote"><span>Last note</span>{issue.note}</p>}
            {/* a fresh, empty box after every change of status */}
            <label key={status}>Your note
              <textarea name="note" rows={3} required minLength={3} maxLength={500} />
              <small>Required to change the status. Only you can see this.</small>
            </label>
            <div>
              {MOVES[status].includes('fixed') && <button className="button" formAction={issueDo.bind(null, 'fixed')}>Mark as fixed</button>}
              {MOVES[status].includes('dismissed') && <button className="button ghost" formAction={issueDo.bind(null, 'dismissed')}>Dismiss issue</button>}
              {MOVES[status].includes('open') && <button className="button" formAction={issueDo.bind(null, 'open')}>Reopen</button>}
              <button className="button ghost danger" formAction={issueDo.bind(null, 'delete')} formNoValidate>Delete issue</button>
              {MOVES[status].includes('review') && <button className="button ghost reviewstart" formAction={issueDo.bind(null, 'review')}>Start review</button>}
            </div>
          </form>
        </article>
        <aside aria-label="Reporter and issue details">
          <Party role="Reporter" name={issue.name} ids={[['ID', issue.by]]} />
          <p className="sent"><span>Page</span>{issue.page || 'Not given'}</p>
          <p className="sent"><span>Sent</span><LocalTime seconds={Math.floor(issue.at / 1000)} /></p>
          {issue.device && <p className="sent"><span>Browser</span>{issue.device}</p>}
          <section className="history">
            <h2>Other issues from this person</h2>
            {others.length ? (
              <ul>
                {others.map((i) => (
                  <li key={i.id}>
                    <Link href={`/dashboard/owner/issues/${i.id}`}>
                      <span className="top"><b>{shortId(i.id)}</b><span className={`badge ${STATUS[i.status ?? 'open'][1]}`}>{STATUS[i.status ?? 'open'][0]}</span></span>
                      <span className="what">{i.text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="quiet">None. This is the only one.</p>}
          </section>
        </aside>
      </div>
    </>
  );
}
