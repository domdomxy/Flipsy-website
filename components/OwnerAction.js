'use client';
import { useState } from 'react';
import ReasonDialog from './ReasonDialog';
import { ownerDo } from '../lib/actions';

export default function OwnerAction({ guild, act, label, confirm }) {
  const [asking, setAsking] = useState(false);
  if (!confirm) {
    return (
      <form action={ownerDo}>
        <input type="hidden" name="guild" value={guild} />
        <input type="hidden" name="do" value={act} />
        <button className="button">{label}</button>
      </form>
    );
  }
  return (
    <>
      <button type="button" className="button ghost" onClick={() => setAsking(true)}>{label}</button>
      {asking && <ReasonDialog title={confirm} confirmLabel={label} danger action={ownerDo} fields={{ guild, do: act }} onClose={() => setAsking(false)} />}
    </>
  );
}
