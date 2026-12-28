'use client';
import { useEffect, useState } from 'react';

const THEMES = ['system', 'light', 'dark', 'candy', 'forest'];

export default function ThemeToggle() {
  const [theme, setTheme] = useState('system');

  useEffect(() => {
    try { setTheme(localStorage.getItem('theme') || 'system'); } catch {}
  }, []);

  function change(value) {
    setTheme(value);
    const root = document.documentElement;
    if (value === 'system') delete root.dataset.theme;
    else root.dataset.theme = value;
    try {
      if (value === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', value);
    } catch {}
  }

  return (
    <select aria-label="Theme" value={theme} onChange={(e) => change(e.target.value)}>
      {THEMES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)} theme</option>)}
    </select>
  );
}
