'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, SquareSlash, Terminal, Server } from 'lucide-react';

export default function SideNav({ id }) {
  const path = usePathname();
  const links = [
    [`/dashboard/${id}`, 'Overview', LayoutGrid],
    [`/dashboard/${id}/prefix`, 'Prefix', SquareSlash],
    ['/commands', 'Commands list', Terminal],
    ['/dashboard', 'All servers', Server],
  ];
  return (
    <nav className="sidenav">
      {links.map(([href, label, Icon]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}><Icon size={20} />{label}</Link>
      ))}
    </nav>
  );
}
