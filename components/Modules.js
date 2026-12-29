'use client';
import { useState } from 'react';
import { Chat, Message } from './Preview';

// Replace with Flipsy's real features
export const MODULES = [
  { id: 'welcome', name: 'Welcome messages', reply: 'Welcome @sam! Say hi to everyone.' },
  { id: 'automod', name: 'Automod', reply: 'Removed a spam link in #general.' },
  { id: 'levels', name: 'Levels', reply: '@lina reached level 5.' },
  { id: 'giveaways', name: 'Giveaways', reply: 'Giveaway started. Press the button to enter.' },
];

export default function Modules() {
  const [on, setOn] = useState({ welcome: true });
  const active = MODULES.filter((m) => on[m.id]);

  return (
    <div className="modules">
      <ul>
        {MODULES.map((m) => (
          <li key={m.id}>
            <label>
              {m.name}
              <input type="checkbox" role="switch" checked={!!on[m.id]}
                onChange={(e) => setOn({ ...on, [m.id]: e.target.checked })} />
            </label>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        <Chat channel="general">
          {active.length === 0 && <p>Turn on a switch to see Flipsy work.</p>}
          {active.map((m) => <Message key={m.id}><p>{m.reply}</p></Message>)}
        </Chat>
      </div>
    </div>
  );
}
