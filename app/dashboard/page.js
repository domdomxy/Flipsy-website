import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import { discord } from '../../lib/discord';
import { invite } from '../../lib/invite';
import { servers } from '../../lib/servers';

function Cards({ list }) {
  return (
      <div className="servers">
        {list.map((s) => {
          const src = s.icon && `https://cdn.discordapp.com/icons/${s.id}/${s.icon}.png?size=128`;
          return (
            <article key={s.id}>
              <div className="cover"><div style={src ? { backgroundImage: `url(${src})` } : undefined} /></div>
              {src ? <img src={src} alt="" /> : <span className="noicon">{s.name[0]}</span>}
              <h3>{s.name}</h3>
              <p>
                {s.role}
                {s.banned !== null
                  ? <span className="bannedtag">Blacklisted</span>
                  : !s.hasBot
                  ? <a className="outline" href={invite(s.id)}><Plus size={16} />Add Flipsy</a>
                  : s.admin
                    ? <Link href={`/dashboard/${s.id}`}>Open<ChevronRight size={16} /></Link>
                    : <Link href={`/dashboard/member/${s.id}`}>View<ChevronRight size={16} /></Link>}
              </p>
            </article>
          );
        })}
      </div>
  );
}

// a section, optionally split into named sub-groups; empty sub-groups are hidden
function Section({ title, groups, empty }) {
  const total = groups.reduce((sum, [, list]) => sum + list.length, 0);
  return (
    <>
      <h2>{title} <small>{total}</small></h2>
      {total === 0 && <p>{empty}</p>}
      {groups.filter(([, list]) => list.length).map(([name, list]) => (
        <div key={name ?? title}>
          {name && <h3 className="subgroup">{name} <small>{list.length}</small></h3>}
          <Cards list={list} />
        </div>
      ))}
    </>
  );
}

export const metadata = { title: 'Servers' };

export default async function Dashboard({ searchParams }) {
  const { error } = await searchParams;
  const user = await discord('/users/@me');
  const list = user ? await servers() : null;

  if (!list) {
    return (
      <main className="hero">
        <h1>Sign in to continue</h1>
        <p>{error ? 'Sign in failed. Please try again.' : 'See the servers you can manage.'}</p>
        <a className="button" href="/api/login">Sign in with Discord</a>
      </main>
    );
  }

  return (
    <>
      <section className="banner welcome">
        <div>
          <h1>Hi, {user.global_name || user.username}</h1>
          <p>Open one of your servers, or add Flipsy to a new one.</p>
        </div>
        <img src="/banner.jpg" alt="" />
      </section>
      <Section title="Servers you manage" empty="You don’t manage any servers yet."
        groups={[['With Flipsy', list.filter((s) => s.manage && s.hasBot)], ['Without Flipsy', list.filter((s) => s.manage && !s.hasBot)]]} />
      <Section title="Servers you’re a member of" empty="No other servers share Flipsy with you."
        groups={[[null, list.filter((s) => s.hasBot && !s.manage)]]} />
    </>
  );
}
