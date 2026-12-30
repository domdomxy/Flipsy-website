'use client';
import { useEffect, useState } from 'react';
import Flash from './Flash';

// A flash that leaves by itself. `clear` names address parameters to drop, so a refresh doesn't replay it
export default function Toast({ kind = 'success', title = undefined, text, ms = undefined, clear = undefined, onDone = undefined }) {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    setShown(true);
    if (clear) {
      setTimeout(() => {
        const url = new URL(window.location.href);
        clear.forEach((name) => url.searchParams.delete(name));
        window.history.replaceState(null, '', url);
      }, 0);
    }
    const timer = setTimeout(() => { setShown(false); onDone?.(); }, ms ?? (kind === 'error' ? 6000 : 3000));
    return () => clearTimeout(timer);
  }, [text]);
  return <div role={kind === 'error' ? 'alert' : 'status'}>{shown && <Flash kind={kind} title={title} text={text} />}</div>;
}
