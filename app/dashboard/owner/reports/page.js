import InfoTip from '../../../../components/InfoTip';
import { Waiting } from '../../../../components/Editor';
import OwnerTable from '../../../../components/OwnerTable';
import { ownerData } from '../../../../lib/ownerData';
import { FILTERS, reportRow } from '../../../../lib/reports';

export const metadata = { title: 'Reports' };

export default async function Page({ searchParams }) {
  const { sent, q } = await searchParams;
  const { notice, data: [reports] } = await ownerData('reports');
  const rows = reports.map((r) => reportRow(r, [{ text: r.reporterName || 'Unknown', sub: r.reporter }]));
  return (
    <>
      <h1>Reports<InfoTip text="Everything sent to you from the Report page." /></h1>
      <p>Open a report to see its details. Search by report ID, user ID or server ID.</p>
      <Waiting sent={sent} notice={notice} />
      <OwnerTable key={q ?? ''} initial={q ?? ''} noun="report" columns={['Report', 'Reported', 'Reporter', 'Status']} rows={rows} filters={FILTERS} />
    </>
  );
}
