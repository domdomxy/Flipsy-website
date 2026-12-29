import Submit from '../../../../../components/Submit';
import { notFound } from 'next/navigation';
import { Waiting } from '../../../../../components/Editor';
import { send } from '../../../../../lib/actions';
import { load } from '../../../../../lib/state';

const PAGES = {
  logs: ['Mod logs', 'modlog_save', 'Choose where Flipsy records moderation actions.'],
  antispam: ['Anti-spam', 'antispam_save', 'Time out members who flood the chat.'],
  antiraid: ['Anti-raid', 'antiraid_save', 'Kick very new accounts as they join.'],
};

export async function generateMetadata({ params }) {
  return { title: PAGES[(await params).section]?.[0] };
}

const field = (name, label, value, min, max) => (
  <label>{label}<input type="number" name={name} defaultValue={value} min={min} max={max} required /></label>
);

export default async function Page({ params, searchParams }) {
  const { guildId, section } = await params;
  if (!Object.hasOwn(PAGES, section)) notFound();
  const { sent } = await searchParams;
  const { state, notice } = await load(guildId);
  if (state === undefined) return null;
  const [title, type, about] = PAGES[section];
  const saved = state?.moderation?.[section];

  return (
    <>
      <h1>{title}</h1>
      <p>{about}</p>
      <Waiting sent={sent} notice={notice} />
      {!saved ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : (
        <form action={send} className="card editor" key={JSON.stringify(saved)}>
          <input type="hidden" name="guild" value={guildId} />
          <input type="hidden" name="type" value={type} />
          {section === 'logs' && (
            <>
              <p>Public channels get punishments without staff names. Private channels get everything else.</p>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="logrow">
                  <select name={`channel${i}`} aria-label={`Log channel ${i + 1}`} defaultValue={saved.targets[i]?.channel ?? ''}>
                    <option value="">No channel</option>
                    {state.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
                  </select>
                  <select name={`shows${i}`} aria-label={`What channel ${i + 1} shows`} defaultValue={saved.targets[i]?.shows ?? 'all'}>
                    <option value="all">All</option><option value="public">Public</option><option value="private">Private</option>
                  </select>
                </div>
              ))}
              <fieldset className="kinds">
                <legend>Actions to record</legend>
                {saved.kinds.map((k) => <label key={k}><input type="checkbox" name={`kind_${k}`} defaultChecked={!saved.off.includes(k)} /> {k}</label>)}
              </fieldset>
            </>
          )}
          {section === 'antispam' && (
            <>
              <label className="check"><input type="checkbox" name="enabled" defaultChecked={saved.enabled} /> Anti-spam on</label>
              {field('messages', 'Messages that count as flooding', saved.messages, 3, 20)}
              {field('seconds', 'Within this many seconds', saved.seconds, 2, 60)}
              {field('minutes', 'Timeout in minutes', Math.max(1, Math.round(saved.timeout / 60)), 1, 40320)}
            </>
          )}
          {section === 'antiraid' && field('days', 'Minimum account age in days (0 turns it off)', saved.days, 0, 365)}
          <p className="actions"><Submit className="button">Save</Submit></p>
        </form>
      )}
    </>
  );
}
