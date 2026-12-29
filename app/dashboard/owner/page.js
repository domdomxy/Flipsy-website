import { notFound } from 'next/navigation';
import { Waiting } from '../../../components/Editor';
import OwnerAction from '../../../components/OwnerAction';
import { botOwner } from '../../../lib/owner';
import { redis } from '../../../lib/redis';

export const metadata = { title: 'All servers' };

const SORTS = {
  members: ['Most members', (a, b) => b.members - a.members],
  newest: ['Recently joined', (a, b) => b.joined - a.joined],
  oldest: ['Joined longest ago', (a, b) => a.joined - b.joined],
  name: ['Name', (a, b) => a.name.localeCompare(b.name)],
};
const recent = (s, days) => Date.now() / 1000 - s.joined < days * 86400;
const FILTERS = {
  all: ['All servers', () => true],
  small: ['Small (under 50)', (s) => s.members < 50],
  medium: ['Medium (50 to 499)', (s) => s.members >= 50 && s.members < 500],
  large: ['Large (500+)', (s) => s.members >= 500],
  week: ['Joined in the last 7 days', (s) => recent(s, 7)],
  month: ['Joined in the last 30 days', (s) => recent(s, 30)],
};
const day = (t) => (t ? new Date(t * 1000).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }) : 'unknown');
const options = (map) => Object.entries(map).map(([key, [label]]) => <option key={key} value={key}>{label}</option>);

export default async function Page({ searchParams }) {
  const user = await botOwner();
  if (!user) notFound();
  const { sent, q = '', sort = 'members', filter = 'all' } = await searchParams;
  const [raw, notice] = await Promise.all([redis('GET', 'owner:servers'), redis('GET', `ownernotice:${user.id}`)]);
  const text = String(q).toLowerCase();
  const list = JSON.parse(raw ?? '[]')
    .filter((s) => (FILTERS[filter] ?? FILTERS.all)[1](s) && (s.name.toLowerCase().includes(text) || s.id === text))
    .sort((SORTS[sort] ?? SORTS.members)[1]);

  return (
    <>
      <h1>All servers</h1>
      <p>{list.length} server(s), {list.reduce((n, s) => n + s.members, 0).toLocaleString('en-US')} members</p>
      <Waiting sent={sent} notice={notice} />
      {notice && <p className="card ownernote">{notice}</p>}
      <form className="ownerbar">
        <input name="q" defaultValue={q} placeholder="Name or server ID" aria-label="Search" />
        <select name="sort" defaultValue={sort} aria-label="Sort">{options(SORTS)}</select>
        <select name="filter" defaultValue={filter} aria-label="Filter">{options(FILTERS)}</select>
        <button className="button">Apply</button>
      </form>
      {list.map((s) => (
        <details key={s.id} className="card ownerrow">
          <summary>
            {s.icon ? <img src={s.icon} alt="" /> : <span>{s.name[0]}</span>}
            <div><b>{s.name}</b><small>{s.members.toLocaleString('en-US')} members, joined {day(s.joined)}</small></div>
          </summary>
          <p>Owner: {s.owner} (<code>{s.ownerId}</code>)</p>
          <p>{s.bots} bots · {s.text} text and {s.voice} voice channels · {s.roles} roles · {s.boosts} boosts</p>
          <p>Created {day(s.created)} · Server ID <code>{s.id}</code></p>
          <p className="actions">
            <OwnerAction guild={s.id} act="invite" label="Get invite" />
            <OwnerAction guild={s.id} act="leave" label="Leave" confirm={`Leave ${s.name}?`} />
            <OwnerAction guild={s.id} act="blacklist" label="Leave and blacklist" confirm={`Leave ${s.name} and blacklist it? It won't be able to add the bot again.`} />
          </p>
        </details>
      ))}
    </>
  );
}
