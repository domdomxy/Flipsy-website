import { SUPPORT } from '../lib/blocked';
import { invite } from '../lib/invite';
import { cookies } from 'next/headers';
import './globals.css';
import ExternalLinks from '../components/ExternalLinks';
import TimeZone from '../components/TimeZone';
import ThemeToggle from '../components/ThemeToggle';

export const metadata = { title: { default: 'Flipsy', template: '%s · Flipsy' }, description: 'One Discord bot for moderation, levels, music, games and tickets.' };

const initTheme = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

const FOOTER = [
  ['Product', [['Features', '/#features'], ['Commands list', '/commands'], ['TagScript docs', '/docs'], ['Dashboard', '/dashboard'], ['Add to Discord', invite()]]],
  ['Resources', [['Support server', SUPPORT], ['About', '/about'], ['Status', '/status'], ['Bot source code', 'https://github.com/domdomxy/Flipsy'], ['Website source code', 'https://github.com/domdomxy/Flipsy-website'], ['Report a website problem', '/report-issue']]],
  ['Legal', [['Terms of use', '/terms'], ['Privacy', '/privacy'], ['Copyright', '/copyright']]],
];

export default async function RootLayout({ children }) {
  const signedIn = (await cookies()).has('token');
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
        <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ExternalLinks />
        <TimeZone signedIn={signedIn} />
        <div className="bar">
          <nav>
            <a href="/" className="brand"><img src="/logo.png" alt="" className="avatar" /> Flipsy Bot</a>
            <div className="links">
              <a href="/#features">Features</a>
              <a href="/commands">Commands list</a>
              <a href="/docs">Docs</a>
              <a href="/about">About</a>
              <a href="/status">Status</a>
            </div>
            <ThemeToggle />
            {signedIn
              ? <a className="button" href="/dashboard">Open dashboard</a>
              : <>
                  <a href="/api/login">Sign in</a>
                  <a className="button" href={invite()}>Add to Discord</a>
                </>}
          </nav>
        </div>
        {children}
        <footer>
          <div className="about">
            <a href="/" className="brand"><img src="/logo.png" alt="" className="avatar" /> Flipsy Bot</a>
            <p className="slogan">One bot. Every corner of your server.</p>
            <p>Moderation, levels, music, games and support tickets, set up from the web.</p>
          </div>
          {FOOTER.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <b>{title}</b>
              {links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}
            </nav>
          ))}
          <p className="legalline">© {new Date().getFullYear()} Flipsy Bot. Open source under the MIT licence.</p>
        </footer>
      </body>
    </html>
  );
}
