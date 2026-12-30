import InfoTip from '../../../components/InfoTip';
import { Waiting } from '../../../components/Editor';
import OwnerTable from '../../../components/OwnerTable';
import { openReports, ownerData } from '../../../lib/ownerData';

export const metadata = { title: 'All servers' };

export default async function Page({ searchParams }) {
  const { sent } = await searchParams;
  const { notice, data: [servers, reports] } = await ownerData('servers', 'reports');
  const rows = servers.sort((a, b) => b.members - a.members).map((s) => {
    const open = openReports(reports, s.id);
    const action = (label, act, confirm, askFor) => ({ run: 'server', label, fields: { guild: s.id, do: act }, confirm, askFor, danger: !!confirm });
    return {
      key: s.id,
      find: `${s.name} ${s.id} ${s.owner} ${s.ownerId}`,
      tags: { size: s.members < 50 ? 'small' : s.members < 500 ? 'medium' : 'large', reports: open ? 'yes' : 'no' },
      cells: [{ text: s.name, sub: s.id, avatar: s.icon ?? '' }, { text: s.members.toLocaleString('en-US'), sub: `${s.bots} bots` }, { text: s.owner, sub: s.ownerId },
        { time: s.joined }, { text: open ? `${open} open` : 'None', tone: open ? 'warn' : 'good' }],
      menu: [{ href: `/dashboard/owner/reports?q=${s.id}`, label: 'View reports' }],
      actions: [action('Invite', 'invite'), action('Leave', 'leave', `Leave ${s.name}?`), action('Blacklist', 'blacklist', `Leave ${s.name} and blacklist it?`, 'Reason shown to the server')],
    };
  });
  return (
    <>
      <h1>All servers<InfoTip text="Use the three dots on a row to see reports, invite, leave or blacklist." /></h1>
      <p>Every server Flipsy is in.</p>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      <dl className="summary">
        <div><dt>Servers</dt><dd>{servers.length.toLocaleString('en-US')}</dd></div>
        <div><dt>Members</dt><dd>{servers.reduce((n, s) => n + s.members, 0).toLocaleString('en-US')}</dd></div>
        <div><dt>Open reports on servers</dt><dd>{servers.reduce((n, s) => n + openReports(reports, s.id), 0)}</dd></div>
      </dl>
      <OwnerTable filters={[{ key: 'size', label: 'Size', options: [['small', 'Under 50'], ['medium', '50 to 499'], ['large', '500 or more']] }, { key: 'reports', label: 'Open reports', options: [['yes', 'Has reports'], ['no', 'None']] }]} noun="server" columns={['Server', 'Members', 'Owner', 'Joined', 'Reports']} rows={rows} />
    </>
  );
}
