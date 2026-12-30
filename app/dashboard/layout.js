import Sidebar from '../../components/Sidebar';
import { discord } from '../../lib/discord';
import { reviewer } from '../../lib/owner';
import { servers } from '../../lib/servers';

export default async function DashboardLayout({ children }) {
  const user = await discord('/users/@me');
  const list = user ? await servers() : null;
  if (!list) return children;

  const staff = await reviewer();

  return (
    <div className="shell">
      <Sidebar owner={!!staff?.owner} moderator={!!staff} user={user} servers={list.filter((s) => s.hasBot)} />
      <main>{children}</main>
    </div>
  );
}
