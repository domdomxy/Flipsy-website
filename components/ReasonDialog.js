'use client';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, TriangleAlert } from 'lucide-react';
import Submit from './Submit';

// Confirmation window. It submits `action` with `fields`, or calls `onConfirm` instead.
// askFor adds a box for a reason, and children add more inputs.
export default function ReasonDialog({ title, text, askFor, hint, confirmLabel, cancelLabel = 'Cancel', danger, action, onConfirm, fields = {}, onClose, children = null }) {
  const box = useRef(null);
  const id = useId();
  useEffect(() => { box.current?.showModal(); }, []);
  const simple = !askFor && !children;
  const Icon = /delete|remove/i.test(confirmLabel) ? Trash2 : TriangleAlert;

  // drawn on the body so a closing row menu can't hide it
  return createPortal(
    <dialog ref={box} className="reasonbox" role={danger ? 'alertdialog' : undefined} aria-labelledby={id} aria-describedby={text ? `${id}-text` : undefined} onClose={onClose}>
      <form action={action} onSubmit={(e) => { if (onConfirm) { e.preventDefault(); onConfirm(); } setTimeout(onClose); }}>
        {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <div className="reasonbody">
          {danger && <span className="reasonicon"><Icon size={20} aria-hidden="true" /></span>}
          <div>
            <h2 id={id}>{title}</h2>
            {text && <p id={`${id}-text`}>{text}</p>}
            {children}
            {askFor && (
              <label>{askFor.label}
                <textarea name={askFor.name} rows={4} required minLength={3} maxLength={300} autoFocus />
                {hint && <small>{hint}</small>}
              </label>
            )}
          </div>
        </div>
        <div className="reasonfoot">
          <button type="button" className="button ghost" autoFocus={simple} onClick={() => box.current.close()}>{cancelLabel}</button>
          <Submit className={danger ? 'button destructive' : 'button'}>{confirmLabel}</Submit>
        </div>
      </form>
    </dialog>,
    document.body,
  );
}
