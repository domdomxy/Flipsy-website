import Toast from '../../../../components/Toast';
import InfoTip from '../../../../components/InfoTip';
import OwnerTable from '../../../../components/OwnerTable';
import { notFound } from 'next/navigation';
import { STATUS, shortId } from '../../../../lib/issueStatus';
import { botOwner } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';

export const metadata = { title: 'Website issues' };

export default async function Page({ searchParams }) {
  const { done } = await searchParams;
  if (!(await botOwner())) notFound();
  const issues = ((await redis('LRANGE', 'siteissues', 0, -1)) ?? []).map((raw) => JSON.parse(raw));
  const rows = issues.map((i) => {
    const [label, tone] = STATUS[i.status ?? 'open'];
    return {
      key: i.id,
      href: `/dashboard/owner/issues/${i.id}`,
      tags: { status: i.status ?? 'open' },
      find: [shortId(i.id), i.page, i.text, i.name, i.by].join(' '),
      cells: [{ text: shortId(i.id), time: Math.floor(i.at / 1000) }, { text: i.page || 'No page given', sub: i.text }, { text: i.name, sub: i.by }, { text: label, tone }],
      actions: [],
    };
  });
  return (
    <>
      {done && <Toast key={done} text="Issue deleted." clear={['done']} />}
      <h1>Website issues<InfoTip text="Problems sent from the Report a website problem page." /></h1>
      <p>Open an issue to see its details.</p>
      <OwnerTable empty="No website problems reported." noun="issue" columns={['Issue', 'Page', 'Reporter', 'Status']} rows={rows}
        filters={[{ key: 'status', label: 'Status', options: [['open', 'Open'], ['review', 'In review'], ['fixed', 'Fixed'], ['dismissed', 'Dismissed']] }]} />
    </>
  );
}
