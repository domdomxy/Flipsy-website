'use client';
import { useEffect, useId, useRef } from 'react';
import { unsupported } from '../lib/platforms';

// An account box that refuses links to sites Flipsy can't follow, and says so
export default function AccountInput({ value, onChange, ...props }) {
  const input = useRef(null);
  const id = useId();
  const site = unsupported(value);
  const message = site ? `${site} isn’t supported. Choose a link from one of the platforms listed, or an RSS feed.` : '';
  useEffect(() => { input.current.setCustomValidity(message); }, [message]);
  return (
    <>
      <input {...props} ref={input} name="account" value={value} onChange={(e) => onChange(e.target.value)} required maxLength={300}
        aria-invalid={!!site} aria-describedby={site ? id : undefined} />
      {site && <small id={id} className="fielderror" role="alert">{message}</small>}
    </>
  );
}
