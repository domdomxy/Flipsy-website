import InfoTip from '../../../../components/InfoTip';
import Toast from '../../../../components/Toast';
import Submit from '../../../../components/Submit';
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
  if (!/^[^\s`]{1,5}$/.test(prefix) || /^[<\/]/.test(prefix)) redirect(`${page}?status=invalid&t=${Date.now()}`);
  await redis('HSET', 'prefixes', id, prefix);
  redirect(`${page}?status=saved&t=${Date.now()}`);
}

const MESSAGES = { saved: 'Saved. Flipsy picks it up within 30 seconds.', invalid: 'Use 1 to 5 characters, no spaces or backticks, not starting with / or <.' };

export const metadata = { title: 'Prefix' };

export default async function Prefix({ params, searchParams }) {
  const { guildId } = await params;
  const { status, t } = await searchParams;
  const guild = await adminGuild(guildId);
  if (!guild) return null;
  const current = (await redis('HGET', 'prefixes', guildId)) ?? '!';

  return (
    <>
        <h2>Command prefix<InfoTip text="The characters that start Flipsy’s text commands in this server." /></h2>
        <form action={save} className="card">
          <input type="hidden" name="guild" value={guildId} />
          <label htmlFor="prefix">Prefix</label>
          <input id="prefix" name="prefix" className="search" defaultValue={current} key={current} maxLength={5} />
          <p className="actions">
            <Submit className="button">Save prefix</Submit>
            <Submit className="button ghost" name="reset" value="1">Reset to !</Submit>
          </p>
          {MESSAGES[status] && <Toast key={t} kind={status === 'saved' ? 'success' : 'error'} text={MESSAGES[status]} clear={['status', 't']} />}
        </form>
        <p>In Discord: <code>{current}prefix set &lt;new_prefix&gt;</code></p>
    </>
  );
}
