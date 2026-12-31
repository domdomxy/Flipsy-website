import InfoTip from '../../../../../../components/InfoTip';
import Link from 'next/link';
import { PanelEditor } from '../../../../../../components/TicketEditors';
import { load } from '../../../../../../lib/state';

export const metadata = { title: 'Edit panel' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { slot } = await searchParams;
  const { state } = await load(g);
  if (state === undefined) return null;
  if (!state?.panels) return <p>Waiting for Flipsy. Make sure the updated bot is running, then refresh.</p>;
  const item = state.panels.find((p) => String(p.slot) === slot);

  return (
    <>
      <p><Link href={`/dashboard/${g}/tickets/panels`}>Back to panels</Link></p>
      <h1>{slot ? 'Edit panel' : 'New panel'}<InfoTip text="The message with the button members press to get help." /></h1>
      {slot && !item ? <p>That panel no longer exists.</p> : !slot && state.panels.length >= 3 ? <p>You already have three panels.</p> : <PanelEditor key={JSON.stringify(item ?? null)} guild={g} panel={item} channels={state.channels} />}
    </>
  );
}
