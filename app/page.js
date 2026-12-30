import Demo from '../components/Demo';
import LiveStats from '../components/LiveStats';
import { invite } from '../lib/invite';
import commands from '../data/commands.json';
import './home.css';

const DASHBOARD = [
  ['Command switches', 'Turn commands or whole categories on and off, per server or per channel.'],
  ['Tags and triggers', 'Write your own replies and reactions.'],
  ['Ticket panels', 'Edit panels and categories, then post them in a channel.'],
  ['Moderation settings', 'Set up mod logs, anti-spam and anti-raid.'],
  ['Profiles and backgrounds', 'Members see their level and rank, and pick how their cards look.'],
];


const SHOW = [
  ['Website', 'https://noodlecore.net/'],
  ['YouTube', 'https://www.youtube.com/@NoodleCoreTV'],
  ['Instagram', 'https://www.instagram.com/noodlecorelol/'],
  ['TikTok', 'https://www.tiktok.com/@noodlecorelol'],
  ['Facebook', 'https://www.facebook.com/noodlecoretv'],
  ['Patreon', 'https://www.patreon.com/cw/NoodleCore'],
];

const CARDS = [
  ['Moderation that keeps records', 'Warnings, timeouts, bans, channel locks and a mod log.', '!warn @sam Spamming', 'wide'],
  ['Levels', 'XP for chatting, roles as rewards.', '!leaderboard weekly', ''],
  ['Music', 'YouTube, SoundCloud and Spotify links.', '!play <song>', ''],
  ['An economy to play with', 'Games, hunting, cooking, trading and a shop.', 'Hunt, cook, trade', 'wide'],
  ['Voice', 'Text to speech and personal voice channels.', '!vc lock', ''],
  ['Tickets', 'Private support channels with transcripts.', '!ticket setup', ''],
  ['Utility', 'Reminders, polls, translation and time zones.', '!tr fr Good morning', ''],
];

export default function Home() {
  return (
    <main className="home">
      <header className="home-hero">
        <div>
        <h1>One bot.<br />Every corner of your server.</h1>
        <p>Moderation, levels, music, games and support tickets, all from Flipsy.</p>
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
        {CARDS.map(([title, text, sample, size]) => (
          <article key={title} className={size}>
            <code>{sample}</code>
            <h3>{title}</h3>
            <p>{text}</p>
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
        <ul>
          {SHOW.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noreferrer"><b>{name}</b><small>{new URL(url).hostname.replace('www.', '')}</small></a></li>)}
        </ul>
      </section>
      <section className="faq">
      <h2>Questions</h2>
      <div>
      <details><summary>What prefix does Flipsy use?</summary><p>The examples use !, and administrators can change it.</p></details>
      <details><summary>Who can use the dashboard?</summary><p>Administrators manage a server’s settings. Members can see their own profile, backgrounds and the command list.</p></details>
      <details><summary>Where are all the commands?</summary><p>See the <a href="/commands">list of {commands.length} commands</a>.</p></details>
      </div>
      </section>
      <section className="cta">
        <h2>Bring Flipsy to your server</h2>
        <a className="button" href={invite()}>Add to Discord</a>
      </section>
    </main>
  );
}
