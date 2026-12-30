import Link from 'next/link';
import InfoTip from '../../../../components/InfoTip';
import { Waiting } from '../../../../components/Editor';
import OwnerTable from '../../../../components/OwnerTable';
import { notFound } from 'next/navigation';
import { reviewer, visibleTo } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';
import { FILTERS, reportRow } from '../../../../lib/reports';

export const metadata = { title: 'Reports' };

export default async function Page({ searchParams }) {
  const { sent, q, about } = await searchParams;
  const staff = await reviewer();
  if (!staff) notFound();
  const [notice, all] = await Promise.all([redis('GET', `ownernotice:${staff.id}`), redis('GET', 'owner:reports')]);
  const reports = visibleTo(JSON.parse(all ?? '[]'), staff);
  // about: only reports made against this user or server, for its history
  const shown = about ? reports.filter((r) => r.target === about) : reports;
  const rows = shown.map((r) => reportRow(r, [{ text: r.reporterName || 'Unknown', sub: r.reporter }]));
  return (
    <>
      <h1>Reports<InfoTip text="Everything sent from the Report page." /></h1>
      {about
        ? <p>Report history for <b>{shown[0]?.targetName || about}</b>. <Link href="/dashboard/owner/reports">Show all reports</Link></p>
        : <p>Open a report to see its details. Search by report ID, user ID or server ID.</p>}
      <Waiting sent={sent} notice={notice} />
      <OwnerTable key={`${q ?? ''}:${about ?? ''}`} empty={about ? 'No reports about them.' : undefined} initial={q ?? ''} noun="report" columns={['Report', 'Reported', 'Reporter', 'Status']} rows={rows} filters={FILTERS} />
    </>
  );
}
