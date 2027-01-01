import Reading from '../../components/Reading';
import '../../components/legal.css';
import CopyCode from '../../components/CopyCode';
import { Chat, Message, TagBody } from '../../components/Preview';
import './docs.css';

export const metadata = { title: 'TagScript docs', description: 'The blocks you can use in Flipsy tags, triggers, greetings and embeds, with examples.' };

const at = <span className="mention">@Sam</span>;

// [block, what it does, script, what a member types, what Flipsy answers]
const SECTIONS = [
  ['Basics', 'Plain text is sent as written. Anything in braces is a block that Flipsy replaces first.', [
    ['{name:value}', 'Some blocks take a value or a (setting), and blocks can sit inside each other.', 'Hey {user}! {random:Good to see you~Welcome back}.', '!tag hi', <p key="r">Hey {at}! Welcome back.</p>],
  ]],
  ['Variables', 'Who is reading, where, and how many.', [
    ['{user} {server} {membercount}', 'Also {username}, {user.id}, {server.id}, {channel}, {channel.name} and {role}.', '{user} is one of {membercount} members of {server}.', '!tag count', <p key="r">{at} is one of 128 members of Flipsy Home.</p>],
    ['{args}', 'The text typed after a tag name. {1} and {2} are its first and second words. Tags only.', 'You picked {1}. All of it: {args}', '!tag pick red blue', <p key="r">You picked red. All of it: red blue</p>],
    ['{=(name):value}', 'Saves a value to use later. {//:note} is a comment that shows nothing.', '{=(pet):cat}{//:change me}My pet is a {pet}.', '!tag pet', <p key="r">My pet is a cat.</p>],
  ]],
  ['Members, server and channel', 'Ask for one detail by putting its name in brackets.', [
    ['{user(…)} {target(…)}', 'id, name, mention, avatar, color, position, roleids, created_at and joined_at. {target} is the first person mentioned, or you.', '{target(name)} joined on {strf({target(joined_at)}):%d %B %Y}.', '!tag joined @Sam', <p key="r">sam joined on 15 January 2024.</p>],
    ['{server(…)} {channel(…)}', 'Server: id, icon, owner, random, members, roles, channels, created_at. Channel: id, mention, topic, slowmode, position.', '{server} has {server(channels)} channels and {server(roles)} roles.', '!tag about', <p key="r">Flipsy Home has 24 channels and 12 roles.</p>],
  ]],
  ['Lists and words', 'Take text apart. {args(…)} counts from 1, lists count from 0.', [
    ['{args(2)} {args(+2)} {args(2+)}', 'One word, everything up to it, or everything from it. Add :delimiter to split on something else, on any variable.', 'Second: {args(2)}. Rest: {args(2+)}', '!tag words a b c', <p key="r">Second: b. Rest: b c</p>],
    ['{list(n):…} {cycle(n):…}', 'Picks item n of a~b~c. cycle wraps around. {index(word):…} gives a position and {contains(word):…} says true or false.', '{list(1):red~green~blue} and {cycle(4):red~green~blue}', '!tag colors', <p key="r">green and green</p>],
    ['{ord:n} {join(x):…}', 'ord writes 1st, 2nd, 3rd. join puts x wherever there was a space.', 'You are our {ord:{membercount}} member. {join(-):one two}', '!tag place', <p key="r">You are our 128th member. one-two</p>],
    ['{{name}}', 'Double braces read the variable that another value names, which makes a neat switch.', '{=(cat):Meow}{=(dog):Woof}{{args}}', '!tag say dog', <p key="r">Woof</p>],
  ]],
  ['Logic', 'Choose what to say. Compare with ==, !=, >, <, >= or <=.', [
    ['{if(condition):then|else}', 'Shows the first part when the condition is true, otherwise the second.', '{if({args}==):Tell me your name!|Hi, {args}!}', '!tag greet Sam', <p key="r">Hi, Sam!</p>],
    ['{any(a|b):…} {all(a|b):…}', 'any needs one condition to be true, all needs every one. {not:condition} flips one.', '{all({1}>0|{1}<11):Picked {1}.|Pick 1 to 10.}', '!tag num 42', <p key="r">Pick 1 to 10.</p>],
    ['{stop(condition):message}', 'Ends the script with your message when the condition is true.', '{stop({args}==):Tell me what to search.}Searching for {args}…', '!tag find', <p key="r">Tell me what to search.</p>],
    ['{break(condition):message}', 'Sends only the message when true, but the rest still runs, so embed blocks still count.', 'Welcome! {break({args}==):Tell me your name.}', '!tag in', <p key="r">Tell me your name.</p>],
  ]],
  ['Math and text', 'Count and reshape text.', [
    ['{math:expression}', 'Supports + - * / % ^, brackets, pi, e, abs, round, trunc, sin, cos, tan, exp, log, ln, log2 and sgn. {m:…}, {calc:…} and {+:…} work too.', 'Total: {math:(2+3)*4}', '!tag total', <p key="r">Total: 20</p>],
    ['{upper:…} {replace(a,b):…}', 'Also {lower:…}, {len:…}, {in(word):…}, {urlencode:…} and {urldecode:…}.', '{upper:loud} and {replace(cat,dog):I love my cat}', '!tag text', <p key="r">LOUD and I love my dog</p>],
  ]],
  ['Random and time', 'Pick something, or show the time.', [
    ['{random:a~b~c}', '{choose:a|b|c} does the same with pipes. {random(seed):…} always gives the same pick.', 'The coin says {random:heads~tails}.', '!tag coin', <p key="r">The coin says heads.</p>],
    ['{range:1-6} {strf:%A}', 'A whole number in a range, and today’s date in UTC. {unix} is the time in seconds.', 'You rolled {range:1-6} on a {strf:%A}.', '!tag roll', <p key="r">You rolled 4 on a Thursday.</p>],
    ['{5050:…} {rangef:1-2} {#:4|a,b}', 'A coin flip that shows the text or nothing, a number with one decimal, and a weighted pick.', '{#:4|Common,Rare} drop, weight {rangef:1-2} kg.{5050: Lucky!}', '!tag drop', <p key="r">Common drop, weight 1.4 kg. Lucky!</p>],
    ['{td:date}', 'Time between now and a UTC date written as yyyy-mm-dd HH:MM:SS.', 'Party in {td:2030-01-01 00:00:00}.', '!tag party', <p key="r">Party in 3 years.</p>],
  ]],
  ['Embeds', 'Every box of every embed editor runs TagScript: title, description, fields, author, footer, links, images and the plain message above.', [
    ['{=(name):value} across parts', 'The description runs first, so what it saves can be used in any other box. Here the title box holds {topic}.', '{=(topic):Rules}Read the {lower:{topic}}.', '!tag rules',
      <TagBody key="r" embed tag={{ title: '{topic}', content: '{=(topic):Rules}Read the {lower:{topic}}.', options: { color: 'f38ba8', footer: '{server}', thumbnail: '{server(icon)}' } }} />],
    ['{embed(part):value}', 'Sets title, description, url, color (#rrggbb), image, thumbnail, footer, footericon, author, authoricon, field (name|value|true) or timestamp (now). It wins over the editor box.', '{embed(title):{server}}{embed(description):Stay on topic.}{embed(color):#f38ba8}{embed(field):Members|{membercount}|true}{embed(timestamp):now}', '!tag info',
      <TagBody key="r" tag={{ content: '{embed(title):{server}}{embed(description):Stay on topic.}{embed(color):#f38ba8}{embed(field):Members|{membercount}|true}{embed(timestamp):now}' }} />],
  ]],
  ['Actions', 'These run on the message that set off a trigger, or a tag sent with the prefix.', [
    ['{react:emoji~emoji}', 'Adds up to 5 reactions to the member’s message.', 'Vote now! {react:👍~👎}', '!tag vote', <p key="r">Vote now!</p>, '👍 👎'],
    ['{delete}', 'Removes the member’s message. Flipsy needs Manage Messages.', '{delete}This stays, your command doesn’t.', '!tag quiet', <p key="r">This stays, your command doesn’t.</p>],
  ]],
];
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const NAMES = [...SECTIONS.map(([name]) => name), 'Limits'];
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
            {entries.map(([block, about, script, typed, answer, reactions]) => (
              <article className="entry" key={block}>
                <h3><code>{block}</code></h3>
                <p>{about}</p>
                <div className="demo">
                  <CopyCode text={script} />
                  <Chat channel="general">
                    <Message name="Sam" bot={false}><p>{typed}</p>{reactions && <p>{reactions}</p>}</Message>
                    <Message>{answer}</Message>
                  </Chat>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
      <section id="limits" data-n={SECTIONS.length}>
        <div className="heading"><span>{NAMES.length}</span><h2>Limits</h2></div>
        <div>
          <p className="short">Scripts are kept small and safe.</p>
          <p>A run stops after about 500 blocks or 6,000 characters, and text replies are cut to 2,000 characters. Tags and triggers never ping anyone.</p>
          <p>Tickets, panels and dashboard posts have no typed words, and some have no member, so a variable with no value there stays as typed.</p>
          <p>Command, require, blacklist, dm, redirect, override and uses blocks aren’t supported.</p>
        </div>
      </section>
    </main>
  );
}
