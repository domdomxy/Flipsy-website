import Modules from '../components/Modules';
import commands from '../data/commands.json';

const invite = `https://discord.com/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_CLIENT_ID}&scope=bot+applications.commands`;

const FEATURES = [
  ['Moderation', 'Warnings, timeouts, bans, channel locks and logs.'],
  ['Levels', 'Members earn XP by chatting and unlock roles.'],
  ['Economy', 'Games, hunting, cooking, trading and a shop.'],
  ['Music', 'Play YouTube, SoundCloud and Spotify links in voice.'],
  ['Voice', 'Text to speech and personal voice channels members can control.'],
  ['Tickets', 'A support ticket system for your server.'],
  ['Utility', 'Reminders, polls, translation, time zones and a calculator.'],
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div>
          <h1>Your server, flipped on.</h1>
          <p>Flipsy brings moderation, levels, music and games to one Discord bot.</p>
          <a className="button" href={invite}>Add Flipsy to Discord</a>
        </div>
        <div className="chat">
          <p><strong>lina</strong><br />!rank</p>
          <p><strong>Flipsy</strong><br />Level 5, 800 XP. Keep chatting to reach level 6.</p>
          <p><strong>sam</strong><br />!play lofi beats</p>
          <p><strong>Flipsy</strong><br />Added to the queue.</p>
        </div>
      </section>
      <h2>What Flipsy does</h2>
      <div className="grid">
        {FEATURES.map(([name, text]) => <div key={name}><h3>{name}</h3><p>{text}</p></div>)}
      </div>
      <p><a href="/commands">See all {commands.length} commands</a></p>
      <h2>Try the switches</h2>
      <Modules />
      <h2>Questions</h2>
      <details><summary>What prefix does Flipsy use?</summary><p>The default examples use !, and administrators can change it.</p></details>
      <details><summary>Who can change the prefix?</summary><p>Server administrators.</p></details>
    </main>
  );
}
