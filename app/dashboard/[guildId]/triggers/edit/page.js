import InfoTip from '../../../../../components/InfoTip';
import Link from 'next/link';
import TriggerEditor from '../../../../../components/TriggerEditor';
import { load } from '../../../../../lib/state';

export const metadata = { title: 'Edit trigger' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { phrase, action } = await searchParams;
  const { state } = await load(g);
  if (state === undefined) return null;
  if (!state) return <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p>;
  const item = phrase ? state.triggers.find((x) => x.phrase === phrase && x.action === action) : undefined;

  return (
    <>
      <p><Link href={`/dashboard/${g}/triggers`}>Back to triggers</Link></p>
      <h1>{phrase ? 'Edit trigger' : 'New trigger'}<InfoTip text="Choose a phrase and what Flipsy does when someone says it." /></h1>
      {phrase && !item ? <p>That trigger no longer exists.</p> : <TriggerEditor key={JSON.stringify(item ?? null)} guild={g} trigger={item} tags={state.tags} emojis={state.emojis} />}
    </>
  );
}
