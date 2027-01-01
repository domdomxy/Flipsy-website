'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Bell, CircleUser, Globe, Flag, ScrollText, ShieldAlert, UserX, Image, Trophy, Terminal, Server, ChevronsUpDown, Bug, Hand, DoorOpen, Mail, Tag, Zap, Ticket, LogOut, Menu, X, Rss, Send, Store, Crosshair, PawPrint } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

function Icon({ src, name }) {
  return src ? <img src={src} alt="" className="pic" /> : <span className="pic">{name[0]}</span>;
}
const guildIcon = (g) => g.icon && `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=64`;

export default function Sidebar({ user, servers, owner, moderator, shop: canShop }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  // while the drawer is open the page behind it stays still, and Escape closes it
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open]);
  // Tickets starts closed unless you are already on one of its pages
  const [tickets, setTickets] = useState(path.includes('/tickets'));
  const [mini, setMini] = useState(false);
  // bring the ticket pages into view when the group opens
  useEffect(() => {
    if (!tickets || mini) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const last = [...document.querySelectorAll('.sidenav a.child')].pop();
    last?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }, [tickets, mini]);
  useEffect(() => { try { setMini(localStorage.getItem('sidebar') === 'mini'); } catch {} }, []);
  const collapse = (next) => {
    setMini(next);
    try { localStorage.setItem('sidebar', next ? 'mini' : 'full'); } catch {}
  };
  const parts = path.split('/');
  const member = parts[2] === 'member';
  const id = member ? parts[3] : parts[2];
  // help and owner pages stay on the server list, away from a server's own menu
  const inServer = /^\d+$/.test(id ?? '');
  const current = servers.find((s) => s.id === id);
  const name = user.global_name || user.username;
  const avatar = user.avatar && `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`;
  const personal = [{ heading: 'Personal' }, [`/dashboard/member/${id}/reminders`, 'Reminders', Bell], { sub: 'Backgrounds' },
    [`/dashboard/member/${id}/backgrounds/rank`, 'Rank card', Image], [`/dashboard/member/${id}/backgrounds/leaderboard`, 'Leaderboard', Trophy]];
  const links = current?.admin
    ? [[`/dashboard/${id}`, 'Overview', LayoutGrid], [`/dashboard/${id}/commands`, 'Commands', Terminal],
      personal[0], [`/dashboard/member/${id}`, 'My profile', CircleUser], ...personal.slice(1),
      { heading: 'Moderation' }, [`/dashboard/${id}/moderation/logs`, 'Mod logs', ScrollText], [`/dashboard/${id}/moderation/antispam`, 'Anti-spam', ShieldAlert], [`/dashboard/${id}/moderation/antiraid`, 'Anti-raid', UserX], ['Tickets', null, Ticket], [`/dashboard/${id}/tickets/setup`, 'Setup', null, true], [`/dashboard/${id}/tickets/panels`, 'Panels', null, true], [`/dashboard/${id}/tickets/categories`, 'Categories', null, true],
      { heading: 'Welcome' }, [`/dashboard/${id}/welcome/join`, 'Welcome', Hand], [`/dashboard/${id}/welcome/leave`, 'Farewell', DoorOpen], [`/dashboard/${id}/welcome/dm`, 'Welcome DM', Mail],
      { heading: 'Messages' }, [`/dashboard/${id}/embeds`, 'Send a message', Send], [`/dashboard/${id}/tags`, 'Tags', Tag], [`/dashboard/${id}/triggers`, 'Triggers', Zap], [`/dashboard/${id}/follows`, 'Follows', Rss]]
    : member ? [[`/dashboard/member/${id}`, 'Overview', LayoutGrid], [`/dashboard/member/${id}/commands`, 'Commands', Terminal], ...personal]
    : [['/dashboard', 'My servers', Server]];

  const moderation = [{ heading: 'Moderation' }, ['/dashboard/owner/reports', 'Reports', Flag],
    ['/dashboard/owner/blacklist/users', 'Blacklisted users', UserX], ['/dashboard/owner/blacklist/servers', 'Blacklisted servers', ShieldAlert]];
  const shop = [{ heading: 'Shop' }, ['/dashboard/owner/shop/gear', 'Economy gear', Crosshair], ['/dashboard/owner/shop', 'Cosmetics', Store], ['/dashboard/owner/world', 'Scenes', Image], ['/dashboard/owner/animals', 'Animals', PawPrint]];
  const staffLinks = owner ? [{ heading: 'Bot' }, ['/dashboard/owner', 'All servers', Globe], ...shop, ...moderation, { heading: 'Website' }, ['/dashboard/owner/issues', 'Website issues', Bug]]
    : moderator ? [...moderation, ...(canShop ? shop : [])] : canShop ? shop : [];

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
    <>
    <header className="mobilebar">
      <button type="button" className="theme burger" aria-expanded={open} aria-controls="sidebar" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
      <Link href="/"><img src="/logo.png" alt="" className="avatar" />Flipsy</Link>
    </header>
    {open && <div className="scrim" onClick={() => setOpen(false)} />}
    <aside id="sidebar" data-open={open} data-mini={mini} onClick={(e) => { if (e.target.closest('a')) setOpen(false); }}>
      <div className="edge">
        <button type="button" aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!mini} onClick={() => collapse(!mini)}>{mini ? '›' : '‹'}</button>
      </div>
      <div className="topbar">
        <Link href="/" className="brand" aria-label="Flipsy home">
          <span className="cover" />
          <img src="/logo.png" alt="" className="avatar" />
          <span className="who"><b>Flipsy</b><small>Dashboard</small></span>
        </Link>
        <button type="button" className="theme burger" aria-label="Close menu" onClick={() => setOpen(false)}><X size={20} /></button>
      </div>

      {/* key closes the menu after navigating */}
      <details className="menu" key={`s${path}`}>
        <summary>
          {current ? <Icon src={guildIcon(current)} name={current.name} /> : <span className="pic"><Server size={18} /></span>}
          <span><b>{current?.name ?? 'Select a server'}</b><small>{current ? current.role : `${servers.length} available`}</small></span>
          <ChevronsUpDown size={16} />
        </summary>
        <div>
          {[['Managed', servers.filter((s) => s.manage)], ['Member', servers.filter((s) => !s.manage)]].filter(([, list]) => list.length).map(([title, list]) => (
            <div key={title} className="servergroup">
              <p>{title}</p>
              {list.map((s) => <Link key={s.id} href={s.admin ? `/dashboard/${s.id}` : `/dashboard/member/${s.id}`}><Icon src={guildIcon(s)} name={s.name} />{s.name}</Link>)}
            </div>
          ))}
          {servers.length > 0 && <hr />}
          <Link href="/dashboard"><Server size={18} />All servers</Link>
        </div>
      </details>

      <div className="navscroll">
      <nav className="sidenav">
        {[...links, ...(inServer ? [] : [...staffLinks, { heading: 'Help' }, ['/dashboard/report', 'Report a problem', Flag]])].map((item) => {
          if (!Array.isArray(item)) return <p key={item.heading ?? item.sub} className={item.heading ? 'navhead' : 'navsub'}>{item.heading ?? item.sub}</p>;
          const [href, label, I, child] = item;
          return label === null ? (
          <button key={href} type="button" className="navgroup" title={href} aria-expanded={tickets && !mini} onClick={() => { setTickets(mini || !tickets); if (mini) collapse(false); }}>
            <I size={20} /><span>{href}</span><i aria-hidden="true">›</i>
          </button>
        ) : child && (!tickets || mini) ? null : (
          <Link key={href} href={href} title={label} className={child ? 'child' : undefined} aria-current={path === href || path === `${href}/edit` ? 'page' : undefined}>{I && <I size={20} />}<span>{label}</span></Link>
          );
        })}
      </nav>
      </div>

      <details className="menu up" key={`u${path}`}>
        <summary><Icon src={avatar} name={name} /><span><b>{name}</b></span><ChevronsUpDown size={16} /></summary>
        <div>
          <Link href="/commands"><Terminal size={18} />Commands list</Link>
          <p className="row">Theme <ThemeToggle /></p>
          <hr />
          <a href="/api/logout"><LogOut size={18} />Sign out</a>
        </div>
      </details>
    </aside>
    </>
  );
}
