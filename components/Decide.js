'use client';
import { reportDo } from '../lib/actions';

export default function Decide({ id, value, label, style, confirm }) {
  return (
    <form action={reportDo} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="do" value={value} />
      <button className={`button ${style}`}>{label}</button>
    </form>
  );
}
