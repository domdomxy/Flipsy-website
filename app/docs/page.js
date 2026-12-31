import Legal from '../../components/Legal';

export const metadata = { title: 'TagScript docs', description: 'The blocks you can use in Flipsy tags, triggers, greetings and embeds.' };

const HIGHLIGHTS = [['Braces run', 'Plain text is sent as written. Blocks in braces are replaced.'],
  ['Safe to type', 'A block Flipsy doesn’t know is left as typed.'], ['No pings', 'Tags and triggers never ping anyone.']];
const code = (text) => ({ code: text });

const SECTIONS = [
  ['Basics', 'A block is a name, sometimes with a value.', 'Write `{name}`, `{name:value}` or `{name(setting):value}`. Blocks can sit inside other blocks, and inner ones run first.', code('Hey {user}! {random:Good to see you~Welcome back}.')],
  ['Variables', 'Who, where and how many.', ['`{user}` mentions the member. Also `{username}` and `{user.id}`.', '`{server}`, `{membercount}` and `{server.id}`.', '`{channel}`, `{channel.name}` and `{role}`.', '`{args}` is the text typed after a tag name. `{1}`, `{2}` are its words. Tags only.', '`{=(pet):cat}` saves a value; `{pet}` reads it.', '`{//:note}` is a comment and shows nothing.']],
  ['Logic', 'Choose what to say.', 'Compare with `==`, `!=`, `>`, `<`, `>=`, `<=`.', ['`{if(condition):then|else}`', '`{any(a|b):then|else}` passes if one is true. `{all(a|b):then|else}` needs every one.', '`{not:condition}` gives true or false.', '`{stop(condition):message}` ends the script with the message.'], code('{if({args}==):Tell me your name!|Hi, {args}!}')],
  ['Math and text', 'Count and reshape text.', ['`{math:(2+3)*4}`, also `{m:…}` or `{calc:…}`.', '`{upper:text}`, `{lower:text}`, `{len:text}`.', '`{replace(cat,dog):I love my cat}` and `{in(pie):apple pie}`.', '`{urlencode:text}` and `{urldecode:text}`.']],
  ['Random and time', 'Pick something, or show the time.', ['`{random:a~b~c}` or `{choose:a|b|c}` picks one. `{random(seed):…}` always gives the same pick for that seed.', '`{range:1-6}` gives a whole number.', '`{unix}` is the current time, and `{strf:%A}` formats it (UTC).']],
  ['Embeds', 'Build an embed from a tag.', 'These work in tags and tag triggers. Set `title`, `description`, `url`, `color` (as #rrggbb), `image`, `thumbnail`, `footer` or `author`.', code('{embed(title):{server}}{embed(color):#f38ba8}{embed(field):Members|{membercount}|true}'), 'The embed editors on this site accept variables and logic inside their own boxes.'],
  ['Actions', 'React to or remove the command message.', 'These run when a member sends a tag with the prefix.', ['`{react:👍~👎}` adds up to 5 reactions.', '`{delete}` removes the message. Flipsy needs Manage Messages.']],
  ['Limits', 'What Flipsy cuts off.', ['A run stops after about 500 blocks or 6,000 characters.', 'Text replies are cut to 2,000 characters.', 'Cooldown, role gate and redirect blocks aren’t supported.']],
];

export default function Page() {
  return <Legal path="/docs" tabs={[['/docs', 'TagScript'], ['/commands', 'Commands']]} label="Docs pages" title="TagScript reference" intro="Make tags, triggers, greetings and embeds that change with who is reading." sections={SECTIONS} highlights={HIGHLIGHTS} references={[['Discord embed limits', 'https://discord.com/developers/docs/resources/message']]} />;
}
