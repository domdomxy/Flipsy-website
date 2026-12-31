'use client';
import { useState } from 'react';
import ReasonDialog from './ReasonDialog';
import { blacklistDo } from '../lib/actions';

export default function Unblock({ kind, target, name }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button type="button" className="button ghost" onClick={() => setAsking(true)}>Remove</button>
      {asking && <ReasonDialog title={`Remove ${name} from the blacklist?`} confirmLabel="Remove" danger action={blacklistDo} fields={{ kind, do: 'remove', target }} onClose={() => setAsking(false)} />}
    </>
  );
}
