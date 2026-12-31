export default function Guide({ parts }) {
  return (
    <aside className="guide">
      {parts.map(([heading, lines]) => <section key={heading}><h2>{heading}</h2><ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul></section>)}
    </aside>
  );
}
