import { adminGuild, discord, myGuilds } from '../../../lib/discord';

export default async function ServerLayout({ children, params }) {
  const { guildId } = await params;
  if (await adminGuild(guildId)) return children;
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
