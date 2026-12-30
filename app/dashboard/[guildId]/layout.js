import { adminGuild, discord, myGuilds } from '../../../lib/discord';
import Blocked from '../../../components/Blocked';
import { blocked } from '../../../lib/blocked';

export default async function ServerLayout({ children, params }) {
  const { guildId } = await params;
  if (await adminGuild(guildId)) return children;
  const entry = await blocked(guildId);
  // the reason is only for people who were in that server
  const mine = entry && (await myGuilds())?.some((g) => g.id === guildId);
  if (entry) {
    return (
      <Blocked title="This server is blacklisted" text="Flipsy can’t be used or added here." reason={mine && entry.reason}>
        <a className="button ghost" href="/dashboard">Back to servers</a>
      </Blocked>
    );
  }
  // a failed server list is not the same as having no permission
  const signedIn = (await myGuilds()) && await discord('/users/@me');

  return (
    <section className="empty">
      <h1>{signedIn ? 'No access' : 'Sign in to continue'}</h1>
      <p>{signedIn ? 'You need to be an administrator of this server.' : 'Your session has ended or Discord is busy. Wait a few seconds and refresh.'}</p>
      <div className="actions">
        {!signedIn && <a className="button" href="/api/login">Sign in with Discord</a>}
        <a className={signedIn ? 'button' : 'button ghost'} href="/dashboard">Back to servers</a>
      </div>
    </section>
  );
}
