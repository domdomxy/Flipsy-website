import { cookies } from 'next/headers';
import Modules from '../../components/Modules';

async function discord(path, token) {
  const res = await fetch(`https://discord.com/api${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  return res.ok ? res.json() : null;
}

export default async function Dashboard({ searchParams }) {
  const { error } = await searchParams;
  const token = (await cookies()).get('token')?.value;
  const [user, guilds] = token
    ? await Promise.all([discord('/users/@me', token), discord('/users/@me/guilds', token)])
    : [];

  if (!user || !guilds) {
    return (
      <main className="hero">
        <h1>Sign in to continue</h1>
        <p>{error ? 'Sign in failed. Please try again.' : 'See the servers you can manage.'}</p>
        <a className="button" href="/api/login">Sign in with Discord</a>
      </main>
    );
  }

  // 0x20 is the Manage Server permission
  const managed = guilds.filter((g) => g.owner || (BigInt(g.permissions) & 0x20n) !== 0n);

  return (
    <main>
      <h1>Hi, {user.global_name || user.username}</h1>
      <div className="servers">
        {managed.map((g) => (
          <article key={g.id}>
            {g.icon
              ? <img src={`https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128`} alt="" />
              : <span className="avatar">{g.name[0]}</span>}
            <h3>{g.name}</h3>
            {(g.owner || (BigInt(g.permissions) & 0x8n) !== 0n) && <p><a href={`/dashboard/${g.id}/prefix`}>Manage</a></p>}
            <a href={`https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_CLIENT_ID}&scope=bot+applications.commands&guild_id=${g.id}`}>Add Flipsy</a>
          </article>
        ))}
      </div>
      {managed.length === 0 && <p>You have no server with the Manage Server permission.</p>}
      <h2>Modules</h2>
      <p>This is a preview. Changes are not saved yet.</p>
      <Modules />
    </main>
  );
}
