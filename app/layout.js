import './globals.css';
import ThemeToggle from '../components/ThemeToggle';

export const metadata = { title: 'Flipsy', description: 'A Discord bot you set up with switches.' };

const initTheme = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;600;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <nav>
          <a href="/" className="brand">Flipsy</a>
          <a href="/commands">Commands</a>
          <a href="/dashboard">Dashboard</a>
          <ThemeToggle />
        </nav>
        {children}
      </body>
    </html>
  );
}
