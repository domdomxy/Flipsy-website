'use client';
import { useEffect } from 'react';
import { saveZone } from '../lib/zone';

export default function TimeZone({ signedIn }) {
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return;
    document.cookie = `tz=${zone}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
    if (signedIn) saveZone().catch(() => {});
  }, [signedIn]);
  return null;
}
