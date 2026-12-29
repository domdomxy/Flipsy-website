import { Waiting } from '../../../components/Editor';
import OwnerTable from '../../../components/OwnerTable';
import { day, openReports, ownerData } from '../../../lib/ownerData';

export const metadata = { title: 'All servers' };

export default async function Page({ searchParams }) {
  const { sent } = await searchParams;
  const { notice, data: [servers, reports] } = await ownerData('servers', 'reports');
  const rows = servers.sort((a, b) => b.members - a.members).map((s) => {
    const open = openReports(reports, s.id);
    const action = (label, act, confirm) => ({ run: 'server', label, fields: { guild: s.id, do: act }, confirm, danger: !!confirm });
    return {
      key: s.id,
      find: `${s.name} ${s.id} ${s.owner} ${s.ownerId}`,
      cells: [{ text: s.name, sub: s.id }, { text: s.members.toLocaleString('en-US'), sub: `${s.bots} bots` }, { text: s.owner, sub: s.ownerId },
        { text: day(s.joined) }, { text: open ? `${open} open` : 'None', tone: open ? 'warn' : 'good' }],
      actions: [action('Invite', 'invite'), action('Leave', 'leave', `Leave ${s.name}?`), action('Blacklist', 'blacklist', `Leave ${s.name} and blacklist it?`)],
    };
  });
  return (
    <>
      <h1>All servers</h1>
      <p>Every server Flipsy is in.</p>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      <OwnerTable noun="server" columns={['Server', 'Members', 'Owner', 'Joined', 'Reports']} rows={rows} />
    </>
  );
}
