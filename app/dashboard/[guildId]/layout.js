import { adminGuild } from '../../../lib/discord';

export default async function ServerLayout({ children, params }) {
  const { guildId } = await params;
  if (!(await adminGuild(guildId))) return <><h2>No access</h2><p>You need to be an administrator of this server. <a href="/dashboard">Back to servers</a></p></>;
  return children;
}
