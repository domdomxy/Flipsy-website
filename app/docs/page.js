import { Fragment } from 'react';
import Reading from '../../components/Reading';
import '../../components/legal.css';
import CopyCode from '../../components/CopyCode';
import { Chat, Message, TagBody } from '../../components/Preview';
import './docs.css';

export const metadata = { title: 'TagScript docs', description: 'The blocks you can use in Flipsy tags, triggers, greetings and embeds, with examples.' };

// What the chat mockups know about the member typing (Sam) and anyone they mention
const SAM = { user: '@Sam', 'user.mention': '@Sam', target: '@Sam', username: 'sam', 'user(id)': '11', 'target(id)': '11', 'user(name)': 'sam', 'target(name)': 'sam', 'user(color)': '#a6e3a1', 'target(color)': '#a6e3a1' };
const MIA = { target: '@Mia', 'target(id)': '22', 'target(name)': 'mia', 'target(color)': '#f38ba8', 'target(joined_at)': '2025-03-08 10:00:00' };

// A message Sam types. The answer is worked out from the script, so a mockup can't drift from it.
function say(typed, { mention, reactions, removed } = {}) {
  const args = typed.startsWith('!tag') ? typed.split(' ').slice(2).join(' ') : typed;
  const words = Object.fromEntries(args.split(/\s+/).filter(Boolean).map((w, i) => [String(i + 1), w]));
  return { typed, reactions, removed, vars: { ...SAM, ...(mention && MIA), ...words, args, message: args } };
}
const lines = (...all) => all.join('\n');

// [block, what it does, script, messages]
const SECTIONS = [
  ['Basics', 'Plain text is sent as written. Anything in braces is a block that Flipsy replaces first.', [
    ['{name:value}', 'Some blocks take a value or a (setting), and blocks can sit inside each other. Markdown still works.',
      lines('## {random:Hey~Welcome back}, {user}!', 'You’re one of **{membercount}** people in {server}.', '-# Today is {strf:%A, %d %B}'), [say('!tag hi')]],
  ]],
  ['Variables', 'Who is reading, where, and how many.', [
    ['{user} {server} {membercount}', 'Also {username}, {user.id}, {server.id}, {channel}, {channel.name} and {role}.',
      lines('👋 {user} is here!', '> Server: **{server}** ({membercount} members)', '> Channel: {channel}', '> Need help? Ask {role}.'), [say('!tag where')]],
    ['{args}', 'The text typed after a tag name. {1} and {2} are its first and second words. A trigger gets the whole message.',
      '🍕 {user} ordered a **{1}** pizza with **{2}**.\nFull order: {args}', [say('!tag order large mushrooms')]],
    ['{=(name):value}', 'Saves a value to use later. {//:note} is a comment that shows nothing.',
      lines('{//:change these two lines for the next event}{=(event):Movie night}', '{=(when):Friday at 20:00}', '🎬 **{event}** starts {when}.', 'React if you’re coming to {lower:{event}}!'), [say('!tag event')]],
  ]],
  ['Members, server and channel', 'Ask for one detail by putting its name in brackets.', [
    ['{user(…)} {target(…)}', 'id, name, mention, avatar, color, position, roleids, created_at and joined_at. {target} is the first person mentioned, or you.',
      lines('{embed(author):{target(name)}}{embed(authoricon):{user(avatar)}}', '{embed(color):{target(color)}}', '{embed(description):{if({user(id)}=={target(id)}):That’s you, {user}!|{user} is checking out {target}.}}', '{embed(field):Joined|{strf({target(joined_at)}):%d %B %Y}|true}', '{embed(field):ID|{target(id)}|true}'),
      [say('!tag who @Mia', { mention: true })]],
    ['{server(…)} {channel(…)}', 'Server: id, icon, owner, random, members, roles, channels, created_at. Channel: id, mention, topic, slowmode, position.',
      lines('{embed(title):{server}}{embed(thumbnail):{server(icon)}}', '{embed(field):Owner|{server(owner)}|true}', '{embed(field):Members|{server(members)}|true}', '{embed(field):Channels|{server(channels)}|true}', '{embed(footer):Since {strf({server(created_at)}):%B %Y}}'),
      [say('!tag about')]],
  ]],
  ['Lists and words', 'Take text apart. {args(…)} counts from 1, lists count from 0.', [
    ['{args(2)} {args(+2)} {args(2+)}', 'One word, everything up to it, or everything from it. Add :delimiter to split on something else, on any variable.',
      lines('📝 Title: **{args(1):|}**', 'Details: {args(2):|}'), [say('!tag suggest Game night|Let’s play on Saturdays')]],
    ['{list(n):…} {cycle(n):…}', 'Picks item n of a~b~c. cycle wraps around. {index(word):…} gives a position and {contains(word):…} says true or false.',
      '{=(medals):🥇~🥈~🥉}\n{list({math:{1}-1}):{medals}} Place {1} takes the **{cycle({1}):Bronze~Gold~Silver}** prize.', [say('!tag medal 1'), say('!tag medal 2')]],
    ['{ord:n} {join(x):…}', 'ord writes 1st, 2nd, 3rd. join puts x wherever there was a space.',
      '🎉 {user} is our **{ord:{membercount}}** member!\nChannel-safe name: `{join(-):{lower:{args}}}`', [say('!tag milestone Party Time Room')]],
    ['{{name}}', 'Double braces read the variable that another value names, which makes a neat switch.',
      lines('{=(rules):📜 Be kind and stay on topic.}', '{=(roles):🎭 Pick your roles in {channel}.}', '{=(help):🎫 Open a ticket and {role} will answer.}', '{if({contains({1}):rules roles help}==true):{{1}}|Try `!tag faq rules`, `roles` or `help`.}'),
      [say('!tag faq help'), say('!tag faq pizza')]],
  ]],
  ['Logic', 'Choose what to say. Compare with ==, !=, >, <, >= or <=.', [
    ['{if(condition):then|else}', 'Shows the first part when the condition is true, otherwise the second.',
      '{if({user(id)}=={target(id)}):🤗 Mention someone to hug!|🤗 {user} hugs {target}!}', [say('!tag hug'), say('!tag hug @Mia', { mention: true })]],
    ['{any(a|b):…} {all(a|b):…}', 'any needs one condition to be true, all needs every one. {not:condition} flips one.',
      '{all({1}>=1|{1}<=10):{if({1}==7):🎯 Bullseye!|You picked {1}. The lucky number was 7.}|⚠️ Pick a number from 1 to 10.}', [say('!tag guess 7'), say('!tag guess 4'), say('!tag guess 42')]],
    ['{stop(condition):message}', 'Ends the script with your message when the condition is true.',
      '{stop({args}==):❓ Usage: `!tag search <words>`}🔎 [Results for {args}](https://duckduckgo.com/?q={urlencode(+):{args}})', [say('!tag search'), say('!tag search discord markdown')]],
    ['{break(condition):message}', 'Sends only the message when true, but the rest still runs, so embed blocks still count.',
      '{break({args}==):Tell me what you’re reporting.}✅ Thanks {user}, {role} will look at: *{args}*', [say('!tag bug'), say('!tag bug the music stops')]],
  ]],
  ['Math and text', 'Count and reshape text.', [
    ['{math:expression}', 'Supports + - * / % ^, brackets, pi, e, abs, round, trunc, sin, cos, tan, exp, log, ln, log2 and sgn. {m:…}, {calc:…} and {+:…} work too.',
      lines('{=(each):{math:round({1}/{2})}}', '🧾 **{1}** split {2} ways is about **{each}** each.', 'With a 10% tip: {math:round({each}*1.1)}'), [say('!tag split 120 4')]],
    ['{upper:…} {replace(a,b):…}', 'Also {lower:…}, {len:…}, {in(word):…}, {urlencode:…} and {urldecode:…}.',
      '📣 **{upper:{args}}**\n👏 {replace( , 👏 ):{args}} 👏\n-# {len:{args}} characters', [say('!tag hype we did it')]],
  ]],
  ['Random and time', 'Pick something, or show the time.', [
    ['{random:a~b~c}', '{choose:a|b|c} does the same with pipes. {random(seed):…} always gives the same pick, so a seed of {user(id)} suits each member.',
      '🎱 *{args}*\n**{random:It is certain.~Ask again later.~Very doubtful.}**\nYour lucky colour: {random({user(id)}):green~blue~pink}', [say('!tag 8ball Will I win today?')]],
    ['{range:1-6} {strf:%A}', 'A whole number in a range, and the date in UTC. {unix} is the time in seconds.',
      '{=(a):{range:1-6}}{=(b):{range:1-6}}🎲 {user} rolled **{a}** and **{b}**: {math:{a}+{b}}{if({a}=={b}): (doubles!)}', [say('!tag dice')]],
    ['{5050:…} {rangef:1-2} {#:4|a,b}', 'A coin flip that shows the text or nothing, a number with one decimal, and a weighted pick.',
      '🎣 {user} caught a **{#:6|sardine,3|salmon,1|golden koi}** weighing {rangef:1-9} kg.{5050:\n✨ Bonus: a pearl was inside!}', [say('!tag fish')]],
    ['{date} {timestamp(now)}', 'A Discord timestamp that each reader sees in their own timezone (the preview shows yours). Add a style, t T d D f F or R, and a date or unix time: {date(R):2030-01-01}. Use it in descriptions, fields and messages; titles and footers show the raw code, so use {strf} there. {unix} and {currenttime} give the plain number of seconds.',
      lines('🕒 Posted {timestamp(now)}', '📅 Today is {date(D)}', '⏳ New Year 2030 is {date(R):2030-01-01}', '-# Unix time: {unix}'), [say('!tag time')]],
    ['{td:date}', 'Time between now and a UTC date written as yyyy-mm-dd HH:MM:SS.',
      lines('{=(date):2030-01-01 00:00:00}', '🎆 **{td:{date}}** to go', '-# {strf({date}):%A, %d %B %Y} at {strf({date}):%H:%M} UTC'), [say('!tag countdown')]],
  ]],
  ['Embeds', 'Every box of every embed editor runs TagScript: title, description, fields, author, footer, links, images and the plain message above.', [
    ['{=(name):value} across parts', 'The description runs first, so what it saves can be used in any other box. Here the title, footer and message above all use {topic}.',
      '{=(topic):Giveaway}React with 🎉 to enter the {lower:{topic}}.', [say('!tag win')],
      { title: '🎁 {topic}', options: { color: 'f9e2af', above: '{user}, a new {lower:{topic}} is open!', footer: '{topic} in {server}', thumbnail: '{server(icon)}' } }],
    ['{embed(part):value}', 'Sets title, description, url, color (#rrggbb), image, thumbnail, footer, footericon, author, authoricon, field (name|value|true) or timestamp (now). It wins over the editor box.',
      lines('{embed(title):📋 {server} rules}{embed(url):https://discord.com/guidelines}', '{embed(description):Read these before posting, {user}.}', '{embed(color):#f38ba8}', '{embed(field):1. Be kind|No insults or harassment.}', '{embed(field):2. Stay on topic|Use the right channel.}', '{embed(footer):{membercount} members agree}{embed(timestamp):now}'),
      [say('!tag rules')]],
  ]],
  ['Actions', 'These run on the message that set off a trigger, or a tag sent with the prefix.', [
    ['{react:emoji~emoji}', 'Adds up to 5 reactions to the member’s message.', '🗳️ **{args}**\n👍 yes, 👎 no{react:👍~👎}', [say('!tag vote pizza Friday?', { reactions: '👍 1   👎 1' })]],
    ['{delete}', 'Removes the member’s message. Flipsy needs Manage Messages.', '{delete}📢 **Announcement:** {args}', [say('!tag announce Events move to Sundays.', { removed: true })]],
  ]],
];
// Mockups for blocks that act on Discord: the chat shows what happens, not only the reply
const Sam = ({ children }) => <Message name="Sam" bot={false}>{children}</Message>;
const Bot = ({ children }) => <Message>{children}</Message>;
const Card = ({ title, color = '#a6e3a1', children }) => <div className="embed" style={{ borderColor: color }}><b>{title}</b><p>{children}</p></div>;
const Step = ({ label, channel = 'general', children }) => <figure className="step"><figcaption>{label}</figcaption><Chat channel={channel}>{children}</Chat></figure>;

const CONTROL = [
  ['{command:name arguments}', 'Runs a Flipsy command as the member, up to 3 per tag. {c:…} and {cmd:…} work too. It runs only if both the member and whoever saved the tag may use it.',
    '🔨 Reporting {target}…\n{command:warn {target(id)} Spamming}',
    <>
      <Step label="A moderator uses it"><Sam><p>!tag strike @Mia</p></Sam><Bot><p>🔨 Reporting <span className="mention">@Mia</span>…</p></Bot><Bot><Card title="⚠️ Warning issued" color="#f9e2af">Mia was warned. Reason: Spamming</Card></Bot></Step>
      <Step label="A regular member tries"><Sam><p>!tag strike @Mia</p></Sam><Bot><p>🔨 Reporting <span className="mention">@Mia</span>…</p></Bot><Bot><Card title="Missing permission" color="#f38ba8">You can’t use that command.</Card></Bot></Step>
    </>],
  ['{override}', 'Lets members run the tag’s commands without having the permission themselves. The person who saved the tag must have it.',
    '{override}{command:slowmode 10}🐢 Slowmode is on, thanks {user}.',
    <Step label="Saved by an admin, used by anyone"><Sam><p>!tag calm</p></Sam><Bot><p>🐢 Slowmode is on, thanks <span className="mention">@Sam</span>.</p></Bot><Bot><Card title="⏱️ Slowmode">Members can send one message every 10 seconds.</Card></Bot></Step>],
  ['{require(role,#channel):message}', 'Only members with one of the listed roles, or in one of the listed channels, get the tag. Others get your message.',
    '{require(VIP,Moderator):🔒 This one is for VIPs.}✨ Your secret code is **FLIP-42**.',
    <>
      <Step label="With the VIP role"><Sam><p>!tag code</p></Sam><Bot><p>✨ Your secret code is <b>FLIP-42</b>.</p></Bot></Step>
      <Step label="Without it"><Sam><p>!tag code</p></Sam><Bot><p>🔒 This one is for VIPs.</p></Bot></Step>
    </>],
  ['{blacklist(role,#channel):message}', 'The opposite: members with a listed role, or in a listed channel, are turned away.',
    '{blacklist(#general):🎮 Use this in #games.}🎲 Let’s play!',
    <>
      <Step label="In #general" channel="general"><Sam><p>!tag play</p></Sam><Bot><p>🎮 Use this in #games.</p></Bot></Step>
      <Step label="In #games" channel="games"><Sam><p>!tag play</p></Sam><Bot><p>🎲 Let’s play!</p></Bot></Step>
    </>],
  ['{dm}', 'Sends the answer to the member’s direct messages instead of the channel.',
    '{dm}{delete}🔑 The Wi-Fi password for the meetup is **paper-lantern**.',
    <>
      <Step label="In the channel"><Sam><p><s>!tag wifi</s></p><small>Removed by Flipsy</small></Sam></Step>
      <Step label="In your direct messages" channel="Flipsy"><Bot><p>🔑 The Wi-Fi password for the meetup is <b>paper-lantern</b>.</p></Bot></Step>
    </>],
  ['{redirect(#channel)}', 'Posts the answer in another channel. Whoever saved the tag must be able to send messages there.',
    '{redirect(#suggestions)}💡 **Idea from {user}:** {args}{react:✅}',
    <>
      <Step label="Typed in #general"><Sam><p>!tag idea Movie night</p><p>✅ 1</p></Sam></Step>
      <Step label="Appears in #suggestions" channel="suggestions"><Bot><p>💡 <b>Idea from <span className="mention">@Sam</span>:</b> Movie night</p></Bot></Step>
    </>],
  ['{uses}', 'How many times this tag has been used, counting this one.',
    '🍪 The cookie jar has been raided **{uses}** times.',
    <Step label="Two uses in a row"><Sam><p>!tag cookie</p></Sam><Bot><p>🍪 The cookie jar has been raided <b>41</b> times.</p></Bot><Sam><p>!tag cookie</p></Sam><Bot><p>🍪 The cookie jar has been raided <b>42</b> times.</p></Bot></Step>],
];
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const NAMES = [...SECTIONS.map(([name]) => name), 'Commands and control', 'Limits'];
const HIGHLIGHTS = [
  ['Braces are blocks', 'Flipsy swaps them out before sending. Everything else is sent as written.'],
  ['Try it by copying', 'Every block has a script you can copy, next to what Flipsy would answer.'],
  ['Nothing breaks', 'A block Flipsy doesn’t know is left exactly as typed.'],
];

export default function Page() {
  return (
    <main className="legal docs">
      <Reading />
      <header>
        <h1>TagScript reference</h1>
        <p>Make tags, triggers, greetings, tickets and embeds that change with who is reading.</p>
        <dl>{HIGHLIGHTS.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </header>
      <ol className="toc" aria-label="On this page">
        {NAMES.map((name, i) => <li key={name}><a href={`#${slug(name)}`}><span>{i + 1}</span>{name}</a></li>)}
      </ol>
      {SECTIONS.map(([name, short, entries], i) => (
        <section key={name} id={slug(name)} data-n={i}>
          <div className="heading"><span>{i + 1}</span><h2>{name}</h2></div>
          <div>
            <p className="short">{short}</p>
            {entries.map(([block, about, script, said, look]) => (
              <article className="entry" key={block}>
                <h3><code>{block}</code></h3>
                <p>{about}</p>
                <div className="demo">
                  <CopyCode text={script} />
                  <Chat channel="general">
                    {said.map(({ typed, reactions, removed, vars }) => (
                      <Fragment key={typed}>
                        <Message name="Sam" bot={false}><p>{removed ? <s>{typed}</s> : typed}</p>{removed && <small>Removed by Flipsy</small>}{reactions && <p>{reactions}</p>}</Message>
                        <Message><TagBody vars={vars} tag={{ title: look?.title, content: script, options: look?.options }} /></Message>
                      </Fragment>
                    ))}
                  </Chat>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
      <section id="commands-and-control" data-n={SECTIONS.length}>
        <div className="heading"><span>{SECTIONS.length + 1}</span><h2>Commands and control</h2></div>
        <div>
          <p className="short">Decide who gets a tag, where it goes and what it runs. These work in tags and trigger replies.</p>
          {CONTROL.map(([block, about, script, shown]) => (
            <article className="entry" key={block}>
              <h3><code>{block}</code></h3>
              <p>{about}</p>
              <div className="demo"><CopyCode text={script} /><div className="steps">{shown}</div></div>
            </article>
          ))}
        </div>
      </section>
      <section id="limits" data-n={SECTIONS.length + 1}>
        <div className="heading"><span>{NAMES.length}</span><h2>Limits</h2></div>
        <div>
          <p className="short">Scripts are kept small and safe.</p>
          <p>A run stops after about 500 blocks or 6,000 characters, and text replies are cut to 2,000 characters. Tags and triggers never ping anyone.</p>
          <p>Tickets, panels and dashboard posts have no typed words, and some have no member, so a variable with no value there stays as typed.</p>
        </div>
      </section>
    </main>
  );
}
