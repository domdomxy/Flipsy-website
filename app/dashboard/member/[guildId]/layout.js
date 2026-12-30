import Blocked from '../../../../components/Blocked';
import { blocked } from '../../../../lib/blocked';
import { myGuilds } from '../../../../lib/discord';

export default async function MemberLayout({ children, params }) {
  const { guildId } = await params;
  const entry = await blocked(guildId);
  if (!entry) return children;
  const mine = (await myGuilds())?.some((g) => g.id === guildId);
  return (
    <Blocked status="Server blacklisted" title="Flipsy can’t be used here" text="Flipsy has been turned off for this server and can’t be added again." entry={entry} showReason={!!mine} idLabel="Server ID">
      <a className="button ghost" href="/dashboard">Back to servers</a>
    </Blocked>
  );
}
