import { notFound } from 'next/navigation';
import { Waiting } from '../../../../../components/Editor';
import OwnerTable from '../../../../../components/OwnerTable';
import { blacklistDo } from '../../../../../lib/actions';
import { ownerData } from '../../../../../lib/ownerData';

const LISTS = { users: ['user', 'Blacklisted users', 'They can’t use any command.'], servers: ['server', 'Blacklisted servers', 'Flipsy leaves them and can’t be added again.'] };

export async function generateMetadata({ params }) {
  return { title: LISTS[(await params).list]?.[1] };
}

export default async function Page({ params, searchParams }) {
  const { list } = await params;
  if (!Object.hasOwn(LISTS, list)) notFound();
  const [kind, title, about] = LISTS[list];
  const { sent } = await searchParams;
  const { notice, data: [all, reports] } = await ownerData('blacklist', 'reports');
  const rows = all.filter((e) => e.kind === kind).map((e) => {
    const count = reports.filter((r) => r.target === e.id).length;
    return {
      key: e.id,
      find: `${e.name} ${e.id} ${e.reason}`,
      cells: [{ text: e.name || `Unknown ${kind}`, sub: e.id, avatar: '' }, { text: e.reason || 'No reason given' }, { text: String(count) }],
      actions: [{ run: 'blacklist', label: 'Remove', fields: { kind, do: 'remove', target: e.id }, confirm: `Remove ${e.name || e.id} from the blacklist?`, askFor: 'Reason for removing them', hint: kind === 'user' ? 'They get this in a DM from Flipsy.' : 'Saved in the support server log. Flipsy left this server, so it can’t message it.' }],
    };
  });

  return (
    <>
      <h1>{title}</h1>
      <p>{about}</p>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      <form action={blacklistDo} className="addbar">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="do" value="add" />
        <label>{kind === 'user' ? 'User' : 'Server'} ID<input name="target" inputMode="numeric" pattern="[0-9]{15,20}" required /></label>
        <label className="grow">Reason they’ll see<input name="reason" required minLength={3} maxLength={300} /></label>
        <button className="button">Add to blacklist</button>
      </form>
      <OwnerTable noun={kind} columns={[kind === 'user' ? 'User' : 'Server', 'Reason', 'Reports']} rows={rows} />
    </>
  );
}
