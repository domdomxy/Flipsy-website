'use client';
import { ownerDo } from '../lib/actions';

export default function OwnerAction({ guild, act, label, confirm }) {
  return (
    <form action={ownerDo} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      <input type="hidden" name="guild" value={guild} />
      <input type="hidden" name="do" value={act} />
      <button className={confirm ? 'button ghost' : 'button'}>{label}</button>
    </form>
  );
}
