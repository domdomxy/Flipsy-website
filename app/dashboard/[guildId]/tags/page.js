import InfoTip from '../../../../components/InfoTip';
import { Waiting } from '../../../../components/Editor';
import DataTable from '../../../../components/DataTable';
import { lastEdit } from '../../../../lib/history';
import { load } from '../../../../lib/state';

export const metadata = { title: 'Tags' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const base = `/dashboard/${g}/tags`;
  const rows = (state?.tags ?? []).map((t) => ({
    key: t.name,
    cells: [{ text: t.name, sub: t.content }, t.title || Object.keys(t.options ?? {}).some((k) => !['staff', 'buttons'].includes(k)) ? { text: 'Embed', tone: 'accent' } : { text: 'Text', tone: 'plain' }, t.options?.staff ? { text: 'Staff only', tone: 'warn' } : { text: 'Everyone', tone: 'good' }, { text: t.author ?? '—' }, lastEdit(t)],
    edit: `${base}/edit?name=${encodeURIComponent(t.name)}`,
    remove: { name: t.name },
  }));
  return (
    <>
      <h1>Tags<InfoTip text="Saved texts that members can call up by name." /></h1>
      <p>Saved replies members can call in this server.</p>
      <Waiting sent={sent} notice={notice} />
      {state ? <DataTable guild={g} noun="tag" columns={['Tag', 'Format', 'Who can use it', 'Author', 'Last edited']} rows={rows} newHref={`${base}/edit`} removeType="tag_delete" /> : <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p>}
    </>
  );
}
