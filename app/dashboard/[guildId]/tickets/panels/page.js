import { Waiting, Form } from '../../../../../components/Editor';
import { PanelEditor } from '../../../../../components/TicketEditors';
import { load } from '../../../../../lib/state';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;

  return (
    <>
      <h1>Panels</h1>
      <p>The message members use to open a ticket.</p>
      <Waiting sent={sent} notice={notice} />
      {!state ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : (
        <>
          <PanelEditor key={JSON.stringify(state.panel)} guild={g} panel={state.panel} />
          <h2>Channel</h2>
          <div className="card">
            <Form guild={g} type="panel_post" label={state.posted ? 'Move panel' : 'Post panel'} remove={state.posted && 'panel_remove'}>
              <select name="channel" aria-label="Panel channel" defaultValue={state.posted} key={state.posted} required>
                <option value="">Choose a channel</option>
                {state.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
              </select>
            </Form>
          </div>
        </>
      )}
    </>
  );
}
