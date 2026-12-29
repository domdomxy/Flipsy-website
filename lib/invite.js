// What Flipsy's role gets on join: moderation, tickets, channels, roles and voice (not Administrator).
// Keep in step with INVITE_URL in the bot's commands/general/general.py.
const PERMISSIONS = '564427757055575';
export const invite = (guildId) => `https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_CLIENT_ID}&scope=bot+applications.commands&permissions=${PERMISSIONS}${guildId ? `&guild_id=${guildId}` : ''}`;
