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
      <h2>Tags</h2>
      <Waiting sent={sent} notice={notice} />
      {!state ? <p>Waiting for Flipsy. Make sure the bot is running, then refresh.</p> : <>
        {[{ name: '', title: '', content: '' }, ...state.tags].map((t) => (
          <details key={t.name + t.title + t.content} className="card">
            <summary>{t.name || '+ New tag'}</summary>
            <Form guild={g} type="tag_save" label="Save tag" remove={t.name && 'tag_delete'}>
              <input name="name" placeholder="Name" defaultValue={t.name} readOnly={!!t.name} required maxLength={32} />
              <input name="title" placeholder="Embed title (optional)" defaultValue={t.title ?? ''} maxLength={256} />
              <textarea name="content" placeholder="Text" defaultValue={t.content} required maxLength={2000} />
            </Form>
          </details>
        ))}
      </>}
    </>
  );
}
