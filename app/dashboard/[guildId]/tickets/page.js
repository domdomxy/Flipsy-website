import { Form, Waiting } from '../../../../components/Editor';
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
      <h2>Tickets</h2>
      <Waiting sent={sent} notice={notice} />
      {!state ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : <>
        <h3>Panel</h3>
        <div className="card">
          <Form guild={g} type="panel_save" label="Save panel" key={JSON.stringify(state.panel)}>
            <input name="title" placeholder="Title (empty for default)" defaultValue={state.panel.title} maxLength={256} />
            <textarea name="description" placeholder="Message" defaultValue={state.panel.description} maxLength={2000} />
            <input name="button" placeholder="Button text" defaultValue={state.panel.button} maxLength={80} />
            <input name="color" placeholder="Color, e.g. #5865F2" defaultValue={state.panel.color && `#${state.panel.color}`} maxLength={7} />
            <input name="image" placeholder="Image link (https://)" defaultValue={state.panel.image} />
          </Form>
          <Form guild={g} type="panel_post" label={state.posted ? 'Move panel' : 'Post panel'} remove={state.posted && 'panel_remove'}>
            <select name="channel" defaultValue={state.posted} key={state.posted} required>
              <option value="">Choose a channel</option>
              {state.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
            </select>
          </Form>
        </div>
        <h3>Categories</h3>
        {[{ name: '', summary: '', answer: '', tickets: 1 }, ...state.topics].map((t) => (
          <details key={JSON.stringify(t)} className="card">
            <summary>{t.name || '+ New category'}</summary>
            <Form guild={g} type="topic_save" label="Save category" remove={t.id && 'topic_delete'}>
              <input type="hidden" name="id" value={t.id ?? ''} />
              <input name="name" placeholder="Name" defaultValue={t.name} required maxLength={80} />
              <input name="summary" placeholder="Short description" defaultValue={t.summary} maxLength={100} />
              <textarea name="answer" placeholder="Information shown when picked" defaultValue={t.answer} maxLength={4000} />
              <span><input type="checkbox" name="tickets" defaultChecked={!!t.tickets} /> Members can open a ticket</span>
            </Form>
          </details>
        ))}
      </>}
    </>
  );
}
