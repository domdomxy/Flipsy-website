import { Waiting } from '../../../../components/Editor';
import PostEditor from '../../../../components/PostEditor';
import { me } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';
import { load } from '../../../../lib/state';

export const metadata = { title: 'Send a message' };

export default async function Page({ params, searchParams }) {
  const { guildId } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(guildId);
  if (state === undefined) return null;
  // a message the bot fetched for this admin, ready to be edited
  const draft = JSON.parse((await redis('GET', `post:${guildId}:${(await me())?.id}`)) ?? 'null');

  return (
    <>
      <h1>Send a message</h1>
      <p>Post an embed or plain text as Flipsy, or edit one Flipsy already sent.</p>
      <Waiting sent={sent} notice={notice} />
      {!state?.channels ? <p>Waiting for Flipsy. Update and restart the bot, then refresh.</p>
        : <PostEditor key={draft?.nonce ?? 'new'} guild={guildId} channels={state.channels} draft={draft} />}
    </>
  );
}
