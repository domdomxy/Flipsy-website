import Toast from '../../../components/Toast';
import { Waiting } from '../../../components/Editor';
import { redirect } from 'next/navigation';
import OwnerTable from '../../../components/OwnerTable';
import { FILTERS, reportRow } from '../../../lib/reports';
import { discord } from '../../../lib/discord';
import { redis } from '../../../lib/redis';

export const metadata = { title: 'Report' };

export default async function Page({ searchParams }) {
  const query = await searchParams;
  const { sent, wait, t } = await searchParams;
  if (query.target || query.type) redirect(`/dashboard/report/new?${new URLSearchParams(query)}`);
  const user = await discord('/users/@me');
  if (!user) return <main><h1>Report</h1><p>Log in with Discord to send a report.</p><a className="button" href="/api/login">Log in</a></main>;
  const [notice, all] = await Promise.all([redis('GET', `reportnotice:${user.id}`), redis('GET', 'owner:reports')]);
  const mine = JSON.parse(all ?? '[]').filter((r) => r.reporter === user.id).map((r) => reportRow(r));
  return (
    <>
      <h1>My reports</h1>
      <p>Track what you’ve sent to Flipsy’s moderators.</p>
      <Waiting sent={sent} notice={notice} />
      {wait && <Toast key={t} kind="error" text="Please wait a minute between reports." clear={['wait', 't']} />}
      <OwnerTable noun="report" columns={['Report', 'Reported', 'Status']} rows={mine} filters={FILTERS}
        newHref="/dashboard/report/new" newLabel="New report" empty="Reports you send appear here with their status." />
    </>
  );
}
