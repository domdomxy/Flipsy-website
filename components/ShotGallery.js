'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';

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
      {/* Escape closes it natively */}
      <dialog ref={dialog} className="viewer" aria-label="Screenshot viewer" onClose={() => setOpen(null)}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}>
        {open !== null && (
          <>
            <header>
              <span>Screenshot {open + 1} of {shots.length}</span>
              <a href={shots[open]} download={`screenshot-${open + 1}.jpg`} aria-label="Download screenshot"><Download size={20} /></a>
              <button type="button" onClick={() => dialog.current.close()} aria-label="Close"><X size={20} /></button>
            </header>
            <figure>
              <img src={shots[open]} alt={`Screenshot ${open + 1}`} />
              {shots.length > 1 && <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot"><ChevronLeft size={22} /></button>
                <button type="button" className="after" onClick={() => step(1)} aria-label="Next screenshot"><ChevronRight size={22} /></button>
              </>}
            </figure>
            <nav aria-label="All screenshots">
              {shots.length > 1 && shots.map((s, i) => (
                <button key={i} type="button" aria-current={i === open} aria-label={`Screenshot ${i + 1}`} onClick={() => setOpen(i)}><img src={s} alt="" /></button>
              ))}
            </nav>
          </>
        )}
      </dialog>
    </>
  );
}
