import InfoTip from '../../../../components/InfoTip';
import { Waiting } from '../../../../components/Editor';
import DataTable from '../../../../components/DataTable';
import { lastEdit } from '../../../../lib/history';
import { load } from '../../../../lib/state';

export const metadata = { title: 'Triggers' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const base = `/dashboard/${g}/triggers`;
  const rows = (state?.triggers ?? []).map((t) => ({
    key: `${t.action} ${t.phrase}`,
    cells: [{ text: t.phrase, sub: t.kind === 'embed' ? JSON.parse(t.value).title || JSON.parse(t.value).content : t.kind === 'tag' ? `Sends the “${t.value}” tag` : t.value }, t.action === 'react' ? { text: 'Reaction', tone: 'warn' } : { text: 'Reply', tone: 'good' }, { text: { embed: 'Embed', tag: 'Tag', emoji: 'Emoji' }[t.kind] ?? 'Text', tone: t.kind === 'embed' ? 'accent' : 'plain' }, { text: t.author ?? '—' }, lastEdit(t)],
    edit: `${base}/edit?phrase=${encodeURIComponent(t.phrase)}&action=${t.action}`,
    remove: { phrase: t.phrase, action: t.action },
  }));
  return (
    <>
      <h1>Triggers<InfoTip text="Flipsy replies or reacts when a message contains your phrase." /></h1>
      <p>Automatic reactions and replies when someone says a phrase.</p>
      <Waiting sent={sent} notice={notice} />
      {state ? <DataTable guild={g} noun="trigger" columns={['When someone says', 'Flipsy does', 'Format', 'Author', 'Last edited']} rows={rows} newHref={`${base}/edit`} removeType="trigger_delete" /> : <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p>}
    </>
  );
}
