'use client';
import { useEffect, useRef } from 'react';
import { VARIABLES } from '../lib/variables';

// Inserts a variable into whichever text box of this form was used last
export default function Variables({ only = Object.keys(VARIABLES) }) {
  const box = useRef(null);
  const last = useRef(null);
  useEffect(() => {
    const form = box.current.closest('form');
    const remember = (e) => { if (e.target.matches('textarea, input:not([type]), input[type="text"]')) last.current = e.target; };
    form.addEventListener('focusin', remember);
    return () => form.removeEventListener('focusin', remember);
  }, []);

  function insert(key) {
    // before any box was used, the one just above this row
    const above = [...box.current.closest('form').querySelectorAll('textarea')].filter((t) => t.compareDocumentPosition(box.current) & Node.DOCUMENT_POSITION_FOLLOWING).pop();
    const el = last.current?.isConnected ? last.current : above;
    if (!el || el.readOnly) return;
    const token = `{${key}}`;
    const next = el.value.slice(0, el.selectionStart) + token + el.value.slice(el.selectionEnd);
    if (el.maxLength > 0 && next.length > el.maxLength) return;
    el.focus();
    // tell React the value changed
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
    const caret = el.selectionStart + token.length;
    setter.call(el, next);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.setSelectionRange(caret, caret);
  }

  return (
    <div className="variables" ref={box}>
      <span>Insert</span>
      {only.map((key) => <button key={key} type="button" title={VARIABLES[key]} onClick={() => insert(key)}>{`{${key}}`}</button>)}
      <a href="/docs" target="_blank">Variable help</a>
    </div>
  );
}
