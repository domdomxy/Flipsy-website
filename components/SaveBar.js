'use client';
import { useEffect } from 'react';

// Shown while there are unsaved changes, and warns before they would be lost
export default function SaveBar({ count, busy, onSave, onDiscard }) {
  useEffect(() => {
    if (!count) return;
    const unload = (e) => { e.preventDefault(); e.returnValue = ''; };
    const click = (e) => {
      const link = e.target.closest?.('a[href]');
      if (!link || link.getAttribute('href').startsWith('#') || link.target === '_blank') return;
      if (!window.confirm('Leave without saving your changes?')) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => { window.removeEventListener('beforeunload', unload); document.removeEventListener('click', click, true); };
  }, [count]);
  if (!count) return null;
  return (
    <div className="savebar" role="region" aria-label="Unsaved changes">
      <p role="status">{count} unsaved {count === 1 ? 'change' : 'changes'}</p>
      <button type="button" className="button ghost" disabled={busy} onClick={onDiscard}>Discard</button>
      <button type="button" className="button" disabled={busy} aria-busy={busy} onClick={onSave}>{busy ? 'Saving…' : 'Save changes'}</button>
    </div>
  );
}
