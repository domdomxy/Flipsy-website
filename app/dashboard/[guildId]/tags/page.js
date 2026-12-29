import { Waiting } from '../../../../components/Editor';
import DataTable from '../../../../components/DataTable';
import { load } from '../../../../lib/state';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const base = `/dashboard/${g}/tags`;
  const rows = (state?.tags ?? []).map((t) => ({
    key: t.name,
    cells: [t.name, t.title || Object.keys(t.options ?? {}).some((k) => k !== 'staff') ? 'Embed' : 'Text', t.options?.staff ? 'Staff only' : 'Everyone', t.content],
    edit: `${base}/edit?name=${encodeURIComponent(t.name)}`,
    remove: { name: t.name },
  }));
  return (
    <>
      <h1>Tags</h1>
      <p>Saved replies members can call in this server.</p>
      <Waiting sent={sent} notice={notice} />
      {state ? <DataTable guild={g} noun="tag" columns={['Name', 'Type', 'Access', 'Content']} rows={rows} newHref={`${base}/edit`} removeType="tag_delete" /> : <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p>}
    </>
  );
}
