import Legal from '../../components/Legal';

export const metadata = { title: "Privacy", description: "What Flipsy stores, why, and how to have it removed." };

const HIGHLIGHTS = [
  [
    "Not sold",
    "Your data is used to run Flipsy, not for advertising."
  ],
  [
    "No ad trackers",
    "The site’s code adds only sign-in cookies and preferences."
  ],
  [
    "You can ask",
    "Request a copy, a correction or deletion on the support server."
  ]
];

const REFERENCES = [
  [
    "Discord Privacy Policy",
    "https://discord.com/privacy"
  ],
  [
    "Vercel Privacy Policy",
    "https://vercel.com/legal/privacy-policy"
  ],
  [
    "Upstash Privacy Policy",
    "https://upstash.com/trust/privacy.pdf"
  ],
  [
    "Google Privacy Policy",
    "https://policies.google.com/privacy"
  ],
  [
    "Microsoft Privacy Statement",
    "https://privacy.microsoft.com/privacystatement"
  ],
  [
    "YouTube Terms",
    "https://www.youtube.com/t/terms"
  ],
  [
    "Spotify Privacy Policy",
    "https://www.spotify.com/legal/privacy-policy/"
  ],
  [
    "SoundCloud Privacy Policy",
    "https://soundcloud.com/pages/privacy"
  ],
  [
    "MyMemory",
    "https://mymemory.translated.net/"
  ],
  [
    "Open-Meteo terms",
    "https://open-meteo.com/en/terms"
  ]
];

const SECTIONS = [
  [
    "Scope",
    "This covers the official bot and this website.",
    "It explains what is stored, why, who can see it, how long it stays and what you can ask for. Copies of Flipsy run by other people from the open source code are not covered: ask whoever runs them.",
    "Discord collects and uses data under its own [Discord Privacy Policy](https://discord.com/privacy). This page does not change what Discord does."
  ],
  [
    "What the bot stores",
    "Mostly Discord IDs, plus what features need to work.",
    [
      "User, server, channel and role IDs.",
      "Levels, XP, coins, items, tasks and cosmetic choices.",
      "Reminders, time zone and other preferences you set.",
      "Your browser’s time zone, if you sign in on the website. It is kept privately, apart from the time zone you share with !timezone set, and is used when you look up your own time zone without having set one. That card shows it where you run the command. !timezone remove deletes it and stops it being saved again.",
      "Warnings, mutes, temporary bans and moderation settings.",
      "The roles a member had when they left, so they can be restored.",
      "Voice room ownership and ticket records.",
      "Blacklist entries and their reasons."
    ]
  ],
  [
    "Server content",
    "What staff and members create in order to use a feature.",
    "Tags, triggers, welcome, farewell and direct messages, ticket panels and topics, giveaway entries, level rewards, log settings, anti-spam and anti-raid settings and command switches are saved against the server."
  ],
  [
    "Messages",
    "Flipsy reads messages to work, and some features pass them on.",
    "It reads messages in channels it can see to run commands and triggers, award XP and filter spam. If staff turn on logging, deleted or edited message text can be posted to a channel they choose. Purge and ticket features can produce transcripts that staff can see.",
    "Those copies are Discord messages or files, so they stay until someone with access deletes them."
  ],
  [
    "Reports",
    "What you send, and who reads it.",
    "A report about a user or server stores your name and ID, what you reported, your explanation and any screenshots. The operator and support moderators can see it, and the person reported is not shown who sent it. A website problem report is read only by the operator."
  ],
  [
    "What the website collects",
    "Only what signing in and using the dashboard requires.",
    "Signing in with Discord asks for your basic profile and the list of servers you are in, so the site can show the ones relevant to you. The access token is kept in a cookie that scripts on the page can’t read, and it expires. Your theme choice stays in your browser.",
    "The site’s code adds no advertising or tracking cookies. The host, database provider and Google Fonts receive the technical data any web request carries, such as your IP address and browser type."
  ],
  [
    "Cookies and browser storage",
    "A few cookies and two preferences, none for advertising.",
    [
      "token (cookie): keeps you signed in until the Discord token expires.",
      "state (cookie): protects the sign-in step and lasts ten minutes.",
      "tz (cookie): your browser’s time zone, such as Africa/Tunis, kept for a year.",
      "tz_sent (cookie): notes that the time zone was passed to the bot, for a week.",
      "theme (browser storage): remembers light or dark.",
      "sidebar (browser storage): remembers whether the menu is folded."
    ],
    "Blocking cookies stops sign-in from working. The public pages still work without them."
  ],
  [
    "Services that receive data",
    "Some features have to send your request somewhere else.",
    [
      "Discord carries every command, message and sign-in.",
      "Vercel hosts the website, and Upstash holds the data passed between the website and the bot.",
      "Google Translate and MyMemory receive text you ask to translate.",
      "Microsoft’s Edge speech service receives text you ask Flipsy to read aloud.",
      "YouTube, SoundCloud and Spotify receive song searches and links.",
      "Open-Meteo receives place names used to look up a time zone."
    ],
    "These services may process data outside your country and apply their own privacy policies."
  ],
  [
    "Why and who sees it",
    "Data is used to run Flipsy and is not sold.",
    "It is used to provide the features you or server staff turn on, to prevent abuse and to fix problems. Server staff see their own server’s data. The operator has access to what Flipsy stores. Information may be disclosed if the law requires it or to protect people from serious harm.",
    "Where a law such as the GDPR applies, the reasons relied on are: providing the service you asked for, a legitimate interest in keeping Flipsy and its servers safe and working, meeting legal duties, and your consent where a feature depends on it."
  ],
  [
    "How long it is kept",
    "Until it is no longer needed or you ask for removal.",
    "Report screenshots are deleted after 90 days. Reminders go once delivered or cancelled. Other records can stay until the feature removes them or they are deleted on request. Removing the bot from a server does not by itself erase that server’s data."
  ],
  [
    "Your choices and rights",
    "You can ask to see, correct or delete your data.",
    "Ask on the [support server](https://discord.gg/S5FfT9NPe5) from the account concerned, or as the owner of the server concerned. You may be asked to show that the account or server is yours. Depending on where you live, you may also have the right to a copy of your data, to object to its use or to complain to a data protection authority.",
    "Some records, such as moderation history and blacklist entries, may be kept when needed to keep people safe.",
    "Signing out clears the sign-in cookie in that browser. You can also clear your browser’s site data to remove the saved preferences."
  ],
  [
    "Security and children",
    "Reasonable care is taken, but nothing is perfectly secure.",
    "Website traffic is encrypted and dashboard actions check who you are. No system can promise that data will never be accessed without permission. Flipsy is not meant for anyone under 13 or under Discord’s minimum age where you live.",
    "If a breach is discovered that puts you at real risk, the operator will post a notice on the [support server](https://discord.gg/S5FfT9NPe5) and follow any notification the law requires."
  ],
  [
    "Changes",
    "This page can be updated.",
    "When it changes, the date at the top changes with it. Continuing to use Flipsy after that means the new version applies."
  ]
];

export default function Page() {
  return <Legal path="/privacy" title={metadata.title} intro={"What the bot and website collect, why they need it and what you can ask for."} sections={SECTIONS} highlights={HIGHLIGHTS} references={REFERENCES} />;
}
