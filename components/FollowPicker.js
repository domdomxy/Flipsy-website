'use client';
import { useState } from 'react';
import InfoTip from './InfoTip';
import AccountInput from './AccountInput';
import { PLATFORMS, detect } from '../lib/platforms';

export default function FollowPicker({ children }) {
  const [platform, setPlatform] = useState('youtube');
  const [account, setAccount] = useState('');
  const found = detect(account);
  const type = (text) => { setAccount(text); const next = detect(text); if (next) setPlatform(next); };

  return (
    <>
      <div className="followbox">
      <fieldset className="platforms">
        <legend>Platform</legend>
        {PLATFORMS.map(([key, name, Icon, what]) => (
          <label key={key}>
            <input type="radio" name="platform" value={key} checked={platform === key} onChange={() => setPlatform(key)} />
            <Icon size={20} aria-hidden="true" /><b>{name}</b><small>{what}</small>
          </label>
        ))}
      </fieldset>
      </div>
      <div className="followbox followfields">
      <label>
        <span>Account<InfoTip text="Paste a link and the platform is picked for you. You can also type a name, handle or feed address." /></span>
        <AccountInput value={account} onChange={type} placeholder="Paste a link or type a name" />
        <small role="status">{found === platform ? `Detected ${PLATFORMS.find(([key]) => key === found)[1]}.` : ''}</small>
      </label>
      {children}
      </div>
    </>
  );
}
