import InfoTip from '../../../../../components/InfoTip';
import Link from 'next/link';
import TagEditor from '../../../../../components/TagEditor';
import { load } from '../../../../../lib/state';

export const metadata = { title: 'Edit tag' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { name } = await searchParams;
  const { state } = await load(g);
  if (state === undefined) return null;
  if (!state) return <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p>;
  const item = name ? state.tags.find((x) => x.name === name) : undefined;

  return (
    <>
      <p><Link href={`/dashboard/${g}/tags`}>Back to tags</Link></p>
      <h1>{name ? 'Edit tag' : 'New tag'}<InfoTip text="A saved message members call up by its name." /></h1>
      {name && !item ? <p>That tag no longer exists.</p> : <TagEditor key={JSON.stringify(item ?? null)} guild={g} tag={item} />}
    </>
  );
}
