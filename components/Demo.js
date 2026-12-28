'use client';
import { useState } from 'react';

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
      <div className="screen" key={tab}>
        <div className="msg"><span className="avatar">{user[0].toUpperCase()}</span><p><strong>{user}</strong><br />{command}</p></div>
        <div className="msg"><img src="/logo.png" alt="" className="avatar" /><p><strong>Flipsy</strong> <em>APP</em><br />{reply}</p></div>
      </div>
    </div>
  );
}
