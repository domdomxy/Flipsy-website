import { invite } from '../lib/invite';
import { cookies } from 'next/headers';
import './globals.css';
import ThemeToggle from '../components/ThemeToggle';

export const metadata = { title: { default: 'Flipsy', template: '%s · Flipsy' }, description: 'One Discord bot for moderation, levels, music, games and tickets.' };

const initTheme = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }) {
  const signedIn = (await cookies()).has('token');
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
        <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="bar">
          <nav>
            <a href="/" className="brand"><img src="/logo.png" alt="" className="avatar" /> Flipsy Bot</a>
            <div className="links">
              <a href="/#features">Features</a>
              <a href="/commands">Commands list</a>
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
          <strong>© {new Date().getFullYear()} Flipsy Bot</strong>
          <a href="/about">About</a>
          <a href="/commands">Commands list</a>
          <a href="/status">Status</a>
          <a href="/dashboard">Dashboard</a>
          <a href="https://github.com/domdomxy/Flipsy">GitHub</a>
          <a href="/terms">Terms of use</a>
          <a href="/privacy">Privacy</a>
          <a href="/copyright">Copyright</a>
          <a href="/report-issue">Report a website problem</a>
        </footer>
      </body>
    </html>
  );
}
