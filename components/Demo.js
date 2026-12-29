'use client';
import { useState } from 'react';
import { Chat, Message } from './Preview';

const SCENES = {
  Levels: ['lina', '!rank', 'Level 5 with 800 XP. Level 6 is next.'],
  Music: ['sam', '!play lofi beats', 'Added lofi beats to the queue.'],
  Moderation: ['mod', '!timeout @spammer 10m Spamming', 'spammer is timed out for 10 minutes.'],
  Tickets: ['nour', '!ticket', 'Here are your open tickets and how to get help.'],
  Utility: ['adam', '!remind 2h Check the oven', 'I will remind you in 2 hours.'],
};

export default function Demo() {
  const [tab, setTab] = useState('Levels');
  const [user, command, reply] = SCENES[tab];
  return (
    <div className="window">
      <div className="tabs">
        {Object.keys(SCENES).map((name) => (
          <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>
      <Chat channel={tab.toLowerCase()} key={tab}>
        <Message name={user} bot={false}><p>{command}</p></Message>
        <Message><p>{reply}</p></Message>
      </Chat>
    </div>
  );
}
