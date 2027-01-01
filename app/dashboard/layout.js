import Sidebar from '../../components/Sidebar';
import Blocked from '../../components/Blocked';
import { blocked } from '../../lib/blocked';
import { discord } from '../../lib/discord';
import { reviewer, shopStaff } from '../../lib/owner';
import { servers } from '../../lib/servers';

export default async function DashboardLayout({ children }) {
  const user = await discord('/users/@me');
  const entry = user && await blocked(user.id);
  // nothing else in the dashboard is drawn for a blacklisted user
  if (entry) {
    return (
      <main>
        <Blocked status="Account blacklisted" title="You can’t use Flipsy" text="Bot commands and this dashboard are turned off for your account." entry={entry} idLabel="Your ID">
          <a className="button ghost" href="/api/logout">Sign out</a>
        </Blocked>
      </main>
    );
  }
  const list = user ? await servers() : null;
  if (!list) return children;

  const staff = await reviewer();
  const shop = !!(await shopStaff());

  return (
    <div className="shell">
      <Sidebar shop={shop} owner={!!staff?.owner} moderator={!!staff} user={user} servers={list.filter((s) => s.hasBot)} />
      <main>{children}</main>
    </div>
  );
}
