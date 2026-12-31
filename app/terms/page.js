import Legal from '../../components/Legal';

export const metadata = { title: "Terms of use", description: "The rules for using the Flipsy bot and website." };

const SECTIONS = [
  [
    "Accepting these terms",
    "Using Flipsy means you agree to these terms.",
    "By adding Flipsy to a server, running a command or signing in to the dashboard, you accept these terms and the privacy page. If you don’t agree, stop using Flipsy and remove it from servers you manage."
  ],
  [
    "Who can use Flipsy",
    "You must be allowed to use Discord.",
    "You must be at least 13, or older if your country requires it, and follow Discord’s Terms of Service and Community Guidelines. If you add Flipsy to a server, you confirm you have permission to do so."
  ],
  [
    "What you must not do",
    "Don’t use Flipsy to hurt people or break the service.",
    [
      "Harass, threaten, scam or spam anyone, including through tags, triggers, welcome messages or reminders.",
      "Post illegal content, or content that sexualises minors.",
      "Automate commands to farm XP or coins, or exploit bugs for an advantage.",
      "Try to access other people’s data, or attack, overload or get around the limits of the bot or website.",
      "Send false or abusive reports."
    ]
  ],
  [
    "Server owners and staff",
    "You are responsible for how you set Flipsy up in your server.",
    "That includes moderation actions, automatic filters, logging and the messages Flipsy sends for you. Tell your members about logging where your local law requires it."
  ],
  [
    "Coins and items",
    "They are part of a game and have no money value.",
    "Coins, items, backgrounds and frames can’t be bought with, sold for or exchanged for real money. They may be changed, rebalanced or reset."
  ],
  [
    "Blacklisting and removal",
    "Access can be withdrawn for breaking these terms.",
    "The bot owner may block a user or server from Flipsy, remove content or leave a server. You can ask about a decision on the support server."
  ],
  [
    "No guarantee",
    "Flipsy is provided as it is.",
    "It is a free project that can be slow, go offline, lose data or change features without notice. Don’t rely on it as your only moderation tool or backup. As far as the law allows, the people who run Flipsy are not liable for losses caused by using it or being unable to use it. Nothing here removes rights the law doesn’t let you give up."
  ],
  [
    "Other services",
    "Some features depend on services run by others.",
    "Discord, and the sources used for features such as music, translation and speech, have their own terms. Flipsy is not made or endorsed by Discord."
  ],
  [
    "Changes",
    "These terms can be updated.",
    "The date at the top shows the latest version. Continuing to use Flipsy after a change means you accept it."
  ]
];

export default function Page() {
  return <Legal path="/terms" title={metadata.title} intro={"These terms and conditions cover the Flipsy Discord bot, this website and its dashboard."} sections={SECTIONS} />;
}
