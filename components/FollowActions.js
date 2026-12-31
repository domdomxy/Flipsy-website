'use client';
import { useState } from 'react';
import { Pencil, X } from 'lucide-react';
import ReasonDialog from './ReasonDialog';
import AccountInput from './AccountInput';
import { send } from '../lib/actions';

export default function FollowActions({ guild, follow, channels, roles }) {
  const [open, setOpen] = useState('');
  const [account, setAccount] = useState(follow.account);
  const close = () => { setOpen(''); setAccount(follow.account); };
  const fields = { guild, id: follow.id };
  return (
    <div className="followactions">
      <button type="button" className="unfollow edit" aria-label={`Edit ${follow.account}`} title="Edit" onClick={() => setOpen('edit')}><Pencil size={16} aria-hidden="true" /></button>
      <button type="button" className="unfollow remove" aria-label={`Stop following ${follow.account}`} title="Stop following" onClick={() => setOpen('remove')}><X size={16} aria-hidden="true" /></button>
      {open === 'edit' && (
        <ReasonDialog title="Edit follow" confirmLabel="Save changes" action={send} fields={{ ...fields, type: 'follow_edit' }} onClose={close}>
          <label>Account<AccountInput value={account} onChange={setAccount} /></label>
          <label>Post in
            <select name="channel" required defaultValue={channels.some((c) => c.id === follow.channel) ? follow.channel : ''}>
              <option value="" disabled>Choose a channel</option>
              {channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
            </select>
          </label>
          <label>Mention
            <select name="role" defaultValue={follow.role}>
              <option value="">Nobody</option>
              {roles.map((r) => <option key={r.id} value={r.id}>@{r.name}</option>)}
            </select>
          </label>
        </ReasonDialog>
      )}
      {open === 'remove' && (
        <ReasonDialog title={`Stop following ${follow.account}?`} text="Flipsy will no longer announce its posts in this server." confirmLabel="Stop following" danger action={send} fields={{ ...fields, type: 'follow_remove' }} onClose={close} />
      )}
    </div>
  );
}
