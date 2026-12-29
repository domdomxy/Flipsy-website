'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';

// A form button that shows a spinner while its own submit is being sent
export default function Submit({ children, disabled, className, onClick, ...props }) {
  const { pending } = useFormStatus();
  const [clicked, setClicked] = useState(false);
  const busy = pending && clicked;
  return (
    <button {...props} className={`${className ?? ''}${busy ? ' busy' : ''}`} aria-busy={busy}
      disabled={disabled || (pending && !clicked)} onClick={(e) => { if (pending) return e.preventDefault(); setClicked(true); onClick?.(e); }}>
      {children}
    </button>
  );
}
