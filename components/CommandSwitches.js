'use client';
import Toast from './Toast';
import InfoTip from './InfoTip';
import { useEffect, useState } from 'react';
import SaveBar from './SaveBar';
import Mention from './Mention';
import { saveToggles } from '../lib/actions';

const CATEGORIES = ['moderation', 'utility', 'fun', 'economy', 'levels', 'music', 'voice', 'tickets', 'welcome', 'general'];
// The bot never lets these be switched off
const PROTECTED = ['command', 'help', 'prefix', 'blacklist', 'servers'];
const title = (s) => s[0].toUpperCase() + s.slice(1);

// Same order as the bot: the command, then its parent groups, then its category
// Channel rules beat server rules
function enabled(scopes, { name, category }) {
  const words = name.split(' ');
  const keys = [...words.map((_, i) => `cmd:${words.slice(0, words.length - i).join(' ')}`), `cat:${category}`];
  for (const rules of scopes) {
    const key = keys.find((k) => k in rules);
    if (key) return rules[key];
  }
  return true;
}

export default function CommandSwitches({ guild, prefix, commands, rules, readOnly, channels, channelRules }) {
  // Scope '' is the whole server, otherwise a channel ID
  const [saved, setSaved] = useState(() => ({ ...channelRules, '': rules ?? {} }));
  // Switches changed but not saved yet, keyed by scope and target
  const [edits, setEdits] = useState({});
  const [channel, setChannel] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  // The loading screen shows first, so the browser and Next miss the #category in the link
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
  const keyOf = (target) => (CATEGORIES.includes(target) ? `cat:${target}` : `cmd:${target}`);
  const all = { ...saved };
  for (const { scope, target, on } of Object.values(edits)) all[scope] = { ...all[scope], [keyOf(target)]: on };
  const changes = Object.values(edits);
  const scopes = channel ? [all[channel] ?? {}, all['']] : [all['']];
  // A leading prefix or slash is ignored, so "!ban" and "/ban" both find ban
  let needle = query.trim().toLowerCase();
  const start = [prefix.toLowerCase(), '/'].find((p) => needle.startsWith(p));
  if (start) needle = needle.slice(start.length);
  const found = commands.filter((c) => [c.name, ...c.aliases, c.category, c.description].join(' ').toLowerCase().includes(needle));
  const shown = CATEGORIES.filter((key) => found.some((c) => c.category === key));
  const channelName = (id) => channels?.find((c) => c.id === id)?.name ?? 'deleted channel';
  const offByChannel = Object.entries(all)
    .filter(([id]) => id)
    .map(([id, r]) => [id, Object.keys(r).filter((k) => r[k] === false)])
    .filter(([, keys]) => keys.length);

  // What the switch showed before any unsaved change
  function before(target, scope) {
    const chain = scope ? [saved[scope] ?? {}, saved['']] : [saved['']];
    const command = commands.find((c) => c.name === target);
    if (command) return enabled(chain, command);
    return chain.find((r) => keyOf(target) in r)?.[keyOf(target)] ?? true;
  }

  function set(target, on, scope = channel) {
    setEdits((current) => {
      const next = { ...current, [`${scope}|${target}`]: { scope, target, on } };
      if (on === before(target, scope)) delete next[`${scope}|${target}`];
      return next;
    });
  }

  async function save() {
    setBusy(true); setError('');
    try {
      await saveToggles(guild, changes.map(({ scope, target, on }) => ({ target, on, channel: scope })));
      setSaved(all);
      setEdits({});
    } catch { setError('Could not save your changes. Try again.'); }
    setBusy(false);
  }

  return (
    <>
      <h1>Commands<InfoTip text={readOnly ? 'Everything Flipsy can do in this server.' : 'Choose where the switches apply. Channel settings take priority over server settings. Changes reach Flipsy in about 10 seconds.'} /></h1>
      {!readOnly && !rules && <p>Update and restart Flipsy to use the switches.</p>}
      {error && <Toast kind="error" text={error} onDone={() => setError('')} />}
      {!readOnly && channels && (
        <>
          <p className="scope">
            <label htmlFor="scope">Switches apply to</label>
            <select id="scope" value={channel} onChange={(e) => setChannel(e.target.value)}>
              <option value="">The whole server</option>
              {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
            </select>
          </p>
          <section className="card">
            <h3>Turned off in channels</h3>
            {offByChannel.length === 0 && <p>Nothing is turned off in a specific channel.</p>}
            {offByChannel.map(([id, keys]) => (
              <div key={id} className="offrow">
                <b><Mention name={channelName(id)} /></b>
                {keys.map((k) => {
                  const target = k.slice(4);
                  const label = k.startsWith('cat:') ? `${title(target)} category` : prefix + target;
                  return <button key={k} type="button" title={`Turn ${label} back on`} onClick={() => set(target, true, id)}>{label} <span aria-hidden="true">×</span></button>;
                })}
              </div>
            ))}
          </section>
        </>
      )}
      <div className="finder">
        <input type="search" className="search" aria-label="Search commands" placeholder="Search by name, alias or what it does" value={query} onChange={(e) => setQuery(e.target.value)} />
        <nav className="jump" aria-label="Categories">
          {shown.map((c) => <a key={c} href={`#${c}`}>{title(c)}</a>)}
        </nav>
      </div>
      <p role="status">{needle && (found.length ? `${found.length} ${found.length === 1 ? 'command' : 'commands'} found` : 'No command matches. Try another word.')}</p>
      {shown.map((category) => (
        <section key={category} id={category} className={readOnly ? 'commandgroup three' : 'commandgroup'}>
          <h2>{title(category)}</h2>
          <div>
            {found.filter((c) => c.category === category).map((c) => {
              const locked = PROTECTED.includes(c.name.split(' ')[0]);
              const on = locked || (!!rules && enabled(scopes, c));
              const off = !locked && rules && !enabled([all['']], c);
              return (
                <article key={c.name} className="card">
                  <header>
                    <h3>{prefix}{c.name}</h3>
                    {readOnly ? off && <small>Turned off here</small> : locked ? <small>Always on</small> : (
                      <input type="checkbox" role="switch" aria-label={`${c.name} command`} checked={on} disabled={!rules || busy} onChange={(e) => set(c.name, e.target.checked)} />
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
      {!readOnly && <SaveBar count={changes.length} busy={busy} onSave={save} onDiscard={() => setEdits({})} />}
    </>
  );
}
