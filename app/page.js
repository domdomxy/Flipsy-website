import Demo from '../components/Demo';
import Modules from '../components/Modules';
import commands from '../data/commands.json';

const invite = `https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_CLIENT_ID}&scope=bot+applications.commands`;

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
    <main>
      <header className="home-hero">
        <div>
        <h1>One bot.<br />Every corner of your server.</h1>
        <p>Moderation, levels, music, games and support tickets, all from Flipsy.</p>
        <div className="actions">
          <a className="button" href={invite}>Add to Discord</a>
          <a className="button ghost" href="/dashboard">Open dashboard</a>
        </div>
        </div>
        <Demo />
      </header>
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
      <h2>Try the switches</h2>
      <Modules />
      <h2>Questions</h2>
      <details><summary>What prefix does Flipsy use?</summary><p>The examples use !, and administrators can change it.</p></details>
      <details><summary>Where are all the commands?</summary><p>See the <a href="/commands">list of {commands.length} commands</a>.</p></details>
      <section className="cta">
        <h2>Bring Flipsy to your server</h2>
        <a className="button" href={invite}>Add to Discord</a>
      </section>
    </main>
  );
}
