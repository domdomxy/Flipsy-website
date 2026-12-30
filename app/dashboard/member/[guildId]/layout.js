import Blocked from '../../../../components/Blocked';
import { blocked } from '../../../../lib/blocked';
import { myGuilds } from '../../../../lib/discord';

export default async function MemberLayout({ children, params }) {
  const { guildId } = await params;
  const entry = await blocked(guildId);
  if (!entry) return children;
  const mine = (await myGuilds())?.some((g) => g.id === guildId);
  return (
    <Blocked title="This server is blacklisted" text="Flipsy can’t be used or added here." reason={mine && entry.reason}>
      <a className="button ghost" href="/dashboard">Back to servers</a>
    </Blocked>
  );
}
