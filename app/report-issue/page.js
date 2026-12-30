import Submit from '../../components/Submit';
import { me } from '../../lib/discord';
import { sendIssue } from '../../lib/issues';

export const metadata = { title: 'Report a website problem' };

export default async function Page({ searchParams }) {
  const { sent, wait, short } = await searchParams;
  const user = await me();
  return (
    <main className="issue">
      <h1>Report a website problem</h1>
      <p>Something broken, confusing or ugly on this site? Only the bot owner reads these.</p>
      {sent && <p className="card" role="status">Sent. Thanks for pointing it out.</p>}
      {wait && <p className="card" role="alert">Wait a minute before sending another one.</p>}
      {short && <p className="card" role="alert">Describe the problem in at least 10 characters.</p>}
      {!user ? <a className="button" href="/api/login">Sign in with Discord to send a report</a> : (
        <form action={sendIssue} className="editor">
          <label>Which page? (optional)<input name="page" maxLength={200} placeholder="Rank backgrounds, home page…" /></label>
          <label>What went wrong?<textarea name="text" rows={7} minLength={10} maxLength={1000} required /></label>
          <p className="actions"><Submit className="button">Send report</Submit></p>
        </form>
      )}
    </main>
  );
}
