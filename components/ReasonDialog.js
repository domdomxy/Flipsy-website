'use client';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Submit from './Submit';

// Confirmation window, with a box for the reason when askFor is given
export default function ReasonDialog({ title, text, askFor, hint, confirmLabel, danger, action, fields, onClose, children = null }) {
  const box = useRef(null);
  const id = useId();
  useEffect(() => { box.current?.showModal(); }, []);

  // drawn on the body so a closing row menu can't hide it
  return createPortal(
    <dialog ref={box} className="reasonbox" aria-labelledby={id} onClose={onClose}>
      <form action={action} onSubmit={() => setTimeout(onClose)}>
        {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <h2 id={id}>{title}</h2>
        {text && <p>{text}</p>}
        {children}
        {askFor && (
          <label>{askFor.label}
            <textarea name={askFor.name} rows={4} required minLength={3} maxLength={300} autoFocus />
            {hint && <small>{hint}</small>}
          </label>
        )}
        <div>
          <button type="button" className="button ghost" autoFocus={!askFor} onClick={() => box.current.close()}>Cancel</button>
          <Submit className={danger ? 'button destructive' : 'button'}>{confirmLabel}</Submit>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}
