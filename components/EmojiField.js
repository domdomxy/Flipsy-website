'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { SmilePlus, X } from 'lucide-react';
import { CUSTOM, MAX_REACTIONS, imageOf } from '../lib/emojis';

const Picker = dynamic(() => import('emoji-picker-react'), { ssr: false, loading: () => <p>Loading emojis…</p> });

export function Emoji({ value }) {
  const custom = value.match(CUSTOM);
  return custom ? <img className="emojiimg" src={imageOf(custom[3], custom[1])} alt={`:${custom[2]}:`} /> : value;
}

// Chosen emojis as removable chips. They can only be picked, so no other text gets in.
export default function EmojiField({ value, onChange, custom = [] }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const full = value.length >= MAX_REACTIONS;

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, [open]);

  function pick(data) {
    const own = data.isCustom && custom.find((e) => e.id === data.emoji);
    const emoji = own ? `<${own.animated ? 'a' : ''}:${own.name}:${own.id}>` : data.emoji;
    if (!value.includes(emoji)) onChange([...value, emoji]);
    if (value.length + 1 >= MAX_REACTIONS) setOpen(false);
  }

  return (
    <div className="emojifield" ref={box} role="group" aria-labelledby="emojilabel">
      <span id="emojilabel">Emojis</span>
      <div className="emojichips">
        {value.map((e) => (
          <button key={e} type="button" aria-label={`Remove ${e.match(CUSTOM)?.[2] ?? e}`} title="Remove" onClick={() => onChange(value.filter((x) => x !== e))}>
            <Emoji value={e} /><X size={14} aria-hidden="true" />
          </button>
        ))}
        {!full && <button type="button" className="add" aria-expanded={open} onClick={() => setOpen(!open)}><SmilePlus size={18} aria-hidden="true" />Add emoji</button>}
      </div>
      <small>{value.length} of {MAX_REACTIONS}. Flipsy adds each one as its own reaction.</small>
      {open && !full && (
        <Picker onEmojiClick={pick} emojiStyle="native" theme="auto" width="100%" height={360} lazyLoadEmojis previewConfig={{ showPreview: false }}
          customEmojis={custom.map((e) => ({ id: e.id, names: [e.name], imgUrl: imageOf(e.id, e.animated) }))} />
      )}
    </div>
  );
}
