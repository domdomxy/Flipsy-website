import Link from 'next/link';
import { Waiting } from '../../../../components/Editor';
import PostEditor from '../../../../components/PostEditor';
import { load } from '../../../../lib/state';

export const metadata = { title: 'Send a message' };

export default async function Page({ params, searchParams }) {
  const { guildId } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(guildId);
  if (state === undefined) return null;

  return (
    <>
      <h1>Send a message</h1>
      <p>Post an embed or plain text as Flipsy, or edit one Flipsy already sent. In Discord, <Link href="/commands#utility">the message commands</Link> do the same.</p>
      <Waiting sent={sent} notice={notice} />
      {!state?.channels ? <p>Waiting for Flipsy. Update and restart the bot, then refresh.</p>
        : <PostEditor guild={guildId} channels={state.channels} />}
    </>
  );
}
