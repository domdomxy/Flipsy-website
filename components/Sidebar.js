'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Terminal, Server, ChevronsUpDown, Tag, Zap, Ticket, PanelTop, FolderTree, LogOut, Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

function Icon({ src, name }) {
  return src ? <img src={src} alt="" className="pic" /> : <span className="pic">{name[0]}</span>;
}
const guildIcon = (g) => g.icon && `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=64`;

export default function Sidebar({ user, servers }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const id = path.split('/')[2];
  const current = servers.find((s) => s.id === id);
  const name = user.global_name || user.username;
  const avatar = user.avatar && `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`;
  const links = current
    ? [[`/dashboard/${id}`, 'Overview', LayoutGrid], [`/dashboard/${id}/tags`, 'Tags', Tag], [`/dashboard/${id}/triggers`, 'Triggers', Zap], ['Tickets', null, Ticket], [`/dashboard/${id}/tickets/panels`, 'Panels', PanelTop, true], [`/dashboard/${id}/tickets/categories`, 'Categories', FolderTree, true]]
    : [['/dashboard', 'Servers', Server]];

  // close open menus on an outside click, a link click or Escape
  useEffect(() => {
    const close = (keep) => document.querySelectorAll('details.menu[open]').forEach((m) => { if (m !== keep) m.open = false; });
    const onClick = (e) => close(e.target.closest('a') ? null : e.target.closest('details.menu'));
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  return (
    <aside data-open={open}>
      <div className="topbar">
      <Link href="/" className="brand"><img src="/logo.png" alt="" className="avatar" />Flipsy</Link>
        <button type="button" className="theme burger" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>

      {/* key closes the menu after navigating */}
      <details className="menu" key={`s${path}`}>
        <summary>
          {current ? <Icon src={guildIcon(current)} name={current.name} /> : <span className="pic"><Server size={18} /></span>}
          <span><b>{current?.name ?? 'Select a server'}</b><small>{current ? current.role : `${servers.length} available`}</small></span>
          <ChevronsUpDown size={16} />
        </summary>
        <div>
          {servers.map((s) => <Link key={s.id} href={`/dashboard/${s.id}`}><Icon src={guildIcon(s)} name={s.name} />{s.name}</Link>)}
          {servers.length > 0 && <hr />}
          <Link href="/dashboard"><Server size={18} />All servers</Link>
        </div>
      </details>

      <nav className="sidenav">
        {links.map(([href, label, I, child]) => label === null ? (
          <p key={href} className="navgroup"><I size={18} />{href}</p>
        ) : (
          <Link key={href} href={href} className={child ? 'child' : undefined} aria-current={path === href || path === `${href}/edit` ? 'page' : undefined}><I size={20} />{label}</Link>
        ))}
      </nav>

      <details className="menu up" key={`u${path}`}>
        <summary><Icon src={avatar} name={name} /><span><b>{name}</b></span><ChevronsUpDown size={16} /></summary>
        <div>
          <Link href="/commands"><Terminal size={18} />Commands</Link>
          <p className="row">Theme <ThemeToggle /></p>
          <hr />
          <a href="/api/logout"><LogOut size={18} />Sign out</a>
        </div>
      </details>
    </aside>
  );
}
