import { Waiting } from '../../../../components/Editor';
import TagEditor from '../../../../components/TagEditor';
import { adminGuild } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  if (!(await adminGuild(g))) return null;
  const [raw, notice] = await Promise.all([redis('GET', `state:${g}`), redis('GET', `notice:${g}`)]);
  const state = JSON.parse(raw ?? 'null');

  return (
    <>
      <h1>Tags</h1>
      <p>Saved replies members can call in this server.</p>
      <Waiting sent={sent} notice={notice} />
      {state ? <TagEditor guild={g} tags={state.tags} sent={sent ?? ''} /> : <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p>}
    </>
  );
}
