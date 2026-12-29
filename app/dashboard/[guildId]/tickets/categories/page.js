import { Waiting } from '../../../../../components/Editor';
import DataTable from '../../../../../components/DataTable';
import { load } from '../../../../../lib/state';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const base = `/dashboard/${g}/tickets/categories`;
  const rows = (state?.topics ?? []).map((t) => ({
    key: t.id,
    cells: [t.name, t.summary, t.tickets ? 'Yes' : 'No', t.answer],
    edit: `${base}/edit?id=${t.id}`,
    remove: { id: t.id },
  }));

  return (
    <>
      <h1>Categories</h1>
      <p>Answers and ticket types members can pick from a panel.</p>
      <Waiting sent={sent} notice={notice} />
      {state ? <DataTable guild={g} noun="category" plural="categories" columns={['Name', 'Description', 'Tickets', 'Information']} rows={rows} newHref={`${base}/edit`} removeType="topic_delete" full={rows.length >= 25 && '25 of 25 categories used'} /> : <p>Waiting for Flipsy. Make sure the updated bot is running, then refresh.</p>}
    </>
  );
}
