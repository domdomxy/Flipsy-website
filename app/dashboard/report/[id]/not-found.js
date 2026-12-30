import Link from 'next/link';
import { discord } from '../../../../lib/discord';

// Report links are posted publicly, so explain why most people can't open them
export default async function NotFound() {
  const user = await discord('/users/@me');
  const body = (
    <>
      <h1>You can’t open this report</h1>
      <p>Only the person who sent it and the bot owner can see it. It may also have been cancelled.</p>
      {user
        ? <Link className="button" href="/dashboard/report">Go to my reports</Link>
        : <><p>If it’s yours, log in and then open the link again.</p><a className="button" href="/api/login">Log in with Discord</a></>}
    </>
  );
  // signed-in pages already sit inside the dashboard's <main>
  return user ? body : <main>{body}</main>;
}
