// A status message with a moving icon: spinner, drawn tick or shaking cross
const REFUSED = /\bnot\b|n['’]t\b|no longer|unknown|refused|wrong|too many|already|failed|without|needs|can only|first\.|^(use|give|write|choose|run)\b/i;

export const kindOf = (text) => (REFUSED.test(text) ? 'error' : 'success');

export default function Flash({ kind, title, text, inline }) {
  return (
    <div className={`flash ${kind}${inline ? ' inline' : ''}`} key={kind}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        {kind === 'success' && <path d="M7 12.5l3.5 3.5L17 9" />}
        {kind === 'error' && <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" />}
      </svg>
      <span><b>{title ?? { saving: 'Saving…', success: 'Success', error: 'That didn’t work' }[kind]}</b>{text && <small>{text}</small>}</span>
    </div>
  );
}
