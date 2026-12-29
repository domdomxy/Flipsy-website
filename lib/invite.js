// permissions=8 (Administrator) gives Flipsy its own role on join, matching the bot's invite command
export const invite = (guildId) => `https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_CLIENT_ID}&scope=bot+applications.commands&permissions=8${guildId ? `&guild_id=${guildId}` : ''}`;
