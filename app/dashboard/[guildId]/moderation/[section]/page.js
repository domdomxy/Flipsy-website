import Guide from '../../../../../components/Guide';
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

// one setting per row: what it does on the left, the control on the right
const Row = ({ title, help, children }) => (
  <label className="setting"><span><b>{title}</b><small>{help}</small></span>{children}</label>
);
const number = (name, value, min, max, unit) => (
  <span className="amount"><input type="number" name={name} defaultValue={value} min={min} max={max} required />{unit}</span>
);
const GUIDE = {
  logs: [['How it works', ['Add up to 5 channels and tick what each one receives.', 'Punishment entries never name the staff member.', 'Flipsy needs to view, send and embed links in each channel.']],
    ['Tips', ['Keep a staff-only channel for deleted messages and other server actions.', 'Give members a separate channel with just the punishments, if you want one.', 'A channel must have at least one thing ticked.']]],
  antispam: [['What gets caught', ['Too many messages inside your time window.', 'The same message 4 times within 30 seconds.', '6 or more different people or roles mentioned in one message.']],
    ['What happens', ['The member is timed out and the spam is deleted.', 'A short warning is posted, and the event goes to your mod logs.', 'Members with Manage Messages are never checked.']],
    ['Tips', ['Start with 5 messages in 5 seconds, then loosen it if busy chats trip it.', 'Exempt a bot-command or spam channel with the antispam ignore command.', 'Keep timeouts short at first. Repeat offenders can be handled by staff.']]],
  antiraid: [['What happens', ['An account younger than your limit is kicked as it joins.', 'Flipsy tries to DM the person how old the account must be.', 'The kick is recorded in your mod logs.']],
    ['Choosing an age', ['1 day stops throwaway accounts made for a raid.', '7 days is a sensible everyday setting.', '30 days is strict and will also turn away real newcomers.']],
    ['Tips', ['Flipsy needs the Kick Members permission, with its role high enough.', 'Bots are not checked, since an administrator adds them.', 'During an active raid, use the lockdown command as well.']]],
};
const PUNISH = ['warn', 'ban', 'softban', 'unban', 'kick', 'timeout', 'untimeout', 'mute', 'unmute', 'blacklist', 'unblacklist'];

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
        <div className={GUIDE[section] ? 'guided' : undefined}>
        <form action={send} className="settings" key={JSON.stringify(saved)}>
          <input type="hidden" name="guild" value={guildId} />
          <input type="hidden" name="type" value={type} />
          {section === 'logs' && [0, 1, 2, 3, 4].map((i) => {
            const target = saved.targets[i];
            const name = state.channels.find((c) => c.id === target?.channel)?.name;
            return (
              <details key={i} className="logchannel" open={i === 0 || !!target}>
                <summary>Log channel {i + 1}{name ? `: #${name}` : ''}</summary>
                <select name={`channel${i}`} aria-label={`Log channel ${i + 1}`} defaultValue={target?.channel ?? ''}>
                  <option value="">Not used</option>
                  {state.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
                </select>
                {[['Punishments', saved.kinds.filter((k) => PUNISH.includes(k))], ['Server actions', saved.kinds.filter((k) => !PUNISH.includes(k))]].map(([heading, kinds]) => (
                  <fieldset key={heading}>
                    <legend>{heading}</legend>
                    <div className="chips">
                      {kinds.map((k) => <label key={k}><input type="checkbox" name={`kind${i}_${k}`} defaultChecked={!target?.off.includes(k)} />{k}</label>)}
                    </div>
                  </fieldset>
                ))}
              </details>
            );
          })}
          {section === 'antispam' && (
            <section>
              <Row title="Anti-spam" help="Time out members automatically."><input type="checkbox" role="switch" className="onoff" name="enabled" defaultChecked={saved.enabled} /></Row>
              <Row title="Message limit" help="This many messages counts as flooding (3 to 20).">{number('messages', saved.messages, 3, 20, 'messages')}</Row>
              <Row title="Time window" help="Counted within this long (2 to 60).">{number('seconds', saved.seconds, 2, 60, 'seconds')}</Row>
              <Row title="Timeout length" help="How long the member is muted.">{number('minutes', Math.max(1, Math.round(saved.timeout / 60)), 1, 40320, 'minutes')}</Row>
            </section>
          )}
          {section === 'antiraid' && (
            <section>
              <Row title="Minimum account age" help="Younger accounts are kicked on joining. 0 turns this off.">{number('days', saved.days, 0, 365, 'days')}</Row>
            </section>
          )}
          <div className="savebar"><button className="button">Save changes</button></div>
        </form>
        {GUIDE[section] && (
          <Guide parts={GUIDE[section]} />
        )}
        </div>
      )}
    </>
  );
}
