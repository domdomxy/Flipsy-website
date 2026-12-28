import { cookies } from 'next/headers';
import './globals.css';
import ThemeToggle from '../components/ThemeToggle';

export const metadata = { title: 'Flipsy', description: 'One Discord bot for moderation, levels, music, games and tickets.' };

const initTheme = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }) {
  const signedIn = (await cookies()).has('token');
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="bar">
          <nav>
            <a href="/" className="brand"><img src="/logo.png" alt="" className="avatar" /> Flipsy</a>
            <a href="/#features">Features</a>
            <a href="/commands">Commands</a>
            <a href="/dashboard">Dashboard</a>
            {signedIn
              ? <a href="/api/logout">Sign out</a>
              : <a href="/api/login">Sign in</a>}
            <ThemeToggle />
          </nav>
        </div>
        {children}
        <footer>
          <strong>Flipsy</strong>
          <a href="/commands">Commands</a>
          <a href="/dashboard">Dashboard</a>
          <a href="https://github.com/domdomxy/Flipsy">GitHub</a>
        </footer>
      </body>
    </html>
  );
}
