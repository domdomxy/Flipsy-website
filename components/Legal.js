'use client';
import { useEffect, useState } from 'react';
import { SUPPORT } from '../lib/blocked';
import './legal.css';

const PAGES = [['/terms', 'Terms of use'], ['/privacy', 'Privacy'], ['/copyright', 'Copyright']];
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const external = { target: '_blank', rel: 'noreferrer' };

// [text](https://…) inside the page text becomes a link
const rich = (text) => text.split(/(\[[^\]]+\]\(https:\/\/[^)\s]+\)|`[^`]+`)/).map((part, i) => {
  if (!(i % 2)) return part;
  if (part[0] === '`') return <code key={i}>{part.slice(1, -1)}</code>;
  const [, label, href] = part.match(/\[(.+)\]\((.+)\)/);
  return <a key={i} href={href} {...external}>{label}</a>;
});

// sections: [title, short summary, paragraphs or bullet lists]
export default function Legal({ path, title, intro, sections, highlights, references, tabs = PAGES, label = 'Legal pages' }) {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const words = JSON.stringify(sections).split(/\s+/).length;

  // which section is being read, and how far down the page
  useEffect(() => {
    const update = () => {
      const all = [...document.querySelectorAll('.legal section[data-n]')];
      setCurrent(Math.max(0, all.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.35).length - 1));
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(room > 0 ? Math.min(1, window.scrollY / room) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <main className="legal">
      <div className="progress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
      <header>
        <nav className="legaltabs" aria-label={label}>
          {tabs.map(([href, name]) => <a key={href} href={href} aria-current={href === path ? 'page' : undefined}>{name}</a>)}
        </nav>
        <h1>{title}</h1>
        <p>{intro}</p>
        <small>Last updated 31 December 2026 · about {Math.max(1, Math.round(words / 220))} minutes to read</small>
        <dl>
          {highlights.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        </dl>
      </header>
      <ol className="toc" aria-label="On this page">
        {sections.map(([name], i) => <li key={name}><a href={`#${slug(name)}`}><span>{i + 1}</span>{name}</a></li>)}
      </ol>
      {sections.map(([name, short, ...blocks], i) => (
        <section key={name} id={slug(name)} data-n={i} data-current={i === current}>
          {/* the heading stays in view while its text scrolls past */}
          <div className="heading">
            <span>{i + 1}</span>
            <h2>{name}</h2>
          </div>
          <div>
            <p className="short">{short}</p>
            {blocks.map((block, n) => Array.isArray(block)
              ? <ul key={n}>{block.map((item) => <li key={item}>{rich(item)}</li>)}</ul>
              : block.code ? <pre key={n}><code>{block.code}</code></pre>
              : <p key={n}>{rich(block)}</p>)}
          </div>
        </section>
      ))}
      <section className="references">
        <div className="heading"><h2>References</h2><p>Official pages mentioned here. They open in a new tab.</p></div>
        <ul>
          {references.map(([name, href]) => (
            <li key={href}><a href={href} {...external}><b>{name}</b><small>{new URL(href).hostname.replace('www.', '')}</small></a></li>
          ))}
        </ul>
      </section>
      <div className="contact">
        <div><b>Questions or requests?</b><p>Ask on the Flipsy support server.</p></div>
        <a className="button" href={SUPPORT} {...external}>Open support server</a>
        <a className="button ghost" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top</a>
      </div>
    </main>
  );
}
