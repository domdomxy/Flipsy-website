'use client';
import { useEffect, useState } from 'react';

// The legal pages' progress bar and current-section highlight, for pages rendered on the server
export default function Reading() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const all = [...document.querySelectorAll('.legal section[data-n]')];
      const current = Math.max(0, all.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.35).length - 1);
      all.forEach((s, i) => { s.dataset.current = i === current; });
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(room > 0 ? Math.min(1, window.scrollY / room) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className="progress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />;
}
