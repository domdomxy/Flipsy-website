'use client';
import { useState } from 'react';

const MAX = 3;
const LIMIT = 250_000; // characters each, so three fit in one form post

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

  async function add(e) {
    const files = [...e.target.files].slice(0, MAX - shots.length);
    e.target.value = '';
    try {
      const done = await Promise.all(files.map(shrink));
      setShots((old) => [...old, ...done].slice(0, MAX));
      setError('');
    } catch {
      setError('That file couldn’t be read. Use a PNG or JPEG image.');
    }
  }

  return (
    <div>
      <label>Screenshots (up to {MAX}, optional)<input type="file" accept="image/*" multiple onChange={add} disabled={shots.length >= MAX} /></label>
      {error && <p role="alert">{error}</p>}
      <div className="shots">
        {shots.map((s, i) => (
          <figure key={i}>
            <img src={s} alt={`Screenshot ${i + 1}`} />
            <button type="button" className="button ghost" onClick={() => setShots(shots.filter((_, n) => n !== i))}>Remove</button>
            <input type="hidden" name={`shot${i}`} value={s} />
          </figure>
        ))}
      </div>
    </div>
  );
}
