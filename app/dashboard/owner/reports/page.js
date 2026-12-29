import { Waiting } from '../../../../components/Editor';
import OwnerTable from '../../../../components/OwnerTable';
import { day, ownerData } from '../../../../lib/ownerData';

export const metadata = { title: 'Reports' };
const TONE = { open: 'warn', actioned: 'good', dismissed: 'plain' };

export default async function Page({ searchParams }) {
  const { sent } = await searchParams;
  const { notice, data: [reports] } = await ownerData('reports');
  const rows = reports.map((r) => {
    const action = (label, act, confirm) => ({ run: 'report', label, fields: { id: r.id, do: act }, confirm, danger: act !== 'dismiss' });
    return {
      key: r.id,
      find: [r.id, r.target, r.targetName, r.server, r.reporter, r.reporterName].join(' '),
      cells: [{ text: r.id, sub: day(r.created) }, { text: r.targetName || `Unknown ${r.kind}`, sub: `${r.kind} ${r.target}${r.server ? `, in server ${r.server}` : ''}` },
        { text: r.reason }, { text: r.reporterName || 'Unknown', sub: r.reporter }, { text: r.status, tone: TONE[r.status] }],
      actions: r.status === 'open' ? [action('Blacklist', 'blacklist', `Blacklist this ${r.kind}?`), action('Dismiss', 'dismiss'),
        action('Block reporter', 'reporter', 'Blacklist the reporter and dismiss this report?')] : [],
    };
  });
  return (
    <>
      <h1>Reports</h1>
      <p>Search by report ID, user ID or server ID.</p>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      <OwnerTable noun="report" columns={['Report', 'Reported', 'What happened', 'Reporter', 'Status']} rows={rows} />
    </>
  );
}
