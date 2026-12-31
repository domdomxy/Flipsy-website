import InfoTip from '../../../../../../components/InfoTip';
import Link from 'next/link';
import { TopicEditor } from '../../../../../../components/TicketEditors';
import { load } from '../../../../../../lib/state';

export const metadata = { title: 'Edit category' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { id } = await searchParams;
  const { state } = await load(g);
  if (state === undefined) return null;
  if (!state) return <p>Waiting for Flipsy. Make sure the updated bot is running, then refresh.</p>;
  const item = state.topics.find((t) => String(t.id) === id);

  return (
    <>
      <p><Link href={`/dashboard/${g}/tickets/categories`}>Back to categories</Link></p>
      <h1>{id ? 'Edit category' : 'New category'}<InfoTip text="A topic members can pick from a ticket panel." /></h1>
      {id && !item ? <p>That category no longer exists.</p> : <TopicEditor key={JSON.stringify(item ?? null)} guild={g} topic={item} />}
    </>
  );
}
