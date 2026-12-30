import { removeIssue } from '../../../../lib/issues';
import { botOwner } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';

export const metadata = { title: 'Website issues' };

export default async function Page() {
  if (!(await botOwner())) return <p>Only the bot owner can see this page.</p>;
  const issues = ((await redis('LRANGE', 'siteissues', 0, -1)) ?? []).map((raw) => JSON.parse(raw));
  return (
    <>
      <h1>Website issues</h1>
      {issues.length === 0 && <p>No website problems reported.</p>}
      {issues.map((i) => (
        <article key={i.id} className="card issuecard">
          <b>{i.page || 'No page given'}</b>
          <p>{i.text}</p>
          <small>{i.name} ({i.by}), {new Date(i.at).toLocaleDateString('en-GB', { dateStyle: 'medium' })}</small>
          <form action={removeIssue}><input type="hidden" name="id" value={i.id} /><button className="button ghost">Delete</button></form>
        </article>
      ))}
    </>
  );
}
