// The embed builder shared by the tag, trigger, ticket panel and category editors
const isLink = (key) => ['url', 'authoricon', 'thumbnail', 'image', 'footericon'].includes(key);

export const embedState = (options = {}, title = '') => ({
  color: '4f56c4', ...options, title, footericon: options.footericon ?? options.footer_icon, fields: options.fields ?? [],
});

export default function EmbedFields({ value, onChange }) {
  const set = (next) => onChange({ ...value, ...next });
  const setField = (i, next) => set({ fields: value.fields.map((f, j) => (j === i ? { ...f, ...next } : f)) });
  const text = (key, label, max = 256) => (
    <label key={key}>{label}
      <input name={key} value={value[key] ?? ''} maxLength={isLink(key) ? 500 : max} type={isLink(key) ? 'url' : 'text'}
        pattern={isLink(key) ? 'https://.*' : undefined} placeholder={isLink(key) ? 'https://' : ''} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );
  const group = (title, children, open) => (
    <details className="group" open={open}><summary>{title}</summary><div>{children}</div></details>
  );

  return (
    <div className="embedfields" onInvalidCapture={(e) => { const d = e.target.closest('details'); if (d) d.open = true; }}>
      <input type="hidden" name="fields" value={JSON.stringify(value.fields)} />
      {group('Title and color', <>
        {text('title', 'Title')}
        {text('url', 'Title link')}
        <label>Color<input type="color" name="color" value={`#${value.color.replace('#', '')}`} onChange={(e) => set({ color: e.target.value.slice(1) })} /></label>
      </>, true)}
      {group(`Fields (${value.fields.length})`, <>
        {value.fields.map((f, i) => (
          <fieldset key={i}>
            <legend>Field {i + 1}</legend>
            <label>Title<input value={f.name} maxLength={256} onChange={(e) => setField(i, { name: e.target.value })} /></label>
            <label>Description<textarea value={f.value} maxLength={1024} onChange={(e) => setField(i, { value: e.target.value })} /></label>
            <div className="fieldrow">
              <label className="toggle">Inline<input type="checkbox" role="switch" checked={f.inline} onChange={(e) => setField(i, { inline: e.target.checked })} /></label>
              <button type="button" className="button ghost danger" onClick={() => set({ fields: value.fields.filter((_, j) => j !== i) })}>Remove</button>
            </div>
          </fieldset>
        ))}
        <button type="button" className="button ghost" disabled={value.fields.length >= 25} onClick={() => set({ fields: [...value.fields, { name: '', value: '', inline: false }] })}>Add field</button>
      </>, true)}
      {group('Author', <>{text('author', 'Name')}{text('authoricon', 'Icon URL')}</>)}
      {group('Images', <>{text('thumbnail', 'Thumbnail URL')}{text('image', 'Large image URL')}</>)}
      {group('Footer', <>{text('footer', 'Text', 200)}{text('footericon', 'Icon URL')}</>)}
    </div>
  );
}
