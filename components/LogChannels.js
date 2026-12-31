'use client';
import { useState } from 'react';
import { Hash, Plus, Trash2 } from 'lucide-react';

const NAMES = { warn: 'Warnings', ban: 'Bans', softban: 'Softbans', unban: 'Unbans', kick: 'Kicks', timeout: 'Timeouts', untimeout: 'Timeouts removed',
  mute: 'Mutes', unmute: 'Unmutes', blacklist: 'Blacklists', unblacklist: 'Unblacklists', role: 'Role changes', restore: 'Restored roles',
  clear: 'Cleared messages', lock: 'Channel locks', unlock: 'Channel unlocks', cooldown: 'Slowmode', antiraid: 'Anti-raid', antispam: 'Anti-spam', lockdown: 'Lockdowns' };
const PUNISH = ['warn', 'ban', 'softban', 'unban', 'kick', 'timeout', 'untimeout', 'mute', 'unmute', 'blacklist', 'unblacklist'];

export default function LogChannels({ targets, kinds, channels }) {
  const [rows, setRows] = useState(() => (targets.length ? targets : [{ channel: '', off: [] }])
    .map((t, id) => ({ id, channel: t.channel, on: kinds.filter((k) => !t.off.includes(k)) })));
  const edit = (id, next) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...next(r) } : r)));
  const groups = [['Punishments', kinds.filter((k) => PUNISH.includes(k))], ['Server actions', kinds.filter((k) => !PUNISH.includes(k))]];

  return (
    <div className="logs">
      {rows.map((row, i) => (
        <section key={row.id} className="logcard" aria-label={`Log channel ${i + 1}`}>
          <header>
            <Hash size={20} aria-hidden="true" />
            <select name={`channel${i}`} aria-label="Channel" value={row.channel} onChange={(e) => { const channel = e.target.value; edit(row.id, () => ({ channel })); }}>
              <option value="">Choose a channel</option>
              {channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <span>{row.on.length} of {kinds.length} events</span>
            <button type="button" className="iconbutton" aria-label={`Remove log channel ${i + 1}`} title="Remove channel" onClick={() => setRows(rows.filter((r) => r.id !== row.id))}><Trash2 size={18} /></button>
          </header>
          {groups.map(([heading, list]) => {
            const all = list.every((k) => row.on.includes(k));
            return (
              <fieldset key={heading}>
                <legend>{heading}</legend>
                <button type="button" className="selectall" onClick={() => edit(row.id, (r) => ({ on: all ? r.on.filter((k) => !list.includes(k)) : [...new Set([...r.on, ...list])] }))}>{all ? 'Clear all' : 'Select all'}</button>
                <div>
                  {list.map((k) => (
                    <label key={k}>
                      <input type="checkbox" name={`kind${i}_${k}`} checked={row.on.includes(k)} onChange={(e) => { const on = e.target.checked; edit(row.id, (r) => ({ on: on ? [...r.on, k] : r.on.filter((x) => x !== k) })); }} />
                      {NAMES[k] ?? k}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}
        </section>
      ))}
      {rows.length < 5 && (
        <button type="button" className="addchannel" onClick={() => setRows([...rows, { id: Math.max(-1, ...rows.map((r) => r.id)) + 1, channel: '', on: [...kinds] }])}>
          <Plus size={18} aria-hidden="true" />Add log channel
        </button>
      )}
    </div>
  );
}
