import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';

export default function SetupList({ guild, state }) {
  const mod = state.moderation ?? {};
  const steps = [
    ['Add Flipsy to your server', true],
    ['Pick a log channel', mod.logs?.targets.length > 0, 'moderation/logs'],
    ['Welcome new members', !!state.greetings?.join, 'welcome/join'],
    ['Turn on anti-spam', !!mod.antispam?.enabled, 'moderation/antispam', 'Recommended'],
    ['Turn on anti-raid', mod.antiraid?.days > 0, 'moderation/antiraid', 'Optional'],
    ['Set up tickets', !!state.desk?.on, 'tickets/setup', 'Optional'],
  ];
  const done = steps.filter((s) => s[1]).length;
  if (done === steps.length) return null;

  return (
    <section className="setup" aria-labelledby="setup-title">
      <header>
        <h2 id="setup-title">Get set up</h2>
        <span>{done} of {steps.length} done</span>
        <progress value={done} max={steps.length} aria-labelledby="setup-title" />
      </header>
      <ul>
        {steps.map(([name, ok, page, note]) => {
          const row = <><i aria-hidden="true">{ok && <Check size={14} strokeWidth={3} />}</i><b>{name}</b>{note && <small>{note}</small>}{!ok && <span>Set up <ChevronRight size={16} aria-hidden="true" /></span>}</>;
          return <li key={name} data-done={ok}>{ok ? <div>{row}<span className="sr">Done</span></div> : <Link href={`/dashboard/${guild}/${page}`}>{row}</Link>}</li>;
        })}
      </ul>
    </section>
  );
}
