import { Waiting } from '../../../components/Editor';
import OwnerTable from '../../../components/OwnerTable';
import Screenshots from '../../../components/Screenshots';
import { FILTERS, reportRow } from '../../../lib/reports';
import { sendReport } from '../../../lib/actions';
import { discord } from '../../../lib/discord';
import { redis } from '../../../lib/redis';

export const metadata = { title: 'Report' };

export default async function Page({ searchParams }) {
  const { type, target, server, sent, wait } = await searchParams;
  const user = await discord('/users/@me');
  if (!user) return <main><h1>Report</h1><p>Log in with Discord to send a report.</p><a className="button" href="/api/login">Log in</a></main>;
  const [notice, all] = await Promise.all([redis('GET', `reportnotice:${user.id}`), redis('GET', 'owner:reports')]);
  const mine = JSON.parse(all ?? '[]').filter((r) => r.reporter === user.id).map((r) => reportRow(r));
  return (
    <>
      <h1>Report</h1>
      <p>Tell the bot owner about a user or server. The owner sees your name and ID. The person you report does not.</p>
      <Waiting sent={sent} notice={notice} />
      {wait && <p className="card ownernote">Please wait a minute between reports.</p>}
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      <form action={sendReport} className="card editor">
        <label>What are you reporting?<select name="kind" defaultValue={type === 'server' ? 'server' : 'user'}><option value="user">A user</option><option value="server">A server</option></select></label>
        <label>ID of the user or server<input name="target" defaultValue={target} pattern="[0-9]{15,20}" required /></label>
        <label>Server where it happened (users only, optional)<input name="server" defaultValue={server} pattern="[0-9]{15,20}" /></label>
        <label>What happened?<textarea name="reason" rows={5} minLength={10} maxLength={1000} required /></label>
        <Screenshots />
        <p className="actions"><button className="button">Send report</button></p>
      </form>
      <h2>My reports</h2>
      <OwnerTable noun="report" columns={['Report', 'Reported', 'Status']} rows={mine} filters={FILTERS} />
    </>
  );
}
