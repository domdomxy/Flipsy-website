'use client';
import { useEffect, useState } from 'react';
import { Lock, Search, Copy, Check } from 'lucide-react';
import { withMentions } from '../../components/Mentions';
import commands from '../../data/commands.json';
import { Chat, Message } from '../../components/Preview';
import './commands.css';

const CATEGORIES = ['moderation', 'utility', 'fun', 'economy', 'levels', 'music', 'voice', 'tickets', 'welcome', 'general'];
const PREFIX = '!';
const title = (s) => s[0].toUpperCase() + s.slice(1);
const slug = (name) => name.replace(/ /g, '-');
// "message send" belongs to "message"; families get a little room around them
const family = (command) => command?.name.split(' ')[0];
const starts = (list, i) => i > 0 && family(list[i]) !== family(list[i - 1])
  && (family(list[i]) === family(list[i + 1]) || family(list[i - 1]) === family(list[i - 2]));

// "<@member> [reason]" becomes the boxes to fill in; other words are typed as they are
const parts = (usage) => (usage?.match(/<[^>]*>|\[[^\]]*\]|[^\s<\[]+/g) ?? []).map((token) => ({
  token, input: /^[<\[]/.test(token), required: token[0] === '<', name: token.replace(/^[<\[]@?|[>\]]$/g, ''),
}));

function CopyLine({ label, text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <div className="line">
      <span>{label}</span>
      <code>{text}</code>
      <button type="button" onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy'}</button>
    </div>
  );
}

function Detail({ command }) {
  const [values, setValues] = useState({});
  const [example, setExample] = useState(0);
  const tokens = parts(command.usage);
  const inputs = tokens.filter((t) => t.input);
  const prefix = [PREFIX + command.name, ...tokens.map((t, i) => (t.input ? values[i]?.trim() || (t.required ? t.token : '') : t.token))].filter(Boolean).join(' ');
  // slash boxes have their own names; typed values carry over when both forms take the same number
  const typed = tokens.map((t, i) => (t.input ? values[i]?.trim() || '' : null)).filter((v) => v !== null);
  const slash = command.slash && [`/${command.name}`, ...command.slash.map((p, i) => {
    const value = command.slash.length === inputs.length ? typed[i] : '';
    return value ? `${p.name}:${value}` : p.required ? `${p.name}:<${p.name}>` : '';
  })].filter(Boolean).join(' ');
  const examples = command.examples.map((e) => e.replace('{prefix}', PREFIX));

  return (
    <article className="detail">
      <small>{title(command.category)}</small>
      <h1>{command.name}</h1>
      <p className="lead">{command.description}</p>

      <dl className="meta">
        <div><dt>Use it as</dt><dd>{command.slash && <span className="tag">/ Slash</span>}<span className="tag">{PREFIX} Prefix</span></dd></div>
        <div><dt>Permissions</dt><dd><span className={command.permissions === 'Everyone' ? 'tag' : 'tag locked'}>{command.permissions !== 'Everyone' && <Lock size={14} />}{command.permissions}</span></dd></div>
        <div><dt>Aliases</dt><dd>{command.aliases.length ? command.aliases.map((a) => <span key={a} className="tag">{a}</span>) : 'None'}</dd></div>
      </dl>

      <h2>Try it</h2>
      <div className="try">
        {inputs.length > 0 && (
          <div className="fields">
            {tokens.map((t, i) => t.input && (
              <label key={i}>
                <span><b>{t.name}</b><i data-required={t.required}>{t.required ? 'required' : 'optional'}</i></span>
                <input value={values[i] ?? ''} placeholder={t.name} onChange={(e) => setValues({ ...values, [i]: e.target.value })} />
              </label>
            ))}
          </div>
        )}
        <div className="lines">
          <CopyLine label="Prefix" text={prefix} />
          {slash && <CopyLine label="Slash" text={slash} />}
          <p><code>{PREFIX}</code> is Flipsy’s default prefix. Servers can change it.</p>
        </div>
      </div>

      {examples.length > 0 && (
        <>
          <h2>Example</h2>
          {examples.length > 1 && (
            <div className="picks">
              {examples.map((e, i) => <button key={e} type="button" aria-pressed={i === example} onClick={() => setExample(i)}>{e}</button>)}
            </div>
          )}
          <Chat channel="general"><Message name="mira" bot={false}><p>{withMentions(examples[example])}</p></Message></Chat>
        </>
      )}

      {command.slash?.length > 0 && (
        <>
          <h2>Slash options</h2>
          <ul className="options">
            {command.slash.map((p) => (
              <li key={p.name}>
                <div>
                  <code>{p.name}</code>
                  <span className="tag">{title(p.type)}</span>
                  <i data-required={p.required}>{p.required ? 'Required' : 'Optional'}</i>
                </div>
                {p.about && <p>{p.about}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

export default function Commands() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(commands.find((c) => c.name === 'warn') ?? commands[0]);

  // links such as /commands#moderation or /commands#warn open the right place
  useEffect(() => {
    const read = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const found = commands.find((c) => slug(c.name) === hash);
      if (found) setSelected(found);
      else if (CATEGORIES.includes(hash)) { setCategory(hash); setSelected(commands.find((c) => c.category === hash)); }
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const found = commands.filter((c) => (!category || c.category === category) && `${c.name} ${c.aliases.join(' ')} ${c.description}`.toLowerCase().includes(q.toLowerCase()));
  const groups = CATEGORIES.map((key) => [key, found.filter((c) => c.category === key)]).filter(([, list]) => list.length);
  const pick = (command) => {
    setSelected(command);
    window.history.replaceState(null, '', `#${slug(command.name)}`);
    if (window.innerWidth <= 800) document.querySelector('.detail')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="catalog">
      <aside>
        <label className="search"><Search size={18} aria-hidden="true" /><input aria-label="Search commands" placeholder={`Search ${commands.length} commands`} value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories ({commands.length})</option>
          {CATEGORIES.map((key) => <option key={key} value={key}>{title(key)} ({commands.filter((c) => c.category === key).length})</option>)}
        </select>
        <div className="list">
          {found.length === 0 && <p>No command matches. Try another word.</p>}
          {groups.map(([key, list]) => (
            <section key={key}>
              <h3>{title(key)}<small>{list.length}</small></h3>
              {list.map((c, i) => <button key={c.name} className={starts(list, i) ? 'family' : undefined} type="button" aria-current={c === selected} onClick={() => pick(c)}><span aria-hidden="true">/</span>{c.name}</button>)}
            </section>
          ))}
        </div>
      </aside>
      {/* key empties the boxes when another command is picked */}
      <Detail key={selected.name} command={selected} />
    </main>
  );
}
