import Link from 'next/link';
import { ChevronRight, Plus } from 'lucide-react';
import { discord } from '../../lib/discord';
import { servers } from '../../lib/servers';

function Cards({ title, list, empty }) {
  return (
    <>
      <h2>{title} <small>{list.length}</small></h2>
      {list.length === 0 && <p>{empty}</p>}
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
                {!s.hasBot
                  ? <a className="outline" href={`https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_CLIENT_ID}&scope=bot+applications.commands&guild_id=${s.id}`}><Plus size={16} />Add Flipsy</a>
                  : s.admin
                    ? <Link href={`/dashboard/${s.id}`}>Open<ChevronRight size={16} /></Link>
                    : <span>Admins only</span>}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}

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
          <p>Open a server Flipsy is in, or add Flipsy to a new one.</p>
        </div>
        <img src="/banner.jpg" alt="" />
      </section>
      <Cards title="Servers with Flipsy" list={list.filter((s) => s.hasBot)} empty="Flipsy isn’t in any of your servers yet. Add it below." />
      <Cards title="Add Flipsy to another server" list={list.filter((s) => !s.hasBot)} empty="Flipsy is already in every server you manage." />
    </>
  );
}
