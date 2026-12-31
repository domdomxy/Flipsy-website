import InfoTip from '../../../../../components/InfoTip';
import { Waiting } from '../../../../../components/Editor';
import Submit from '../../../../../components/Submit';
import { discord } from '../../../../../lib/discord';
import { redis } from '../../../../../lib/redis';
import { remind } from '../../../../../lib/reminders';
import { servers } from '../../../../../lib/servers';

import './reminders.css';

export const metadata = { title: 'Reminders' };

const GAMES = [['daily', 'Daily', 'DM'], ['cook', 'Cook', 'Channel ping'], ['deliver', 'Deliver', 'DM'], ['hunt', 'Hunt', 'Channel ping']];
const left = (due) => {
  const m = Math.ceil((due * 1000 - Date.now()) / 60000);
  if (m <= 0) return 'due now';
  return m < 60 ? `in ${m}m` : m < 1440 ? `in ${Math.floor(m / 60)}h ${m % 60}m` : `in ${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
};

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const user = await discord('/users/@me');
  if (!user || !(await servers())?.some((s) => s.id === g && s.hasBot)) return <><h1>No access</h1><p>Sign in, and make sure you and Flipsy are both in this server.</p></>;
  const [raw, notice] = await Promise.all([redis('GET', 'reminders'), redis('GET', `notice:${g}:${user.id}`)]);
  const state = JSON.parse(raw ?? 'null');
  if (!state) return <><h1>Reminders</h1><p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p></>;
  const mine = state.users[user.id] ?? { personal: [], off: [], pending: {} };
  const hidden = (type) => <><input type="hidden" name="guild" value={g} /><input type="hidden" name="type" value={type} /></>;

  return (
    <>
      <h1>Reminders<InfoTip text="Personal reminders and game cooldown alerts." /></h1>
      <Waiting sent={sent} notice={notice} />
      <div className="remindgrid">
      <section>
      <h2>New reminder<InfoTip text="Flipsy sends your text once, after the time you choose." /></h2>
      <form action={remind} className="card editor">
        {hidden('reminder_add')}
        <label>Remind me to<input name="text" required maxLength={500} /></label>
        <label>In<input name="duration" placeholder="10m, 2h or 3d" required maxLength={20} /></label>
        <label>Send it
          <select name="where">
            <option value="dm">By direct message</option>
            {(state.channels[g] ?? []).map((c) => <option key={c.id} value={c.id}>In #{c.name}</option>)}
          </select>
        </label>
        <p className="actions"><Submit className="button">Set reminder</Submit></p>
      </form>
      </section>
      <section>
      <h2>Your reminders<InfoTip text="Reminders still waiting to be sent." /></h2>
      {mine.personal.length === 0 && <p className="card">Nothing is waiting.</p>}
      {mine.personal.map((r) => (
        <form key={r.id} action={remind} className="card reminder">
          {hidden('reminder_remove')}
          <input type="hidden" name="id" value={r.id} />
          <span><b>{r.text}</b><small>{left(r.due)} · {r.dm ? 'direct message' : 'channel'}</small></span>
          <Submit className="button ghost danger">Cancel</Submit>
        </form>
      ))}
      </section>
      </div>
      <h2>Game reminders<InfoTip text="Flipsy tells you when a cooldown ends. These apply in every server." /></h2>
      <div className="gamegrid">
      {GAMES.map(([key, name, how]) => {
        const on = !mine.off.includes(key);
        return (
          <form key={key} action={remind} className="card reminder">
            {hidden('reminder_pref')}
            <input type="hidden" name="command" value={key} />
            <input type="hidden" name="enabled" value={on ? '0' : '1'} />
            <span><b>{name}</b><small>{how}{on && mine.pending[key] ? ` · ready ${left(mine.pending[key])}` : ''}</small></span>
            <Submit className={on ? 'button' : 'button ghost'}>{on ? 'On' : 'Off'}</Submit>
          </form>
        );
      })}
      </div>
    </>
  );
}
