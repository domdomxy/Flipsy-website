import Toast from '../../components/Toast';
import Screenshots from '../../components/Screenshots';
import Submit from '../../components/Submit';
import { me } from '../../lib/discord';
import { sendIssue } from '../../lib/issues';

export const metadata = { title: 'Report a website problem' };

const PAGES = ['Home page', 'Commands list', 'Dashboard', 'Tags', 'Triggers', 'Welcome messages', 'Moderation', 'Tickets', 'Rank backgrounds', 'Leaderboard backgrounds', 'Reminders'];

export default async function Page({ searchParams }) {
  const { sent, wait, short, t } = await searchParams;
  const user = await me();
  return (
    <main className="issue">
      <h1>Report a website problem</h1>
      <p>Something broken, confusing or ugly on this site? Only the bot owner reads these.</p>
      {sent && <Toast key={t} title="Report sent" text="Thanks for pointing it out." clear={['sent', 't']} />}
      {wait && <Toast key={t} kind="error" text="Wait a minute before sending another one." clear={['wait', 't']} />}
      {short && <Toast key={t} kind="error" text="Describe the problem in at least 10 characters." clear={['short', 't']} />}
      {!user ? <a className="button" href="/api/login">Sign in with Discord to send a report</a> : (
        <form action={sendIssue} className="reportform">
          <div className="reportfields issuefields">
            <label>Which page? (optional)
              <input name="page" maxLength={200} list="pages" placeholder="Rank backgrounds, home page…" />
            </label>
            <datalist id="pages">{PAGES.map((p) => <option key={p} value={p} />)}</datalist>
            <label className="grow">What went wrong?
              <textarea name="text" rows={10} minLength={10} maxLength={1000} required />
              <small>What you did, what you expected and what happened instead. 10 to 1,000 characters.</small>
            </label>
          </div>
          <div className="reportfields">
            <Screenshots />
            <p><small>Your browser and operating system are sent with the report.</small></p>
          </div>
          <div className="formend"><Submit className="button">Send report</Submit></div>
        </form>
      )}
    </main>
  );
}
