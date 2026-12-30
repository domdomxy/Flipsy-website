import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Waiting } from '../../../../../components/Editor';
import GreetingEditor from '../../../../../components/GreetingEditor';
import { load } from '../../../../../lib/state';

const PAGES = {
  join: ['Welcome', 'greeting welcome', 'Posted in a channel when someone joins.'],
  leave: ['Farewell', 'greeting farewell', 'Posted in a channel when someone leaves.'],
  dm: ['Welcome DM', 'greeting dm', 'Sent privately to each new member. People with closed DMs won’t get it.'],
};

export async function generateMetadata({ params }) {
  return { title: PAGES[(await params).kind]?.[0] };
}

export default async function Page({ params, searchParams }) {
  const { guildId, kind } = await params;
  if (!Object.hasOwn(PAGES, kind)) notFound();
  const { sent } = await searchParams;
  const { state, notice } = await load(guildId);
  if (state === undefined) return null;
  const [title, command, about] = PAGES[kind];
  const rules = state?.rules ?? {};
  const saved = state?.greetings?.[kind];

  return (
    <>
      <h1>{title}</h1>
      <p>{about} Channel-specific switches are on the <Link href={`/dashboard/${guildId}/commands#welcome`}>Commands page</Link>.</p>
      <Waiting sent={sent} notice={notice} />
      {!state?.greetings ? <p>Waiting for Flipsy. Update and restart the bot, then refresh.</p> : (
        <GreetingEditor key={kind + JSON.stringify(saved ?? null)} guild={guildId} kind={kind} command={command} saved={saved} channels={state.channels}
          enabled={rules[`cmd:${command}`] ?? rules['cmd:greeting'] ?? rules['cat:welcome'] ?? true} />
      )}
    </>
  );
}
