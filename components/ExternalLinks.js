'use client';
import { useEffect } from 'react';

// Any link that leaves this website opens in a new tab, wherever it was written
export default function ExternalLinks() {
  useEffect(() => {
    const mark = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || !/^https?:$/.test(a.protocol) || a.origin === window.location.origin) return;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    };
    // capture runs before the browser follows the link
    const events = ['click', 'auxclick'];
    events.forEach((name) => document.addEventListener(name, mark, true));
    return () => events.forEach((name) => document.removeEventListener(name, mark, true));
  }, []);
  return null;
}
