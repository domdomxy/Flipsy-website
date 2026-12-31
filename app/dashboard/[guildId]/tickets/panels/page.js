import InfoTip from '../../../../../components/InfoTip';
import { Waiting } from '../../../../../components/Editor';
import DataTable from '../../../../../components/DataTable';
import { load } from '../../../../../lib/state';

export const metadata = { title: 'Panels' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const base = `/dashboard/${g}/tickets/panels`;
  const channel = (id) => state.channels.find((c) => c.id === id)?.name;
  const rows = (state?.panels ?? []).map((p) => ({
    key: p.slot,
    cells: [{ text: p.title || 'Need help?', sub: p.description }, p.posted ? { text: `#${channel(p.posted) ?? 'unknown'}`, tone: 'mention' } : '—', p.button || 'Open a ticket', p.posted ? { text: 'Posted', tone: 'good' } : { text: 'Draft', tone: 'warn' }],
    edit: `${base}/edit?slot=${p.slot}`,
    remove: { slot: p.slot },
  }));

  return (
    <>
      <h1>Panels<InfoTip text="The messages members use to open a ticket. You can have up to three. A panel is the message members use to open a ticket." /></h1>
      <Waiting sent={sent} notice={notice} />
      {state?.panels ? <DataTable guild={g} noun="panel" columns={['Panel', 'Channel', 'Button text', 'Status']} rows={rows} newHref={`${base}/edit`} removeType="panel_delete" full={rows.length >= 3 && '3 of 3 panels used'} /> : <p>Waiting for Flipsy. Make sure the updated bot is running, then refresh.</p>}
    </>
  );
}
