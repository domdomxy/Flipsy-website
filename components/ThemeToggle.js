'use client';
import { useEffect, useState } from 'react';
import { Monitor, Sun, Moon, Candy, Trees, Droplet } from 'lucide-react';

const THEMES = [['system', Monitor], ['light', Sun], ['dark', Moon], ['candy', Candy], ['forest', Trees], ['azure', Droplet]];

export default function ThemeToggle() {
  const [index, setIndex] = useState(0);
  const [name, Icon] = THEMES[index];

  useEffect(() => {
    try {
      const saved = THEMES.findIndex(([t]) => t === localStorage.getItem('theme'));
      if (saved > 0) setIndex(saved);
    } catch {}
  }, []);

  function next() {
    const i = (index + 1) % THEMES.length;
    const value = THEMES[i][0];
    setIndex(i);
    const root = document.documentElement;
    if (value === 'system') delete root.dataset.theme;
    else root.dataset.theme = value;
    try { localStorage.setItem('theme', value); } catch {}
  }

  const label = `Theme: ${name}. Click to change.`;
  return <button type="button" className="theme" onClick={next} title={label} aria-label={label}><Icon size={20} /></button>;
}
