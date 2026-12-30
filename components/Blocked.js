import LocalTime from './LocalTime';
import { SUPPORT } from '../lib/blocked';

// Shown instead of a page to a blacklisted user, or for a blacklisted server
export default function Blocked({ status, title, text, entry, showReason = true, idLabel, children }) {
  return (
    <section className="blocked">
      <p className="blockedstatus">{status}</p>
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      <dl>
        {showReason && <div><dt>Reason</dt><dd>{entry.reason || 'No reason given'}</dd></div>}
        {entry.at && <div><dt>Blacklisted on</dt><dd><LocalTime seconds={entry.at} /></dd></div>}
        <div><dt>{idLabel}</dt><dd className="blockedid">{entry.id}</dd></div>
      </dl>
      <h2>Think this is a mistake?</h2>
      <p>Join the support server and send the ID above with a short explanation of what happened.</p>
      <div className="actions">
        <a className="button" href={SUPPORT}>Appeal in the support server</a>
        {children}
      </div>
    </section>
  );
}
