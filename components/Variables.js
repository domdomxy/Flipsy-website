'use client';
import { useEffect, useRef } from 'react';
import { VARIABLES } from '../lib/variables';

const BLOCKS = [
  ['If / else', '{if({args}==):nothing typed|{args}}'], ['Any / all', '{any({args}==a|{args}==b):yes|no}'],
  ['Variable', '{=(name):value}{name}'], ['Random', '{random:first~second}'], ['Number', '{range:1-100}'],
  ['Coin flip', '{5050:lucky!}'], ['Math', '{math:2+2}'], ['List', '{list(0):a~b~c}'], ['Ordinal', '{ord:{membercount}}'],
  ['Date', '{strf:%d %B %Y}'], ['Local date and time', '{date}'], ['Time ago / until', '{timestamp(R):2030-01-01 00:00:00}'], ['Unix time', '{unix}'], ['Countdown', '{td:2030-01-01 00:00:00}'], ['Replace', '{replace(a,b):banana}'],
  ['Upper', '{upper:text}'], ['Server icon', '{server(icon)}'], ['Colour', '{embed(color):#5865f2}'],
  ['Embed field', '{embed(field):Name|Value|true}'], ['Timestamp', '{embed(timestamp):now}'],
];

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

  function insert(token) {
    // before any box was used, the one just above this row
    const above = [...box.current.closest('form').querySelectorAll('textarea')].filter((t) => t.compareDocumentPosition(box.current) & Node.DOCUMENT_POSITION_FOLLOWING).pop();
    const el = last.current?.isConnected ? last.current : above;
    if (!el || el.readOnly) return;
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
      {only.map((key) => <button key={key} type="button" title={VARIABLES[key]} onClick={() => insert(`{${key}}`)}>{`{${key}}`}</button>)}
      <a href="/docs" target="_blank">TagScript docs</a>
      <details>
        <summary>More blocks</summary>
        {BLOCKS.map(([label, token]) => <button key={label} type="button" title={token} onClick={() => insert(token)}>{label}</button>)}
      </details>
    </div>
  );
}
