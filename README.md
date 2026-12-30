# Flipsy website

The website and dashboard for [Flipsy](https://github.com/domdomxy/Flipsy), a Discord bot based on the [NoodleCore](https://noodlecore.net/) show. Built with Next.js and React.

Live at https://flipsy-website.vercel.app

## Pages

| Address | What it is for |
|---|---|
| `/` | Home: features, live numbers, NoodleCore links and questions |
| `/about` | Who Flipsy is and what the bot does |
| `/status` | Whether the bot is online, uptime, ping and counts |
| `/commands` | Commands list |
| `/report-issue` | Report a problem with the website (signed in) |
| `/dashboard` | Server settings for administrators; profile, backgrounds and reminders for members |
| `/dashboard/report` | Report a user or server, and follow your reports |
| `/dashboard/owner` | Bot owner: servers, blacklist, reports and website issues. Moderators see reports only |

## Run it

You need Node.js, a Discord application and an [Upstash](https://upstash.com/) Redis database.

1. `npm install`
2. Create `.env.local`:

   ```
   NEXT_PUBLIC_CLIENT_ID=your Discord application ID
   DISCORD_CLIENT_SECRET=your Discord client secret
   UPSTASH_REDIS_REST_URL=...
   UPSTASH_REDIS_REST_TOKEN=...
   ```

3. In the Discord developer portal, under OAuth2, add the redirect `http://localhost:3000/api/callback`.
4. `npm run dev`, then open http://localhost:3000

Never commit `.env.local`.

## Deploy

The site is hosted on Vercel. Add the same four variables to the project, and add `https://<your domain>/api/callback` as a redirect in the developer portal.

## How it works with the bot

The website never talks to the bot directly. The bot publishes what the pages show (servers, settings, reports, status) to Redis, and the website queues changes there for the bot to apply. The bot uses the same database, so it must be running for changes to take effect.

The status page counts the bot as offline when it has not reported for two minutes.

## Things to keep in step with the bot

- `data/commands.json` mirrors the command list in the bot's `commands/catalog.py`.
- The invite permissions in `lib/invite.js` match `INVITE_URL` in `commands/general/general.py`.
