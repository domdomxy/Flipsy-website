import InfoTip from '../../../components/InfoTip';
import Toast from '../../../components/Toast';
import { Waiting } from '../../../components/Editor';
import { redirect } from 'next/navigation';
import OwnerTable from '../../../components/OwnerTable';
import { FILTERS, reportRow } from '../../../lib/reports';
import { discord } from '../../../lib/discord';
import { redis } from '../../../lib/redis';
import { STATUS, shortId } from '../../../lib/issueStatus';

export const metadata = { title: 'Report' };

export default async function Page({ searchParams }) {
  const query = await searchParams;
  const { sent, wait, t } = await searchParams;
  if (query.target || query.type) redirect(`/dashboard/report/new?${new URLSearchParams(query)}`);
  const user = await discord('/users/@me');
  if (!user) return <main><h1>Report</h1><p>Log in with Discord to send a report.</p><a className="button" href="/api/login">Log in</a></main>;
  const [notice, all, site] = await Promise.all([redis('GET', `reportnotice:${user.id}`), redis('GET', 'owner:reports'), redis('LRANGE', 'siteissues', 0, -1)]);
  const websites = (site ?? []).map((raw) => JSON.parse(raw)).filter((i) => i.by === user.id).map((i) => {
    const status = i.status ?? 'open';
    const [label, tone] = STATUS[status];
    return {
      key: i.id,
      href: `/dashboard/report/website/${i.id}`,
      tags: { status, kind: 'website' },
      find: [shortId(i.id), i.page, i.text].join(' '),
      cells: [{ text: shortId(i.id), time: Math.floor(i.at / 1000) }, { text: 'Website problem', sub: i.page || i.text }, { text: label, tone }],
      actions: [],
    };
  });
  const sentByMe = JSON.parse(all ?? '[]').filter((r) => r.reporter === user.id).map((r) => reportRow(r));
  // newest first, whichever kind it is
  const mine = [...sentByMe, ...websites].sort((a, b) => b.cells[0].time - a.cells[0].time);
  // website reports can also be fixed, and are a type of their own
  const extra = { status: ['fixed', 'Fixed'], kind: ['website', 'Website'] };
  const filters = FILTERS.map((f) => ({ ...f, options: [...f.options, extra[f.key]] }));
  return (
    <>
      <h1>My reports<InfoTip text="Track what you’ve sent to Flipsy’s moderators." /></h1>
      <Waiting sent={sent} notice={notice} />
      {wait && <Toast key={t} kind="error" text="Please wait a minute between reports." clear={['wait', 't']} />}
      <OwnerTable noun="report" columns={['Report', 'Reported', 'Status']} rows={mine} filters={filters}
        newHref="/dashboard/report/new" newLabel="New report" empty="Reports you send appear here with their status." />
    </>
  );
}
