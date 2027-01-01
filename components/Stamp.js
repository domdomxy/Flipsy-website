'use client';
import { useEffect, useState } from 'react';

// A preview of <t:…>. The server draws UTC, then the browser switches to your own time.
export function stampText(at, style = 'f', timeZone) {
  const date = new Date(at * 1000);
  if (style === 'R') {
    const seconds = at - Date.now() / 1000;
    const [size, unit] = [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']].find(([s]) => Math.abs(seconds) >= s) ?? [1, 'second'];
    return new Intl.RelativeTimeFormat('en').format(Math.round(seconds / size), unit);
  }
  const day = { day: 'numeric', month: 'long', year: 'numeric' };
  const time = { hour: '2-digit', minute: '2-digit' };
  return date.toLocaleString('en-GB', { timeZone, ...{ t: time, T: { ...time, second: '2-digit' }, d: { day: '2-digit', month: '2-digit', year: 'numeric' }, D: day, f: { ...day, ...time }, F: { weekday: 'long', ...day, ...time } }[style] });
}

export default function Stamp({ at, style }) {
  const [text, setText] = useState(() => stampText(at, style, 'UTC'));
  useEffect(() => setText(stampText(at, style)), [at, style]);
  return <span suppressHydrationWarning>{text}</span>;
}
