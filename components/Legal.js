import { SUPPORT } from '../lib/blocked';
import './legal.css';

const PAGES = [['/terms', 'Terms of use'], ['/privacy', 'Privacy'], ['/copyright', 'Copyright']];
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// sections: [title, short summary, paragraphs or bullet lists]
export default function Legal({ path, title, intro, sections }) {
  return (
    <main className="legal">
      <nav className="legaltabs" aria-label="Legal pages">
        {PAGES.map(([href, name]) => <a key={href} href={href} aria-current={href === path ? 'page' : undefined}>{name}</a>)}
      </nav>
      <header>
        <h1>{title}</h1>
        <p>{intro}</p>
        <small>Last updated 31 December 2026</small>
      </header>
      <ol className="toc" aria-label="On this page">
        {sections.map(([name]) => <li key={name}><a href={`#${slug(name)}`}>{name}</a></li>)}
      </ol>
      {sections.map(([name, short, ...blocks], i) => (
        <section key={name} id={slug(name)}>
          {/* the heading stays in view while its text scrolls past */}
          <div className="heading">
            <span>{i + 1}</span>
            <h2>{name}</h2>
          </div>
          <div>
            <p className="short">{short}</p>
            {blocks.map((block, n) => Array.isArray(block)
              ? <ul key={n}>{block.map((item) => <li key={item}>{item}</li>)}</ul>
              : <p key={n}>{block}</p>)}
          </div>
        </section>
      ))}
      <p className="contact">Questions or requests: <a href={SUPPORT}>ask on the Flipsy support server</a>.</p>
    </main>
  );
}
