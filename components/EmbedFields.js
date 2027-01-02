// The embed builder shared by the tag, trigger, ticket panel and category editors
import EmbedJson from './EmbedJson';

const isLink = (key) => ['url', 'authoricon', 'thumbnail', 'image', 'footericon'].includes(key);

export const embedState = (options = {}, title = '') => ({
  color: '4f56c4', ...options, title, footericon: options.footericon ?? options.footer_icon, fields: options.fields ?? [],
});

export function AboveField({ value, onChange }) {
  return (
    <label>Plain message (optional)
      <textarea name="above" value={value.above ?? ''} maxLength={2000} placeholder="Shown over the embed" onChange={(e) => onChange({ ...value, above: e.target.value })} />
    </label>
  );
}

// children is the description box, so it sits right above the fields
export default function EmbedFields({ value, onChange, description, onDescription, max = 2000, children }) {
  const set = (next) => onChange({ ...value, ...next });
  const setField = (i, next) => set({ fields: value.fields.map((f, j) => (j === i ? { ...f, ...next } : f)) });
  const text = (key, label, max = 256) => (
    <label key={key}>{label}
      <input name={key} value={value[key] ?? ''} maxLength={isLink(key) ? 500 : max} type="text" inputMode={isLink(key) ? 'url' : undefined}
        pattern={isLink(key) ? '(https://|\\{).*' : undefined} placeholder={isLink(key) ? 'https://' : ''} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );
  const part = (title, children) => (
    <section className="part"><h3>{title}</h3><div>{children}</div></section>
  );

  return (
    <div className="embedfields" onInvalidCapture={(e) => { const d = e.target.closest('details'); if (d) d.open = true; }}>
      <input type="hidden" name="fields" value={JSON.stringify(value.fields)} />
      {part('Header', <>{text('author', 'Small title above')}{text('authoricon', 'Title image URL')}{text('title', 'Title')}{text('url', 'Title link')}</>)}
      {children && <div className="describe">{children}</div>}
      <details className="group" open><summary>Fields ({value.fields.length})</summary><div>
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
      </div></details>
      {part('Images', <>{text('thumbnail', 'Thumbnail URL (top right)')}{text('image', 'Large image URL (bottom)')}</>)}
      {part('Footer', <>{text('footer', 'Footer text', 200)}{text('footericon', 'Footer image URL')}</>)}
      <section className="part"><div><label>Side colour<input type="color" name="color" value={`#${value.color.replace('#', '')}`} onChange={(e) => set({ color: e.target.value.slice(1) })} /></label></div></section>
      <EmbedJson value={value} description={description} max={max} onLoad={(made) => { set(made.look); onDescription(made.description); }} />
    </div>
  );
}
