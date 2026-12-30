'use client';
import Toast from './Toast';
import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';

const MAX = 5;
const LIMIT = 250_000; // characters each, so five fit in one form post (see next.config.mjs)

async function shrink(file) {
  const image = await createImageBitmap(file);
  for (let side = 1600; side > 300; side *= 0.8) {
    const scale = Math.min(1, side / Math.max(image.width, image.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width * scale, height: image.height * scale });
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.75);
    if (data.length <= LIMIT) return data;
  }
  throw new Error('too big');
}

export default function Screenshots() {
  const [shots, setShots] = useState([]);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const full = shots.length >= MAX;

  async function add(list) {
    const files = [...list].filter((f) => f.type.startsWith('image/'));
    if (!files.length) return setError('Only images can be added. Use a PNG or JPEG.');
    try {
      const done = await Promise.all(files.slice(0, MAX - shots.length).map(shrink));
      setShots((old) => [...old, ...done].slice(0, MAX));
      setError(files.length > MAX - shots.length ? `Only ${MAX} screenshots fit, so the rest were left out.` : '');
    } catch {
      setError('That file couldn’t be read. Use a PNG or JPEG image.');
    }
  }
  // a screenshot on the clipboard can be pasted anywhere on the page
  useEffect(() => {
    const paste = (e) => { if (!full && e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); } };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  });
  // without preventDefault the browser would open a dropped file and lose the form
  const drag = (e) => { e.preventDefault(); setOver(e.type === 'dragover' && !full); };

  return (
    <div className="uploader">
      <span className="uploadtitle">Screenshots <small>{shots.length} of {MAX}, optional</small></span>
      <label className="dropzone" data-over={over} data-full={full} onDragOver={drag} onDragLeave={drag}
        onDrop={(e) => { drag(e); if (!full) add(e.dataTransfer.files); }}>
        <ImagePlus size={28} aria-hidden="true" />
        <b>{full ? 'All five added' : over ? 'Drop to add' : 'Drag, paste or click to add images'}</b>
        <small>PNG or JPEG</small>
        <input type="file" accept="image/*" multiple disabled={full} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </label>
      {error && <Toast kind="error" text={error} onDone={() => setError('')} />}
      <div className="shots">
        {shots.map((s, i) => (
          <figure key={i}>
            <img src={s} alt={`Screenshot ${i + 1}`} />
            <button type="button" aria-label={`Remove screenshot ${i + 1}`} onClick={() => setShots(shots.filter((_, n) => n !== i))}><X size={16} /></button>
            <input type="hidden" name={`shot${i}`} value={s} />
          </figure>
        ))}
      </div>
    </div>
  );
}
