import Legal from '../../components/Legal';

export const metadata = { title: "Terms of use", description: "The rules for using the Flipsy bot and website." };

const SECTIONS = [
  [
    "Accepting these terms",
    "Using Flipsy means you agree to these terms.",
    "These terms are an agreement between you and the person who runs the hosted Flipsy bot and website, called “the operator” below. By adding Flipsy to a server, running a command, using a button or menu it posts, or signing in to the dashboard, you accept them along with the privacy page.",
    "If you don’t agree, stop using Flipsy and remove it from the servers you manage."
  ],
  [
    "Who can use Flipsy",
    "You must be allowed to use Discord.",
    "You must be at least 13, or the higher minimum age your country sets for Discord, and follow Discord’s Terms of Service and Community Guidelines.",
    "Adding Flipsy to a server requires permission to manage it. By adding it, you confirm that you have that permission and that you may accept these terms for that server."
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
    "Where your local law requires it, tell your members what is logged and why."
  ],
  [
    "Coins and items",
    "They are part of a game and have no money value.",
    "Coins, items, backgrounds, frames, levels and XP can’t be bought with, sold for or exchanged for real money. They belong to the game, and may be changed, rebalanced, reset or lost without compensation."
  ],
  [
    "Blacklisting and removal",
    "Access can be withdrawn for breaking these terms.",
    "The operator may block a user or a server, remove content, reset game progress or make Flipsy leave a server, with or without warning when safety requires it. You can ask about a decision on the support server.",
    "Server staff make their own moderation decisions. Take disagreements about those to the server concerned."
  ],
  [
    "Open source",
    "You may reuse the code. What you do with it is your responsibility.",
    "The bot and website are open source under the MIT licence: anyone may use, copy, change and share the code, keeping the licence notice. The artwork and characters from NoodleCore are not part of that licence.",
    "Copies and modified versions run by other people are not the official Flipsy. The author does not control them, does not endorse them and is not responsible for what they do, what data they collect or any harm that results. If you run your own copy, you are its operator and need your own terms and privacy notice."
  ],
  [
    "No guarantee and liability",
    "Flipsy is provided as it is.",
    "It is a free project that can be slow, go offline, lose data or change features without notice. There is no promise that it is free of errors or suited to a particular purpose. Don’t rely on it as your only moderation tool or backup.",
    "As far as the law allows, the operator and contributors are not liable for any direct or indirect loss caused by using Flipsy or its code, or by being unable to. Nothing here removes rights the law doesn’t let you give up."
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
  return <Legal path="/terms" title={metadata.title} intro={"These terms and conditions cover the Flipsy Discord bot, this website and its dashboard."} sections={SECTIONS} />;
}
