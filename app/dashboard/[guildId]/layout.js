import { adminGuild, discord } from '../../../lib/discord';

export default async function ServerLayout({ children, params }) {
  const { guildId } = await params;
  if (await adminGuild(guildId)) return children;
  const signedIn = await discord('/users/@me');

  return (
    <section className="empty">
      <h1>{signedIn ? 'No access' : 'Sign in to continue'}</h1>
      <p>{signedIn ? 'You need to be an administrator of this server.' : 'Your session has ended or Discord didn’t respond.'}</p>
      <div className="actions">
        {!signedIn && <a className="button" href="/api/login">Sign in with Discord</a>}
        <a className={signedIn ? 'button' : 'button ghost'} href="/dashboard">Back to servers</a>
      </div>
    </section>
  );
}
