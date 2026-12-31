import Legal from '../../components/Legal';

export const metadata = { title: "Terms of use", description: "The rules for using the Flipsy bot and website." };

const HIGHLIGHTS = [
  [
    "A free, community bot",
    "No payments, and coins have no money value."
  ],
  [
    "Play fair",
    "No harassment, spam, exploits or false reports."
  ],
  [
    "Open source",
    "Reuse the code, and take responsibility for your copy."
  ]
];

const REFERENCES = [
  [
    "Discord Terms of Service",
    "https://discord.com/terms"
  ],
  [
    "Discord Privacy Policy",
    "https://discord.com/privacy"
  ],
  [
    "Discord Community Guidelines",
    "https://discord.com/guidelines"
  ],
  [
    "Discord Developer Terms",
    "https://support-dev.discord.com/hc/en-us/articles/8562894815383-Discord-Developer-Terms-of-Service"
  ],
  [
    "MIT licence",
    "https://opensource.org/license/mit"
  ],
  [
    "Bot source code",
    "https://github.com/domdomxy/Flipsy"
  ]
];

const SECTIONS = [
  [
    "Accepting these terms",
    "Using Flipsy means you agree to these terms.",
    "These terms are an agreement between you and the person who runs the hosted Flipsy bot and website, called “the operator” below. By adding Flipsy to a server, running a command, using a button or menu it posts, or signing in to the dashboard, you accept them along with the privacy page.",
    "If you don’t agree, stop using Flipsy and remove it from the servers you manage.",
    "These terms sit alongside the [Discord Terms of Service](https://discord.com/terms), which always applies to anything done on Discord. Where Discord’s rules are stricter, follow Discord’s."
  ],
  [
    "Who can use Flipsy",
    "You must be allowed to use Discord.",
    "You must be at least 13, or the higher minimum age your country sets for Discord, and follow Discord’s Terms of Service and [Community Guidelines](https://discord.com/guidelines).",
    "Adding Flipsy to a server requires permission to manage it. By adding it, you confirm that you have that permission and that you may accept these terms for that server.",
    "A parent or guardian who allows a young person to use Flipsy where the law requires their consent accepts these terms for them."
  ],
  [
    "Your account and the dashboard",
    "Keep your Discord account safe.",
    "The dashboard uses your Discord sign-in, so Flipsy never asks for your Discord password. What is done through your account is treated as done by you. If you think it has been taken over, secure it with Discord first, then tell us on the [support server](https://discord.gg/S5FfT9NPe5).",
    "What you can see or change in the dashboard follows your role in each server. Losing a permission in Discord removes the matching access."
  ],
  [
    "What Flipsy does",
    "A free bot with a web dashboard.",
    "Features include moderation, logs, anti-spam and anti-raid, levels, an economy game, music, text to speech, tickets, welcome messages, tags, triggers, reminders and giveaways. Which of them work in a server depends on its settings and on the permissions Flipsy was given."
  ],
  [
    "What you must not do",
    "Don’t use Flipsy to hurt people or break the service.",
    [
      "Harass, threaten, scam, impersonate or spam anyone, including through tags, triggers, welcome messages, reminders or text to speech.",
      "Post or spread illegal content, or any content that sexualises minors.",
      "Share other people’s private information without permission.",
      "Use automation, extra accounts or bugs to farm XP, coins or items.",
      "Try to access data that isn’t yours, or attack, overload or get around the limits of the bot or website.",
      "Send false, repeated or abusive reports.",
      "Use music or other features to break another service’s rules or anyone’s rights."
    ]
  ],
  [
    "Server owners and staff",
    "You are responsible for how you set Flipsy up.",
    "This includes warnings, timeouts, bans, automatic filters, logging, transcripts and the messages Flipsy sends on your behalf. Check settings before relying on them, and give Flipsy only the permissions it needs.",
    "Where your local law requires it, tell your members what is logged and why.",
    "Staff should test moderation and filter settings in a quiet channel, review logs for mistakes and offer members a way to question a decision. An automatic filter can be wrong."
  ],
  [
    "Coins and items",
    "They are part of a game and have no money value.",
    "Coins, items, backgrounds, frames, levels and XP can’t be bought with, sold for or exchanged for real money. They belong to the game, and may be changed, rebalanced, reset or lost without compensation.",
    "A trade or purchase inside the game is final unless the operator decides to correct a bug. Selling accounts, coins or items for real money is not allowed."
  ],
  [
    "Blacklisting and removal",
    "Access can be withdrawn for breaking these terms.",
    "The operator may block a user or a server, remove content, reset game progress or make Flipsy leave a server, with or without warning when safety requires it. You can ask about a decision on the [support server](https://discord.gg/S5FfT9NPe5).",
    "Server staff make their own moderation decisions. Take disagreements about those to the server concerned.",
    "A blacklisted person or server can lose access to commands and the dashboard. Creating another account to get around a block is a further breach."
  ],
  [
    "Reports and complaints",
    "Report problems honestly and with enough detail.",
    "Users and servers can be reported from the dashboard, and website problems from the footer. Reports are reviewed when someone is available, with no promised response time. They don’t replace reporting to Discord, or contacting the police when someone is in danger."
  ],
  [
    "Open source",
    "You may reuse the code. What you do with it is your responsibility.",
    "The bot and website are open source under the [MIT licence](https://opensource.org/license/mit): anyone may use, copy, change and share the code, keeping the licence notice. The artwork and characters from NoodleCore are not part of that licence.",
    "Copies and modified versions run by other people are not the official Flipsy. The author does not control them, does not endorse them and is not responsible for what they do, what data they collect or any harm that results. If you run your own copy, you are its operator and need your own terms and privacy notice."
  ],
  [
    "No guarantee and liability",
    "Flipsy is provided as it is.",
    "It is a free project that can be slow, go offline, lose data or change features without notice. There is no promise that it is free of errors or suited to a particular purpose. Don’t rely on it as your only moderation tool or backup.",
    "As far as the law allows, the operator and contributors are not liable for any direct or indirect loss caused by using Flipsy or its code, or by being unable to. Nothing here removes rights the law doesn’t let you give up."
  ],
  [
    "Responsibility for misuse",
    "If your use causes harm, it is yours to answer for.",
    "If you break these terms, the law or someone else’s rights while using Flipsy, you are responsible for the claims and costs that follow, as far as the law allows.",
    "If one part of these terms turns out to be unenforceable, the rest still applies. Not enforcing a rule once does not give up the right to enforce it later."
  ],
  [
    "Other services",
    "Some features depend on services run by others.",
    "Discord, YouTube, Spotify, SoundCloud and the translation, speech, hosting and database services Flipsy relies on have their own terms. A change on their side can break a feature. Flipsy is not made, sponsored or endorsed by any of them."
  ],
  [
    "Changes and ending",
    "These terms can be updated, and you can leave at any time.",
    "The date at the top shows the latest version. Continuing to use Flipsy after a change means you accept it. To stop, remove the bot from your server and end the website’s access under Authorised Apps in Discord. The service may also be shut down."
  ]
];

export default function Page() {
  return <Legal path="/terms" title={metadata.title} intro={"These terms and conditions cover the Flipsy Discord bot, this website and its dashboard."} sections={SECTIONS} highlights={HIGHLIGHTS} references={REFERENCES} />;
}
