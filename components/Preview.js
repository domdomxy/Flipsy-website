// Discord-style rendering of messages, shared by the tag and trigger editors
export function Message({ name = 'Flipsy', bot = true, children }) {
  return (
    <div className="message">
      {bot ? <img src="/logo.png" alt="" className="avatar" /> : <span className="avatar">{name[0].toUpperCase()}</span>}
      <div><b>{name}</b> {bot && <em>APP</em>}{children}</div>
    </div>
  );
}

export function TagBody({ tag, embed = !!tag.title || Object.keys(tag.options ?? {}).length > 0 }) {
  const o = tag.options ?? {};
  const link = (key) => (o[key]?.startsWith('https://') ? o[key] : null);
  if (!embed) return <p>{tag.content || <i>Nothing to preview yet. Type a message.</i>}</p>;
  return (
    <div className="embed" style={{ borderColor: `#${(o.color || '4f56c4').replace('#', '')}` }}>
      {link('thumbnail') && <img className="thumb" src={link('thumbnail')} alt="" />}
      {(o.author || link('authoricon')) && <small>{link('authoricon') && <img className="icon" src={link('authoricon')} alt="" />}{o.author}</small>}
      {tag.title && <b>{link('url') ? <a href={link('url')} target="_blank" rel="noreferrer">{tag.title}</a> : tag.title}</b>}
      <p>{tag.content}</p>
      {link('image') && <img className="picture" src={link('image')} alt="" />}
      {(o.footer || link('footericon')) && <small>{link('footericon') && <img className="icon" src={link('footericon')} alt="" />}{o.footer}</small>}
    </div>
  );
}
