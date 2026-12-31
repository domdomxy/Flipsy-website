import Legal from '../../components/Legal';

export const metadata = { title: "Privacy", description: "What Flipsy stores, why, and how to have it removed." };

const SECTIONS = [
  [
    "What the bot stores",
    "Mostly Discord IDs, plus what features need to work.",
    [
      "User, server, channel and role IDs.",
      "Levels, XP, coins, items, tasks and cosmetic choices.",
      "Reminders, time zone and other preferences you set.",
      "Warnings, mutes, bans, moderation settings and the roles a member had, so staff can manage the server.",
      "Server content you create: tags, triggers, welcome messages, ticket and giveaway setup.",
      "Reports you send, including your name, ID and what you wrote."
    ]
  ],
  [
    "Messages",
    "Flipsy reads messages to work, and some features pass them on.",
    "It reads messages to run commands and triggers, award XP and filter spam. If staff turn on logging or ticket transcripts, message text can be copied to channels or files that the server’s staff can see. Text you send to translation, speech or music features goes to the service that does that job."
  ],
  [
    "What the website collects",
    "Only what signing in and using the dashboard requires.",
    "Signing in with Discord shares your profile and server list with the site. An access token is kept in a cookie your browser sends back to us, and it expires. Your theme choice stays in your browser. There are no advertising or tracking cookies in the site’s code. The host, database provider and Google Fonts receive the technical data any web request carries, such as your IP address."
  ],
  [
    "Why and who sees it",
    "Data is used to run Flipsy and is not sold.",
    "Server staff see their server’s data. The bot owner and support moderators see user and server reports. Only the bot owner sees website problem reports."
  ],
  [
    "How long it is kept",
    "Until it is no longer needed or you ask for removal.",
    "Report screenshots are deleted after 90 days. Other data can stay until the feature removes it or it is deleted on request. Removing the bot from a server does not by itself erase that server’s data."
  ],
  [
    "Your choices",
    "You can ask to see, correct or delete your data.",
    "Ask on the support server from the account concerned. Some records, such as moderation history or blacklist entries, may be kept when needed to keep people safe. You can also end the website’s access in Discord under Authorised Apps."
  ]
];

export default function Page() {
  return <Legal path="/privacy" title={metadata.title} intro={"What the bot and website collect, why they need it and what you can ask for."} sections={SECTIONS} />;
}
