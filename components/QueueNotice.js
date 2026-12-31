'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CloudOff } from 'lucide-react';
import { pending } from '../lib/pending';

export default function QueueNotice({ guild }) {
  const [queue, setQueue] = useState(null);
  const router = useRouter();
  const path = usePathname();
  const search = useSearchParams().toString();
  const waiting = useRef(0);

  useEffect(() => {
    let live = true;
    const check = async () => {
      try {
        const next = await pending(guild);
        if (!live || !next) return;
        // the queue just emptied: reload what Flipsy published
        if (waiting.current && !next.items.length) router.refresh();
        waiting.current = next.items.length;
        setQueue(next);
      } catch {} // keep the last answer until the next check
    };
    check();
    const timer = setInterval(check, 10000);
    return () => { live = false; clearInterval(timer); };
  }, [guild, path, search, router]);

  if (!queue?.offline) return null;
  const count = queue.items.length;
  return (
    <div className="queued" role="status">
      <span className="pic"><CloudOff size={20} aria-hidden="true" /></span>
      <div>
        <h2>Flipsy is offline</h2>
        <p>{count ? `${count} ${count === 1 ? 'change is' : 'changes are'} saved and will apply in order when it’s back.` : 'You can keep editing. Changes are saved and apply when it’s back.'}</p>
      </div>
      {count > 0 && (
        <details>
          <summary>Waiting changes ({count})</summary>
          <ol>{queue.items.map((item, i) => <li key={i}>{item}</li>)}</ol>
          <p>Forms show their old values until then.</p>
        </details>
      )}
    </div>
  );
}
