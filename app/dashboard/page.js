import Modules from '../../components/Modules';

export default function Dashboard() {
  return (
    <main className="dash">
      <aside>
        <strong>Your server</strong>
        <a href="/dashboard" aria-current="page">Modules</a>
        <a href="/commands">Commands</a>
      </aside>
      <section>
        <h2>Modules</h2>
        <p>This is a preview. Changes are not saved yet.</p>
        <Modules />
      </section>
    </main>
  );
}
