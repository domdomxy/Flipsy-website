'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReasonDialog from './ReasonDialog';

// Shown while there are unsaved changes, and warns before they would be lost
export default function SaveBar({ count, busy, onSave, onDiscard }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(null); // the link that was clicked
  useEffect(() => {
    if (!count) return;
    const unload = (e) => { e.preventDefault(); e.returnValue = ''; };
    const click = (e) => {
      const link = e.target.closest?.('a[href]');
      if (!link || link.getAttribute('href').startsWith('#') || link.target === '_blank') return;
      e.preventDefault(); e.stopPropagation();
      setLeaving(new URL(link.href));
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => { window.removeEventListener('beforeunload', unload); document.removeEventListener('click', click, true); };
  }, [count]);
  if (!count) return null;
  function leave() {
    if (leaving.origin === window.location.origin) return router.push(leaving.pathname + leaving.search + leaving.hash);
    onDiscard(); // so the browser doesn't ask a second time
    setTimeout(() => window.location.assign(leaving.href));
  }
  return (
    <div className="savebar" role="region" aria-label="Unsaved changes">
      <p role="status">{count} unsaved {count === 1 ? 'change' : 'changes'}</p>
      <button type="button" className="button ghost" disabled={busy} onClick={onDiscard}>Discard</button>
      <button type="button" className="button" disabled={busy} aria-busy={busy} onClick={onSave}>{busy ? 'Saving…' : 'Save changes'}</button>
      {leaving && <ReasonDialog title="Leave without saving?" text={`You’ll lose ${count} unsaved ${count === 1 ? 'change' : 'changes'}.`} confirmLabel="Leave page" cancelLabel="Stay here" danger onConfirm={leave} onClose={() => setLeaving(null)} />}
    </div>
  );
}
