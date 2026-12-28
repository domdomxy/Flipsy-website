import { redirect } from 'next/navigation';
import { adminGuild } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';

async function save(formData) {
  'use server';
  const id = String(formData.get('guild'));
  const prefix = formData.get('reset') ? '!' : String(formData.get('prefix') ?? '');
  const page = `/dashboard/${id}/prefix`;
  if (!(await adminGuild(id))) redirect('/dashboard');
  // Same rules as the bot's prefix command
  if (!/^[^\s`]{1,5}$/.test(prefix) || /^[<\/]/.test(prefix)) redirect(`${page}?status=invalid`);
  await redis('HSET', 'prefixes', id, prefix);
  redirect(`${page}?status=saved`);
}

const MESSAGES = { saved: 'Saved. Flipsy picks it up within 30 seconds.', invalid: 'Use 1 to 5 characters, no spaces or backticks, not starting with / or <.' };

export default async function Prefix({ params, searchParams }) {
  const { guildId } = await params;
  const { status } = await searchParams;
  const guild = await adminGuild(guildId);
  if (!guild) return <main><h2>No access</h2><p>You need to be an administrator of this server. <a href="/dashboard">Back to servers</a></p></main>;
  const current = (await redis('HGET', 'prefixes', guildId)) ?? '!';

  return (
    <main className="dash">
      <aside>
        <strong>{guild.name}</strong>
        <a href={`/dashboard/${guildId}/prefix`} aria-current="page">Prefix</a>
        <a href="/commands">Commands</a>
        <a href="/dashboard">All servers</a>
      </aside>
      <section>
        <h2>Command prefix</h2>
        <p>The characters that start Flipsy’s text commands in this server.</p>
        <form action={save} className="card">
          <input type="hidden" name="guild" value={guildId} />
          <label htmlFor="prefix">Prefix</label>
          <input id="prefix" name="prefix" className="search" defaultValue={current} key={current} maxLength={5} />
          <p className="actions">
            <button className="button">Save prefix</button>
            <button className="button ghost" name="reset" value="1">Reset to !</button>
          </p>
          {MESSAGES[status] && <p role="status">{MESSAGES[status]}</p>}
        </form>
        <p>In Discord: <code>{current}prefix set &lt;new_prefix&gt;</code></p>
      </section>
    </main>
  );
}
