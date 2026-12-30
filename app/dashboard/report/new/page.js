import InfoTip from '../../../../components/InfoTip';
import Link from 'next/link';
import Screenshots from '../../../../components/Screenshots';
import { sendReport } from '../../../../lib/actions';
import { discord } from '../../../../lib/discord';

export const metadata = { title: 'New report' };

const HELP = 'In Discord, turn on Developer Mode, then right-click and choose Copy ID.';

export default async function Page({ searchParams }) {
  const { type, target, server } = await searchParams;
  if (!(await discord('/users/@me'))) return <main><h1>New report</h1><p>Log in with Discord to send a report.</p><a className="button" href="/api/login">Log in</a></main>;
  return (
    <div className="reportpage">
      <Link href="/dashboard/report" className="backlink">Back to my reports</Link>
      <h1>New report</h1>
      <p>The bot owner sees your name and ID. The person you report doesn’t.</p>
      <form action={sendReport} className="reportform">
        <div className="reportfields">
        <fieldset className="segmented">
          <legend>What are you reporting?<InfoTip text="To copy an ID, turn on Developer Mode in Discord, then right-click and choose Copy ID." /></legend>
          <label><input type="radio" name="kind" value="user" defaultChecked={type !== 'server'} />A user</label>
          <label><input type="radio" name="kind" value="server" defaultChecked={type === 'server'} />A server</label>
        </fieldset>
        <label>Their ID<input name="target" defaultValue={target} inputMode="numeric" pattern="[0-9]{15,20}" required /><small>{HELP}</small></label>
        <label className="whereid">Server ID where it happened (optional)<input name="server" defaultValue={server} inputMode="numeric" pattern="[0-9]{15,20}" /></label>
        </div>
        <div className="reportfields">
        <label>What happened?<textarea name="reason" rows={8} minLength={10} maxLength={1000} required /><small>Say what they did and when. 10 to 1,000 characters.</small></label>
        <Screenshots />
        </div>
        <div className="formend"><button className="button">Send report</button><Link href="/dashboard/report" className="button ghost">Cancel</Link></div>
      </form>
    </div>
  );
}
