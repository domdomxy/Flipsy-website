'use client';
import { useState } from 'react';
import { toggleCommand } from '../lib/actions';

const CATEGORIES = ['moderation', 'utility', 'fun', 'economy', 'levels', 'music', 'voice', 'tickets', 'general'];
// The bot never lets these be switched off
const PROTECTED = ['command', 'help', 'prefix', 'blacklist', 'servers'];
const title = (s) => s[0].toUpperCase() + s.slice(1);

// Same order as the bot: the command, then its parent groups, then its category
function enabled(rules, { name, category }) {
  const words = name.split(' ');
  const keys = [...words.map((_, i) => `cmd:${words.slice(0, words.length - i).join(' ')}`), `cat:${category}`];
  return rules[keys.find((k) => k in rules)] ?? true;
}

export default function CommandSwitches({ guild, prefix, commands, rules, readOnly }) {
  const [changed, setChanged] = useState({});
  const [error, setError] = useState('');

  async function set(name, on) {
    setError('');
    setChanged((c) => ({ ...c, [name]: on }));
    try { await toggleCommand(guild, name, on); }
    catch {
      setChanged((c) => ({ ...c, [name]: !on }));
      setError(`Could not save ${name}. Try again.`);
    }
  }

  return (
    <>
      <h1>Commands</h1>
      <p role="status">{readOnly ? 'Everything Flipsy can do in this server.' : error || (rules ? 'Changes reach Flipsy in about 10 seconds. These switches apply to the whole server.' : 'Update and restart Flipsy to use the switches.')}</p>
      <nav className="jump" aria-label="Categories">
        {CATEGORIES.map((c) => <a key={c} href={`#${c}`}>{title(c)}</a>)}
      </nav>
      {CATEGORIES.map((category) => (
        <section key={category} id={category} className="commandgroup">
          <h2>{title(category)}</h2>
          <div>
            {commands.filter((c) => c.category === category).map((c) => {
              const locked = PROTECTED.includes(c.name.split(' ')[0]);
              const on = locked || (changed[c.name] ?? (rules ? enabled(rules, c) : false));
              const off = !locked && rules && !enabled(rules, c);
              return (
                <article key={c.name} className="card">
                  <header>
                    <h3>{prefix}{c.name}</h3>
                    {readOnly ? off && <small>Turned off here</small> : locked ? <small>Always on</small> : (
                      <input type="checkbox" role="switch" aria-label={`${c.name} command`} checked={on} disabled={!rules} onChange={(e) => set(c.name, e.target.checked)} />
                    )}
                  </header>
                  <p>{c.description}</p>
                  <dl>
                    {c.usage && <><dt>Usage</dt><dd><code>{prefix}{c.name} {c.usage}</code></dd></>}
                    <dt>Aliases</dt><dd>{c.aliases.length ? c.aliases.map((a) => <code key={a}>{a}</code>) : 'None'}</dd>
                    {c.examples.length > 0 && <><dt>Example</dt><dd>{c.examples.map((x) => <code key={x}>{x.replaceAll('{prefix}', prefix)}</code>)}</dd></>}
                    <dt>Who can use it</dt><dd>{c.permissions}</dd>
                  </dl>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
