'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from 'lucide-react';

// Even tiles; a click opens the full picture, and the arrow keys move between them
export default function ShotGallery({ shots }) {
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (open !== null && !dialog.current.open) dialog.current.showModal();
  }, [open]);
  const [zoomed, setZoomed] = useState(false);
  const swipe = useRef(null);
  const show = (n) => { setOpen(n); setZoomed(false); };
  const step = (by) => show((open + by + shots.length) % shots.length);
  return (
    <>
      <div className="gallery" data-count={shots.length}>
        {shots.map((s, i) => (
          <button key={i} type="button" onClick={() => show(i)} aria-label={`Open screenshot ${i + 1} of ${shots.length}`}>
            <img src={s} alt="" />
          </button>
        ))}
      </div>
      {/* Escape closes it natively; so does a click on the empty space around the picture */}
      <dialog ref={dialog} className="viewer" aria-label="Screenshot viewer" onClose={() => setOpen(null)}
        onKeyDown={(e) => { if (shots.length > 1 && e.key === 'ArrowLeft') step(-1); if (shots.length > 1 && e.key === 'ArrowRight') step(1); }}>
        {open !== null && (
          <>
            <header>
              <span>{open + 1} / {shots.length}</span>
              <button type="button" onClick={() => setZoomed(!zoomed)} aria-pressed={zoomed} aria-label="Zoom">{zoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}</button>
              <a href={shots[open]} download={`screenshot-${open + 1}.jpg`} aria-label="Download screenshot"><Download size={20} /></a>
              <button type="button" onClick={() => dialog.current.close()} aria-label="Close"><X size={20} /></button>
            </header>
            <div className="stage">
              <figure className={zoomed ? 'zoomed' : ''}
                onClick={(e) => { if (e.target === e.currentTarget) dialog.current.close(); }}
                onPointerDown={(e) => { swipe.current = e.pointerType === 'touch' && !zoomed ? e.clientX : null; }}
                onPointerUp={(e) => { const moved = swipe.current === null ? 0 : e.clientX - swipe.current; if (shots.length > 1 && Math.abs(moved) > 50) step(moved > 0 ? -1 : 1); }}>
                <img src={shots[open]} alt={`Screenshot ${open + 1}`} onClick={() => setZoomed(!zoomed)} />
              </figure>
              {shots.length > 1 && <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot"><ChevronLeft size={22} /></button>
                <button type="button" className="after" onClick={() => step(1)} aria-label="Next screenshot"><ChevronRight size={22} /></button>
              </>}
            </div>
            {shots.length > 1 && (
              <nav aria-label="All screenshots">
                {shots.map((s, i) => (
                  <button key={i} type="button" aria-current={i === open} aria-label={`Screenshot ${i + 1}`} onClick={() => show(i)}><img src={s} alt="" /></button>
                ))}
              </nav>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
