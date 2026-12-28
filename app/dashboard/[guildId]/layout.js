import SideNav from '../../../components/SideNav';
import ThemeToggle from '../../../components/ThemeToggle';
import { adminGuild, discord } from '../../../lib/discord';

export default async function ServerLayout({ children, params }) {
  const { guildId } = await params;
  const guild = await adminGuild(guildId);
  if (!guild) return <main><h2>No access</h2><p>You need to be an administrator of this server. <a href="/dashboard">Back to servers</a></p></main>;
  const user = await discord('/users/@me');

  return (
    <div className="shell">
      <aside>
        <a href="/" className="brand"><img src="/logo.png" alt="" className="avatar" />Flipsy</a>
        <strong>{guild.name}</strong>
        <SideNav id={guildId} />
        <div className="account">
          <ThemeToggle />
          <span>{user?.global_name || user?.username}</span>
          <a href="/api/logout">Sign out</a>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
