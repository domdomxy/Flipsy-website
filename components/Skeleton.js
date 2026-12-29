'use client';
import { usePathname } from 'next/navigation';

const bones = (n, className) => Array.from({ length: n }, (_, i) => <div key={i} className={`bone ${className}`} />);

export function PageSkeleton() {
  return (
    <div className="skeleton" role="status" aria-label="Loading">
      <div className="bone hero-bone" />
      <div className="bone line" />
      <div className="bonegrid">{bones(6, 'tile')}</div>
    </div>
  );
}

// First load: the sidebar isn't there yet either
export default function AppSkeleton() {
  if (!usePathname().startsWith('/dashboard')) return <main><PageSkeleton /></main>;
  return (
    <div className="shell">
      <aside>{bones(7, 'line')}</aside>
      <main><PageSkeleton /></main>
    </div>
  );
}
