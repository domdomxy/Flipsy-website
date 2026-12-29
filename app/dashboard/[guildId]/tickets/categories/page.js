import { Waiting } from '../../../../../components/Editor';
import { TopicEditor } from '../../../../../components/TicketEditors';
import { load } from '../../../../../lib/state';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;

  return (
    <>
      <h1>Categories</h1>
      <p>Answers and ticket types members can pick from the panel.</p>
      <Waiting sent={sent} notice={notice} />
      {!state ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : (
        <div className="topics">
          {[null, ...state.topics].map((t) => (
            <details key={JSON.stringify(t)} className="card">
              <summary>{t?.name ?? '+ New category'}</summary>
              <TopicEditor guild={g} topic={t} />
            </details>
          ))}
        </div>
      )}
    </>
  );
}
