import { SUPPORT } from '../lib/blocked';

export default function Blocked({ title, text, reason, children }) {
  return (
    <section className="empty">
      <h1>{title}</h1>
      <p>{text}</p>
      {reason && <p className="card">Reason: {reason}</p>}
      <div className="actions">
        <a className="button" href={SUPPORT}>Appeal in the support server</a>
        {children}
      </div>
    </section>
  );
}
