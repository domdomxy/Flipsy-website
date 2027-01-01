'use client';
import { useEffect, useRef, useState } from 'react';
import { ImageUp, Link2 } from 'lucide-react';
import { fetchImage } from '../lib/actions';

const LIMIT = 300_000; // characters: what one item's picture may take up in the form

// Drag to move, slide to zoom. onChange gets the cropped JPEG as a data URL.
function Cropper({ image, width, height, onChange }) {
  const box = useRef(null);
  const grab = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: image.naturalWidth / 2, y: image.naturalHeight / 2 });
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom;
  const w = width / scale;
  const h = height / scale;
  const clamp = (v, size, most) => Math.min(Math.max(v, size / 2), most - size / 2);
  const x = clamp(center.x, w, image.naturalWidth) - w / 2;
  const y = clamp(center.y, h, image.naturalHeight) - h / 2;
  const move = (dx, dy) => setCenter({
    x: clamp(x + w / 2 + dx, w, image.naturalWidth),
    y: clamp(y + h / 2 + dy, h, image.naturalHeight),
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#222327'; // see-through parts of a PNG
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(image, x, y, w, h, 0, 0, width, height);
      let quality = 0.9;
      let data = canvas.toDataURL('image/jpeg', quality);
      while (data.length > LIMIT && quality > 0.3) data = canvas.toDataURL('image/jpeg', (quality -= 0.1));
      onChange(data);
    }, 120);
    return () => clearTimeout(timer);
  }, [image, x, y, w, h, width, height, onChange]);

  const drag = (e) => {
    if (!grab.current) return;
    const ratio = w / box.current.clientWidth;
    move((grab.current.x - e.clientX) * ratio, (grab.current.y - e.clientY) * ratio);
    grab.current = { x: e.clientX, y: e.clientY };
  };
  const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  return (
    <div className="cropper">
      <div ref={box} className="cropbox" style={{ aspectRatio: `${width} / ${height}` }} tabIndex={0} role="group"
        aria-label="Crop area. Drag or use the arrow keys to move the picture."
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); grab.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={drag} onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }}
        onKeyDown={(e) => { const step = keys[e.key]; if (step) { e.preventDefault(); move(step[0] * w / 25, step[1] * h / 25); } }}>
        <img src={image.src} alt="" draggable={false} style={{ width: `${(image.naturalWidth / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
      </div>
      <label className="zoom">Zoom<input type="range" min="1" max="4" step="0.01" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></label>
      {w < width * 0.6 && <small>This picture is small here, so it may look blurry.</small>}
    </div>
  );
}

// A picture from the device or from a link, then cropped to width × height
export default function PictureField({ width, height, onChange }) {
  const [from, setFrom] = useState('device');
  const [link, setLink] = useState('');
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function load(src) {
    const next = new Image();
    next.onload = () => { setImage(next); setError(''); setBusy(false); };
    next.onerror = () => { setError('That file couldn’t be read. Use a PNG, JPEG or WebP image.'); setBusy(false); };
    next.src = src;
  }
  function read(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Only images can be used.');
    const reader = new FileReader();
    reader.onload = () => load(reader.result);
    reader.readAsDataURL(file);
  }
  async function fetchLink() {
    if (!link.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      const got = await fetchImage(link.trim());
      if (got.error) { setError(got.error); setBusy(false); } else load(got.data);
    } catch {
      setError('The picture couldn’t be fetched. Try again.');
      setBusy(false);
    }
  }

  return (
    <div className="picturefield">
      <div className="shopfilter" role="group" aria-label="Where the picture comes from">
        <button type="button" aria-pressed={from === 'device'} onClick={() => setFrom('device')}>Upload</button>
        <button type="button" aria-pressed={from === 'link'} onClick={() => setFrom('link')}>From a link</button>
      </div>
      {from === 'device' ? (
        <div className="dropzone" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); read(e.dataTransfer.files[0]); }}>
          <ImageUp size={24} aria-hidden="true" />
          <b>{image ? 'Choose another picture' : 'Choose or drop a picture'}</b>
          <input type="file" accept="image/*" aria-label="Choose a picture" onChange={(e) => { read(e.target.files[0]); e.target.value = ''; }} />
        </div>
      ) : (
        <div className="linkrow">
          <Link2 size={18} aria-hidden="true" />
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://example.com/picture.jpg" aria-label="Picture link"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); fetchLink(); } }} />
          <button type="button" className="button ghost" disabled={busy || !link.trim()} onClick={fetchLink}>{busy ? 'Fetching…' : 'Fetch'}</button>
        </div>
      )}
      {error && <p className="fielderror" role="alert">{error}</p>}
      {image && <Cropper key={image.src} image={image} width={width} height={height} onChange={onChange} />}
    </div>
  );
}
