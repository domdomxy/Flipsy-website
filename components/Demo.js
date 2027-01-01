'use client';
import { useState } from 'react';
import { Chat, Message } from './Preview';

// channel: [who, command, reply, detail rows]
const SCENES = {
  levels: ['lina', '!rank', 'Here’s where you are, lina.', [['Level', '5'], ['Total XP', '800'], ['Next level', '6']]],
  music: ['sam', '!play lofi beats', 'Added to the queue.', [['Song', 'lofi beats'], ['Requested by', 'sam']]],
  moderation: ['mod', '!timeout @spammer 10m Spamming', 'spammer is timed out.', [['Length', '10 minutes'], ['Reason', 'Spamming']]],
  tickets: ['nour', '!ticket', 'Here are your open tickets.', [['Open', 'Ticket 12'], ['Need help?', 'Press Open a ticket']]],
  utility: ['adam', '!remind 2h Check the oven', 'Reminder saved.', [['In', '2 hours'], ['About', 'Check the oven']]],
  economy: ['lina', '!daily', 'You claimed your daily noodles.', [['Streak', '3 days'], ['Next claim', 'Tomorrow']]],
  voice: ['sam', '!vc lock', 'Your voice channel is locked.', [['Channel', 'sam’s room'], ['New joins', 'Blocked']]],
  fun: ['adam', '!hug @lina', 'adam gives lina a warm hug. 🤗', []],
};

export default function Demo() {
  const [tab, setTab] = useState('levels');
  const [user, command, reply, rows] = SCENES[tab];
  return (
    <div className="window">
      <div className="channels" role="group" aria-label="Pick a feature">
        <b>Your server</b>
        {Object.keys(SCENES).map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}><span aria-hidden="true">#</span>{name}</button>
        ))}
      </div>
      <Chat channel={tab}>
        <Message name={user} bot={false}><p>{command}</p></Message>
        <Message>
          <p>{reply}</p>
          {rows.length > 0 && <dl className="card-reply">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </Message>
        <p className="composer" aria-hidden="true">Message #{tab}</p>
      </Chat>
    </div>
  );
}
