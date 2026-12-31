// Discord-style rendering of messages, shared by the editors and the home page
import { Filled } from '../lib/variables';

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

export function TagBody({ tag, embed = !!tag.title || Object.keys(tag.options ?? {}).some((k) => !['staff', 'buttons'].includes(k)), only }) {
  const o = { ...tag.options };
  o.footericon ??= o.footer_icon;
  const link = (key) => (o[key]?.startsWith('https://') ? o[key] : null);
  const buttons = o.buttons?.length > 0 && <div className="linkbuttons">{o.buttons.map((b, i) => <span key={i} className="fakebutton">{b.label || 'Button'} ↗</span>)}</div>;
  if (!embed) return <><p>{tag.content ? <Filled text={tag.content} only={only} /> : <i>Nothing to preview yet. Type a message.</i>}</p>{buttons}</>;
  const fill = (text, plain, raw) => <Filled text={text} only={only} plain={plain} raw={raw} />;
  return (
    <>
    {o.above && <p>{fill(o.above)}</p>}
    <div className="embed" style={{ borderColor: `#${(o.color || '4f56c4').replace('#', '')}` }}>
      {link('thumbnail') && <img className="thumb" src={link('thumbnail')} alt="" />}
      {(o.author || link('authoricon')) && <small>{link('authoricon') && <img className="icon" src={link('authoricon')} alt="" />}{fill(o.author, true, true)}</small>}
      {tag.title && <b>{link('url') ? <a href={link('url')} target="_blank" rel="noreferrer">{fill(tag.title, true)}</a> : fill(tag.title, true)}</b>}
      <p>{fill(tag.content)}</p>
      {o.fields?.length > 0 && (
        <div className="fields">
          {o.fields.map((f, i) => <div key={i} className={f.inline ? 'inline' : ''}><b>{fill(f.name, true)}</b><p>{fill(f.value)}</p></div>)}
        </div>
      )}
      {link('image') && <img className="picture" src={link('image')} alt="" />}
      {(o.footer || link('footericon')) && <small>{link('footericon') && <img className="icon" src={link('footericon')} alt="" />}{fill(o.footer, true, true)}</small>}
    </div>
    {buttons}
    </>
  );
}
