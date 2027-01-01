// Discord-style rendering of messages, shared by the editors and the home page
import { Filled, sample } from '../lib/variables';

// A channel window around one or more messages
export function Chat({ channel = 'welcome', children }) {
  return (
    <div className="preview">
      <div className="channelbar"><span>#</span>{channel}</div>
      <div className="messages">{children}</div>
    </div>
  );
}

export function Message({ name = 'Flipsy', bot = true, children }) {
  return (
    <div className="message">
      {bot ? <img src="/logo.png" alt="" className="avatar" /> : <span className="avatar">{name[0].toUpperCase()}</span>}
      <div><b>{name}</b> {bot && <em className="apptag">APP</em>} <time>Today at 12:00</time>{children}</div>
    </div>
  );
}

export function TagBody({ tag, embed = !!tag.title || Object.keys(tag.options ?? {}).some((k) => !['staff', 'buttons'].includes(k)), only, vars = undefined }) {
  const o = { ...tag.options };
  o.footericon ??= o.footer_icon;
  // Same order as the bot: description first, so what it saves works everywhere else
  const run = sample(only, vars);
  const content = run(tag.content).trim(); // Discord trims messages
  const above = embed ? run(o.above) : '';
  const made = { author: run(o.author), title: run(tag.title), fields: (o.fields ?? []).map((f) => ({ ...f, name: run(f.name), value: run(f.value) })), footer: run(o.footer) };
  for (const key of ['url', 'authoricon', 'footericon', 'image', 'thumbnail']) made[key] = run(o[key]);
  // {embed(...)} blocks win over the form
  const { fields: extra, ...set } = run.embed;
  const built = Object.keys(set).length > 0 || extra.length > 0;
  Object.assign(made, Object.fromEntries(Object.entries(set).filter(([, v]) => v)));
  const color = /^#?[0-9a-f]{6}$/i.test(made.color ?? '') ? made.color : o.color || '4f56c4';
  const fields = [...made.fields, ...extra];
  const link = (key) => (/^https?:\/\/\S+$/.test(made[key] ?? '') ? made[key] : null);
  const buttons = o.buttons?.length > 0 && <div className="linkbuttons">{o.buttons.map((b, i) => <span key={i} className="fakebutton">{b.label || 'Button'} ↗</span>)}</div>;
  const fill = (text, plain, raw) => <Filled text={text} plain={plain} raw={raw} ran />;
  const text = content ? <p>{fill(content)}</p> : null;
  if (!embed && !built) return <>{text ?? <p><i>Nothing to preview yet. Type a message.</i></p>}{buttons}</>;
  const description = made.description ?? (embed ? content : '');
  return (
    <>
    {embed ? above && <p>{fill(above)}</p> : text}
    <div className="embed" style={{ borderColor: `#${color.replace('#', '')}` }}>
      {link('thumbnail') && <img className="thumb" src={link('thumbnail')} alt="" />}
      {(made.author || link('authoricon')) && <small>{link('authoricon') && <img className="icon" src={link('authoricon')} alt="" />}{fill(made.author, true, true)}</small>}
      {made.title && <b>{link('url') ? <a href={link('url')} target="_blank" rel="noreferrer">{fill(made.title, true)}</a> : fill(made.title, true)}</b>}
      <p>{fill(description)}</p>
      {fields.length > 0 && (
        <div className="fields">
          {fields.map((f, i) => <div key={i} className={f.inline ? 'inline' : ''}><b>{fill(f.name, true)}</b><p>{fill(f.value)}</p></div>)}
        </div>
      )}
      {link('image') && <img className="picture" src={link('image')} alt="" />}
      {(made.footer || link('footericon') || made.timestamp?.trim() === 'now') && <small>{link('footericon') && <img className="icon" src={link('footericon')} alt="" />}{fill(made.footer, true, true)}{made.timestamp?.trim() === 'now' && `${made.footer ? ' • ' : ''}Today at 12:00`}</small>}
    </div>
    {buttons}
    </>
  );
}
