'use client';
import { useEffect, useState } from 'react';

// Formatted in the browser, so it shows the visitor's own time zone
export default function LocalTime({ seconds }) {
  const [text, setText] = useState('');
  useEffect(() => {
    setText(new Date(seconds * 1000).toLocaleString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short',
    }));
  }, [seconds]);
  return <time dateTime={new Date(seconds * 1000).toISOString()}>{text}</time>;
}
