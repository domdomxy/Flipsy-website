import Demo from '../components/Demo';
import LiveStats from '../components/LiveStats';
import NoodleLinks from '../components/NoodleLinks';
import { invite } from '../lib/invite';
import commands from '../data/commands.json';
import { SUPPORT } from '../lib/blocked';
import './home.css';

const DASHBOARD = [
  ['Command switches', 'Turn commands or whole categories on and off, per server or per channel.'],
  ['Tags and triggers', 'Write your own replies and reactions.'],
  ['Welcome messages', 'Write welcome, farewell and welcome DM messages with a live preview.'],
  ['Follows', 'Choose the accounts to announce and where to post them.'],
  ['Embed builder', 'Design a message and send it to a channel.'],
  ['Command prefix', 'Change what members type before a command.'],
  ['Ticket panels', 'Edit panels and categories, then post them in a channel.'],
  ['Moderation settings', 'Set up mod logs, anti-spam and anti-raid.'],
  ['Profiles and backgrounds', 'Members see their level and rank, and pick how their cards look.'],
  ['Reminders', 'Members set personal reminders and choose game cooldown alerts.'],
  ['Offline saving', 'Server settings changed while Flipsy is offline are kept and applied when it’s back.'],
];


const CARDS = [
  ['Moderation that keeps records', 'Warnings, timeouts, bans, role management, channel locks and lockdown, with anti-spam, anti-raid and a mod log.', '!warn @sam Spamming', 'wide'],
  ['Levels', 'XP for chatting, roles as rewards.', '!leaderboard weekly', ''],
  ['Music', 'YouTube, SoundCloud and Spotify links.', '!play <song>', ''],
  ['An economy to play with', 'Games, hunting, cooking, trading and a shop.', 'Hunt, cook, trade', 'wide'],
  ['Voice', 'Text to speech and personal voice channels.', '!vc lock', ''],
  ['Tickets', 'Private support channels with transcripts.', '!ticket', ''],
  ['Utility', 'Reminders, polls, translation and time zones.', '!tr fr Good morning', ''],
  ['Welcome and goodbye', 'Greet new members in a channel or by DM, with embeds and link buttons, and say farewell.', 'Welcome {user}!', 'wide'],
  ['Follows', 'Announce new posts and streams from YouTube, Twitch, Kick, GitHub, Bluesky, Mastodon, Steam and RSS.', '!follow add youtube @NoodleCoreTV #news', ''],
  ['Giveaways', 'Members enter with a button. Pick the length, the winners and an optional required role.', '!giveaway start 1d 1 Nitro', ''],
  ['Fun', 'Hugs, ship scores, vibe checks, duels and rock-paper-scissors.', '!hug @sam', ''],
  ['Reports', 'Report a user or server with screenshots, then follow what happens to it.', '!report @someone', ''],
  ['Tags that think', 'Variables, logic, embeds and commands in your tags with TagScript.', '{user}, you’re member {membercount}', 'full', '/docs'],
];

export default function Home() {
  return (
    <main className="home">
      <header className="home-hero">
        <div>
        <h1>One bot.<br />Every corner of your server.</h1>
        <p>Moderation, welcomes, levels, music, games and support tickets, all from Flipsy.</p>
        <div className="actions">
          <a className="button" href={invite()}>Add to Discord</a>
          <a className="button ghost" href="/dashboard">Open dashboard</a>
        </div>
        </div>
        <Demo />
      </header>
      <LiveStats commands={commands.length} />
      <h2 id="features">What Flipsy does</h2>
      <div className="bento">
        {CARDS.map(([title, text, sample, size, href]) => (
          <article key={title} className={size}>
            <code>{sample}</code>
            <h3>{title}</h3>
            <p>{text}{href && <> <a href={href}>Read the TagScript docs</a></>}</p>
          </article>
        ))}
      </div>
      <h2>Manage it from the web</h2>
      <ul className="manage">
        {DASHBOARD.map(([title, text]) => <li key={title}><b>{title}</b><span>{text}</span></li>)}
      </ul>
      <section className="show" aria-labelledby="show">
        <div>
          <h2 id="show">Flipsy comes from NoodleCore</h2>
          <p>NoodleCore is an animated series about Jade, Illie and Flipsy, a green lovebird with a dry sense of humour. This bot is inspired by him. Watch the original and support its creators.</p>
        </div>
        <NoodleLinks />
      </section>
      <section className="faq">
      <h2>Questions</h2>
      <div>
      <details><summary>What prefix does Flipsy use?</summary><p>The examples use !, and administrators can change it.</p></details>
      <details><summary>Who can use the dashboard?</summary><p>Administrators manage a server’s settings. Members can see their own profile, backgrounds and the command list.</p></details>
      <details><summary>Where are all the commands?</summary><p>The <a href="/commands">commands list</a> shows all {commands.length}.</p></details>
      <details><summary>What happens if Flipsy is offline?</summary><p>Commands don’t work until it’s back. Server settings you change on the dashboard are saved and applied then.</p></details>
      <details><summary>What permissions does it need?</summary><p>The invite link asks for what moderation, tickets, channels, roles and voice need. It doesn’t ask for Administrator.</p></details>
      <details><summary>Where can I get help?</summary><p>Join the <a href={SUPPORT}>support server</a>. For a problem with this site, <a href="/report-issue">report it here</a>.</p></details>
      <details><summary>Is the code public?</summary><p>Yes. The <a href="https://github.com/domdomxy/Flipsy">bot</a> and the <a href="https://github.com/domdomxy/Flipsy-website">website</a> are on GitHub.</p></details>
      </div>
      </section>
      <section className="cta">
        <h2>Bring Flipsy to your server</h2>
        <a className="button" href={invite()}>Add to Discord</a>
      </section>
    </main>
  );
}
