import { Form, Waiting } from '../../../../components/Editor';
import { PanelEditor, TopicEditor } from '../../../../components/TicketEditors';
import { adminGuild } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  if (!(await adminGuild(g))) return null;
  const [raw, notice] = await Promise.all([redis('GET', `state:${g}`), redis('GET', `notice:${g}`)]);
  const state = JSON.parse(raw ?? 'null');

  return (
    <>
      <h1>Tickets</h1>
      <Waiting sent={sent} notice={notice} />
      {!state ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : (
        <div className="tickets">
          <section>
            <h2>Panel</h2>
            <PanelEditor key={JSON.stringify(state.panel)} guild={g} panel={state.panel} />
            <div className="card">
              <Form guild={g} type="panel_post" label={state.posted ? 'Move panel' : 'Post panel'} remove={state.posted && 'panel_remove'}>
                <select name="channel" defaultValue={state.posted} key={state.posted} required>
                  <option value="">Choose a channel</option>
                  {state.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
                </select>
              </Form>
            </div>
          </section>
          <section>
            <h2>Categories</h2>
            {[null, ...state.topics].map((t) => (
              <details key={JSON.stringify(t)} className="card">
                <summary>{t?.name ?? '+ New category'}</summary>
                <TopicEditor guild={g} topic={t} />
              </details>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
