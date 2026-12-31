import Toast from '../../../components/Toast';
import InfoTip from '../../../components/InfoTip';
import Submit from '../../../components/Submit';
import SetupList from '../../../components/SetupList';
import { overlay } from '../../../lib/overlay';
import { queued } from '../../../lib/queue';
import { redirect } from 'next/navigation';
import CategoryCards from '../../../components/CategoryCards';
import { adminGuild } from '../../../lib/discord';
import { redis } from '../../../lib/redis';
import commands from '../../../data/commands.json';
import { SLASH_COMMANDS } from '../../../lib/counts';

async function save(formData) {
  'use server';
  const id = String(formData.get('guild'));
  const prefix = formData.get('reset') ? '!' : String(formData.get('prefix') ?? '');
  const page = `/dashboard/${id}`;
  if (!(await adminGuild(id))) redirect('/dashboard');
  // Same rules as the bot's prefix command
  if (!/^[^\s`]{1,5}$/.test(prefix) || /^[<\/]/.test(prefix)) redirect(`${page}?status=invalid&t=${Date.now()}`);
  await redis('HSET', 'prefixes', id, prefix);
  redirect(`${page}?status=saved&t=${Date.now()}`);
}

const MESSAGES = { saved: 'Saved. Flipsy picks it up within 30 seconds, or when it’s back online.', invalid: 'Use 1 to 5 characters, no spaces or backticks, not starting with / or <.' };

export const metadata = { title: 'Overview' };

export default async function Overview({ params, searchParams }) {
  const { guildId } = await params;
  const { status, t } = await searchParams;
  const guild = await adminGuild(guildId);
  if (!guild) return null;
  const prefix = (await redis('HGET', 'prefixes', guildId)) ?? '!';
  const published = JSON.parse((await redis('GET', `state:${guildId}`)) ?? 'null');
  const state = overlay(published, await queued(guildId)) ?? {};
  const counts = {};
  for (const c of commands) counts[c.category] = (counts[c.category] ?? 0) + 1;
  const stats = [['Members', guild.approximate_member_count ?? 'Unknown'], ['Prefix', prefix], ['Prefix commands', commands.length], ['Slash commands', SLASH_COMMANDS]];

  return (
    <>
      <section className="banner">
        {guild.icon && <img src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`} alt="" />}
        <div><h1>{guild.name}</h1><p>Manage Flipsy in this server. Most commands work with the prefix or a slash.</p></div>
        <dl>{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      {published && <SetupList guild={guildId} state={state} />}
      <h2>Command prefix<InfoTip text="What members type before a text command. Slash commands don’t need it." /></h2>
      <form action={save} className="card editor">
        <input type="hidden" name="guild" value={guildId} />
        <label htmlFor="prefix">The characters that start Flipsy’s text commands.</label>
        <input id="prefix" name="prefix" defaultValue={prefix} key={prefix} maxLength={5} />
        <p className="actions">
          <Submit className="button">Save prefix</Submit>
          <Submit className="button ghost" name="reset" value="1">Reset to !</Submit>
        </p>
        {MESSAGES[status] && <Toast key={t} kind={status === 'saved' ? 'success' : 'error'} text={MESSAGES[status]} clear={['status', 't']} />}
      </form>
      <h2>Command categories<InfoTip text="Turning a category off disables all of its commands. Changes reach Flipsy in about 10 seconds." /></h2>
      <CategoryCards key={guildId} guild={guildId} counts={counts} off={state.off ?? null} />
    </>
  );
}
