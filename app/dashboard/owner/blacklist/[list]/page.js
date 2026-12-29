import { notFound } from 'next/navigation';
import { Waiting } from '../../../../../components/Editor';
import Unblock from '../../../../../components/Unblock';
import { blacklistDo } from '../../../../../lib/actions';
import { botOwner } from '../../../../../lib/owner';
import { redis } from '../../../../../lib/redis';

const LISTS = { users: ['user', 'Blacklisted users', 'They can’t use any command.'], servers: ['server', 'Blacklisted servers', 'Flipsy leaves them and can’t be added again.'] };

export async function generateMetadata({ params }) {
  return { title: LISTS[(await params).list]?.[1] };
}

export default async function Page({ params, searchParams }) {
  const user = await botOwner();
  const { list } = await params;
  if (!user || !Object.hasOwn(LISTS, list)) notFound();
  const [kind, title, about] = LISTS[list];
  const { sent, q = '' } = await searchParams;
  const [raw, notice] = await Promise.all([redis('GET', 'owner:blacklist'), redis('GET', `ownernotice:${user.id}`)]);
  const all = JSON.parse(raw ?? '[]').filter((e) => e.kind === kind);
  const text = String(q).trim().toLowerCase();
  const shown = all.filter((e) => [e.name, e.id, e.reason].some((v) => v.toLowerCase().includes(text)));

  return (
    <div className="blacklist">
      <header>
        <div><h1>{title}</h1><p>{about}</p></div>
        <span className="count">{all.length}</span>
      </header>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote" role="status">{notice}</p>}
      <form action={blacklistDo} className="card addbar">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="do" value="add" />
        <input name="target" placeholder={`${kind === 'user' ? 'User' : 'Server'} ID`} aria-label="ID" pattern="[0-9]{15,20}" required />
        <input name="reason" placeholder="Reason (optional)" aria-label="Reason" maxLength={100} />
        <button className="button">Blacklist</button>
      </form>
      <form className="searchbar" role="search">
        <input type="search" name="q" key={q} defaultValue={q} placeholder="Search by name, ID or reason" aria-label="Search" />
        <button className="button ghost">Search</button>
      </form>
      {shown.length === 0 ? <p className="empty">{all.length ? 'Nothing matches your search.' : `No ${list} are blacklisted.`}</p> : (
        <ul>
          {shown.map((e) => (
            <li key={e.id} className="card">
              <span className="initial" aria-hidden="true">{(e.name || '?')[0].toUpperCase()}</span>
              <div>
                <b>{e.name || `Unknown ${kind}`}</b>
                <code>{e.id}</code>
                <small>{e.reason || 'No reason given'}</small>
              </div>
              <Unblock kind={kind} target={e.id} name={e.name || e.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
