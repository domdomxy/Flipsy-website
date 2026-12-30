'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

// Even tiles; a click opens the full picture, and the arrow keys move between them
export default function ShotGallery({ shots }) {
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (open !== null && !dialog.current.open) dialog.current.showModal();
  }, [open]);
  const step = (by) => setOpen((n) => (n + by + shots.length) % shots.length);
  return (
    <>
      <div className="gallery" data-count={shots.length}>
        {shots.map((s, i) => (
          <button key={i} type="button" onClick={() => setOpen(i)} aria-label={`Open screenshot ${i + 1} of ${shots.length}`}>
            <img src={s} alt="" />
          </button>
        ))}
      </div>
      {/* Escape closes it natively; so does a click outside the picture */}
      <dialog ref={dialog} className="viewer" aria-label="Screenshot viewer" onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}>
        {open !== null && <img src={shots[open]} alt={`Screenshot ${open + 1}`} />}
        <div>
          {shots.length > 1 && <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot"><ChevronLeft size={20} /></button>}
          <span>{(open ?? 0) + 1} of {shots.length}</span>
          {shots.length > 1 && <button type="button" onClick={() => step(1)} aria-label="Next screenshot"><ChevronRight size={20} /></button>}
          <button type="button" className="close" onClick={() => dialog.current.close()} aria-label="Close"><X size={20} /></button>
        </div>
      </dialog>
    </>
  );
}
