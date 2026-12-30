import StatusBoard from '../../components/StatusBoard';
import './status.css';

export const metadata = { title: 'Status', description: 'Whether Flipsy is online, how long for and how fast it answers.' };

export default function Status() {
  return (
    <main className="status">
      <h1>Flipsy status</h1>
      <StatusBoard />
      <p className="hint">The bot reports every 30 seconds and this page checks again on its own. If something on this website is broken, <a href="/report-issue">tell us</a>.</p>
    </main>
  );
}
