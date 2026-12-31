// Up to five link buttons under a message
export default function LinkButtons({ value, onChange }) {
  const set = (i, next) => onChange(value.map((b, j) => (j === i ? { ...b, ...next } : b)));
  return (
    <fieldset className="linkrows">
      <legend>Link buttons ({value.length}/5)</legend>
      <input type="hidden" name="buttons" value={JSON.stringify(value)} />
      {value.map((b, i) => (
        <div key={i}>
          <label>Label<input value={b.label} maxLength={80} required onChange={(e) => set(i, { label: e.target.value })} /></label>
          <label>Link<input type="url" value={b.url} maxLength={512} pattern="https://.*" placeholder="https://" required onChange={(e) => set(i, { url: e.target.value })} /></label>
          <button type="button" className="button ghost danger" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="button ghost" disabled={value.length >= 5} onClick={() => onChange([...value, { label: '', url: '' }])}>Add button</button>
    </fieldset>
  );
}
