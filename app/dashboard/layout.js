import Sidebar from '../../components/Sidebar';
import { discord } from '../../lib/discord';
import { botOwner } from '../../lib/owner';
import { servers } from '../../lib/servers';

export default async function DashboardLayout({ children }) {
  const user = await discord('/users/@me');
  const list = user ? await servers() : null;
  if (!list) return children;

  return (
    <div className="shell">
      <Sidebar owner={!!(await botOwner())} user={user} servers={list.filter((s) => s.hasBot)} />
      <main>{children}</main>
    </div>
  );
}
