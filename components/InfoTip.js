import { Info } from 'lucide-react';

// An "i" that explains on hover, keyboard focus or tap
export default function InfoTip({ text }) {
  return (
    <span className="tip" tabIndex={0} role="note" aria-label={text} data-tip={text}>
      <Info size={16} aria-hidden="true" />
    </span>
  );
}
