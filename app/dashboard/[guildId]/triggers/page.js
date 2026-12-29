import { Form, Waiting } from '../../../../components/Editor';
import { adminGuild } from '../../../../lib/discord';
import { redis } from '../../../../lib/redis';

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  if (!(await adminGuild(g))) return null;
  const [raw, notice] = await Promise.all([redis('GET', `state:${g}`), redis('GET', `notice:${g}`)]);
  const state = JSON.parse(raw ?? 'null');

  return (
    <>
      <h2>Triggers</h2>
      <Waiting sent={sent} notice={notice} />
      {!state ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : <>
        {[{ phrase: '', action: 'respond', kind: 'text', value: '' }, ...state.triggers].map((t) => (
          <details key={t.phrase + t.action + t.value} className="card">
            <summary>{t.phrase ? `${t.phrase} (${t.action})` : '+ New trigger'}</summary>
            <Form guild={g} type="trigger_save" label="Save trigger" remove={t.phrase && 'trigger_delete'}>
              <input name="phrase" placeholder="Phrase" defaultValue={t.phrase} readOnly={!!t.phrase} required minLength={2} maxLength={100} />
              {t.phrase ? <input type="hidden" name="action" value={t.action} /> : (
                <select name="action"><option value="respond">Reply</option><option value="react">React</option></select>
              )}
              <select name="kind" defaultValue={t.kind}><option value="text">Reply with text</option><option value="tag">Reply with a tag</option><option value="emoji">Emoji (for React)</option></select>
              <textarea name="value" placeholder="Reply text, tag name or emoji" defaultValue={t.value} required maxLength={2000} />
            </Form>
          </details>
        ))}
      </>}
    </>
  );
}
