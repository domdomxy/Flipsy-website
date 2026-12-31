import { Waiting } from '../../../../../components/Editor';
import Submit from '../../../../../components/Submit';
import { send } from '../../../../../lib/actions';
import { load } from '../../../../../lib/state';

export const metadata = { title: 'Ticket setup' };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const desk = state?.desk;
  const channels = state?.channels?.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>);

  return (
    <>
      <h1>Ticket setup</h1>
      <Waiting sent={sent} notice={notice} />
      {!desk ? <p>Waiting for Flipsy. Update and restart the bot, then refresh.</p> : (
        <form key={JSON.stringify(desk)} action={send} className="card editor">
          <input type="hidden" name="guild" value={g} />
          <input type="hidden" name="type" value="desk_save" />
          <label className="toggle">Members can open tickets<input type="checkbox" role="switch" name="enabled" value="1" defaultChecked={desk.on} /></label>
          <label>Staff role
            <select name="staff" defaultValue={desk.staff}>
              <option value="">Choose a role</option>
              {state.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          {!desk.on && <label>Post the Open a ticket button in<select name="channel"><option value="">Choose a channel</option>{channels}</select></label>}
          <label>Save transcripts of deleted tickets in
            <select name="transcripts" defaultValue={desk.transcripts}><option value="">Don’t save them</option>{channels}</select>
          </label>
          <p className="actions"><Submit className="button">Save ticket setup</Submit></p>
        </form>
      )}
    </>
  );
}
