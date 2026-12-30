import { notFound } from 'next/navigation';
import { Waiting } from '../../../../../components/Editor';
import OwnerTable from '../../../../../components/OwnerTable';
import { blacklistDo } from '../../../../../lib/actions';
import { reviewer, visibleTo } from '../../../../../lib/owner';
import { redis } from '../../../../../lib/redis';

const LISTS = { users: ['user', 'Blacklisted users', 'They can’t use the bot or the dashboard.'], servers: ['server', 'Blacklisted servers', 'Flipsy leaves them and can’t be used there.'] };

export async function generateMetadata({ params }) {
  return { title: LISTS[(await params).list]?.[1] };
}

export default async function Page({ params, searchParams }) {
  const { list } = await params;
  if (!Object.hasOwn(LISTS, list)) notFound();
  const [kind, title, about] = LISTS[list];
  const { sent } = await searchParams;
  const staff = await reviewer();
  if (!staff) notFound();
  const [notice, ...raw] = await Promise.all([`ownernotice:${staff.id}`, 'owner:blacklist', 'owner:reports'].map((key) => redis('GET', key)));
  const [all, everyReport] = raw.map((r) => JSON.parse(r ?? '[]'));
  const reports = visibleTo(everyReport, staff);
  // newest first, entries without a date go last
  const rows = all.filter((e) => e.kind === kind).sort((a, b) => (b.at ?? 0) - (a.at ?? 0)).map((e) => {
    const name = e.name || `Unknown ${kind}`;
    const count = reports.filter((r) => r.kind === kind && r.target === e.id).length;
    return {
      key: e.id,
      find: `${e.name} ${e.id} ${e.reason} ${e.byName ?? ''} ${e.by ?? ''}`,
      tags: { reports: count ? 'yes' : 'no' },
      cells: [
        { text: name, sub: e.id, avatar: '' },
        { text: e.reason || 'No reason given', wrap: true },
        e.at ? { time: e.at } : { text: 'Not recorded' },
        e.by ? { text: e.byName || 'Unknown', sub: e.by } : { text: 'Not recorded' },
        { text: count ? String(count) : 'None', tone: count ? 'warn' : 'plain' },
      ],
      menu: [{ href: `/dashboard/owner/reports?about=${e.id}`, label: 'View report history' }],
      actions: [{ run: 'blacklist', label: 'Remove from blacklist', fields: { kind, do: 'remove', target: e.id }, confirm: `Remove ${e.name || e.id} from the blacklist?`, askFor: 'Reason for removing them', hint: kind === 'user' ? 'They get this in a DM from Flipsy.' : 'Saved in the support server log. Flipsy left this server, so it can’t message it.' }],
    };
  });

  return (
    <>
      <h1>{title}</h1>
      <p>{about}</p>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      {staff.owner && (
        <form action={blacklistDo} className="addbar">
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="do" value="add" />
          <label>{kind === 'user' ? 'User' : 'Server'} ID<input name="target" inputMode="numeric" pattern="[0-9]{15,20}" required /></label>
          <label className="grow">Reason they’ll see<input name="reason" required minLength={3} maxLength={300} /></label>
          <button className="button">Add to blacklist</button>
        </form>
      )}
      <OwnerTable noun={kind} columns={[kind === 'user' ? 'User' : 'Server', 'Reason', 'Blacklisted', 'Blacklisted by', 'Reports']} rows={rows}
        filters={[{ key: 'reports', label: 'Reports', options: [['yes', 'Has reports'], ['no', 'None']] }]} empty={`No ${kind}s are blacklisted.`} />
    </>
  );
}
