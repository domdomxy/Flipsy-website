'use client';
import { useState } from 'react';

export default function CopyCode({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <div className="script">
      <div><span>Script</span><button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>
      <pre><code>{text}</code></pre>
    </div>
  );
}
