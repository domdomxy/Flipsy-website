'use client';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { fromJson, toJson } from '../lib/embedJson';

// Shows the embed as JSON as you build it; paste other JSON and load it into the form
export default function EmbedJson({ value, description, max, onLoad }) {
  const [draft, setDraft] = useState(null); // null: following the form
  const [note, setNote] = useState('');
  const shown = draft ?? toJson(value, description);

  const load = () => {
    try {
      const made = fromJson(draft, max);
      onLoad(made);
      setDraft(null);
      setNote('Loaded into the builder.');
    } catch (error) {
      setNote(error.message);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shown);
      setNote('Copied.');
    } catch {
      setNote('Could not copy. Select the text instead.');
    }
  };

  return (
    <details className="group"><summary>JSON</summary><div>
      <label>Copy it, or paste your own
        <textarea className="jsonbox" rows={12} spellCheck={false} value={shown} onChange={(e) => { setDraft(e.target.value); setNote(''); }} />
      </label>
      <div className="fieldrow">
        <button type="button" className="button ghost" onClick={copy}>{note === 'Copied.' ? <Check size={16} /> : <Copy size={16} />} Copy</button>
        {draft !== null && <>
          <button type="button" className="button" onClick={load}>Load JSON</button>
          <button type="button" className="button ghost" onClick={() => { setDraft(null); setNote(''); }}>Undo</button>
        </>}
      </div>
      <small role="status">{note}</small>
    </div></details>
  );
}
