'use client';
import { useEffect, useState } from 'react';
import { Chat, Message } from './Preview';
import { withMentions } from './Mentions';

// Each reply mirrors what the bot really sends: its wording, colors, buttons and the rank card it draws
const COIN = <img className="coin" src="https://cdn.discordapp.com/emojis/1586467132043034774.png" alt="🪙" />;
const Box = ({ color = '#5865f2', children }) => <div className="reply-embed" style={{ borderLeftColor: color }}>{children}</div>;
const At = ({ children }) => <span className="mention">{children}</span>;
const GREEN = '#2ecc71';

// A live GIF from the same two services the bot asks, in the same order
const GIFS = [['https://nekos.best/api/v2/hug', (d) => d.results[0].url], ['https://api.waifu.pics/sfw/hug', (d) => d.url]];

function HugReply() {
  const [gif, setGif] = useState(null); // null: loading, '': none available
  useEffect(() => {
    let live = true;
    (async () => {
      for (const [url, pick] of GIFS) {
        try {
          const response = await fetch(url);
          if (!response.ok) continue;
          const found = pick(await response.json());
          if (live) setGif(found);
          return;
        } catch {} // try the next service
      }
      if (live) setGif('');
    })();
    return () => { live = false; };
  }, []);

  return (
    <div>
      <Box>
        {gif === '' && <span className="face" aria-hidden="true">L</span>}
        <p><At>@adam</At> tackles <At>@lina</At> with a surprise hug!</p>
        {gif !== '' && <div className="gif">{gif && <img src={gif} alt="Animated hug" onError={() => setGif('')} />}</div>}
        <small>Hugged each other 3 times</small>
      </Box>
      <div className="reply-buttons"><span className="primary">🤗 Hug back</span></div>
    </div>
  );
}

// channel: [who, command, reply]
const SCENES = {
  levels: ['lina', '!rank', <img key="r" className="rankcard" src="/demo-rank.png" alt="Rank card for lina: level 5, server rank 3" />],
  music: ['sam', '!play lofi beats', <Box key="m" color={GREEN}><p>✅ Added to the queue: <a>lofi beats to study to</a> <code>3:12</code></p></Box>],
  moderation: ['mod', '!timeout @spammer 10m Spamming', <Box key="t" color={GREEN}><b>Member timed out</b><p><strong>Member:</strong> <At>@spammer</At><br /><strong>Duration:</strong> 10m<br /><strong>Expires:</strong> <span className="stamp">January 1, 2027 at 12:10 PM</span><br /><strong>Reason:</strong> Spamming</p></Box>],
  tickets: ['nour', '!ticket', <Box key="k" color="#3498db"><p>Need help? Press the button on the ticket panel.</p></Box>],
  utility: ['adam', '!remind 2h Check the oven', <div key="u"><p>⏰ Reminder was set for <span className="stamp">January 1, 2027 at 2:00 PM</span> (<span className="stamp">in 2 hours</span>). Number: <strong>#1</strong>.<br />Where should I send it?</p><div className="reply-buttons"><span className="go">Send here</span><span>Send in DM</span></div></div>],
  economy: ['lina', '!daily', <Box key="d"><b>Daily bowl</b><p>You claimed {COIN} <strong>250</strong>.</p><dl><div><dt>Streak</dt><dd>3 day(s), weekly bonus in 4</dd></div><div><dt>Balance</dt><dd>{COIN} <strong>1,250</strong></dd></div></dl></Box>],
  voice: ['sam', '!vc lock', <Box key="v" color={GREEN}><p>✅ Locked. Use <code>/vc permit</code> to let someone in.</p></Box>],
  fun: ['adam', '!hug @lina', <HugReply key="h" />],
};

export default function Demo() {
  const [tab, setTab] = useState('levels');
  const [user, command, reply] = SCENES[tab];
  return (
    <div className="window">
      <div className="channels" role="group" aria-label="Pick a feature">
        <b>Your server</b>
        {Object.keys(SCENES).map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}><span aria-hidden="true">#</span>{name}</button>
        ))}
      </div>
      <Chat channel={tab}>
        <Message name={user} bot={false}><p>{withMentions(command)}</p></Message>
        <Message>{reply}</Message>
        <p className="composer" aria-hidden="true">Message #{tab}</p>
      </Chat>
    </div>
  );
}
