'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { me } from './discord';
import { MOVES } from './issueStatus';
import { botOwner } from './owner';
import { redis } from './redis';

export async function sendIssue(formData) {
  const user = await me();
  if (!user) redirect('/api/login');
  const text = String(formData.get('text') ?? '').trim().slice(0, 1000);
  const page = String(formData.get('page') ?? '').trim().slice(0, 200);
  if (text.length < 10) redirect(`/report-issue?short=1&t=${Date.now()}`);
  // one a minute per person
  if (!(await redis('SET', `issuewait:${user.id}`, '1', 'EX', 60, 'NX'))) redirect(`/report-issue?wait=1&t=${Date.now()}`);
  const id = crypto.randomUUID();
  // the form already shrinks these; check again because a post can be forged
  const shots = [0, 1, 2, 3, 4].map((i) => String(formData.get(`shot${i}`) ?? ''))
    .filter((s) => s.length <= 250_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s));
  if (shots.length) await redis('SET', `issueimg:${id}`, JSON.stringify(shots), 'EX', 60 * 60 * 24 * 90);
  const device = ((await headers()).get('user-agent') ?? '').slice(0, 300);
  await redis('LPUSH', 'siteissues', JSON.stringify({ id, device, text, page, by: user.id, name: user.username, at: Date.now() }));
  await redis('LTRIM', 'siteissues', 0, 199);
  redirect(`/report-issue?sent=1&t=${Date.now()}`);
}

// finds the stored entry so it can be replaced or removed
async function entry(id) {
  const all = (await redis('LRANGE', 'siteissues', 0, -1)) ?? [];
  const index = all.findIndex((raw) => JSON.parse(raw).id === id);
  return { index, raw: all[index] };
}

export async function issueDo(choice, formData) { // choice is bound per button: a button's name and value are not sent
  if (!(await botOwner())) redirect('/dashboard');
  const id = String(formData.get('issue'));

  const { index, raw } = await entry(id);
  if (!raw) redirect('/dashboard/owner/issues');
  if (choice === 'delete') {
    await redis('LREM', 'siteissues', 1, raw);
    await redis('DEL', `issueimg:${id}`);
    redirect(`/dashboard/owner/issues?done=${Date.now()}`);
  }
  const page = `/dashboard/owner/issues/${encodeURIComponent(id)}`;
  const issue = JSON.parse(raw);
  if (!MOVES[issue.status ?? 'open'].includes(choice)) redirect(page); // nothing to save, so don't say it was
  const note = String(formData.get('note') ?? '').trim().slice(0, 500);
  if (note.length < 3) redirect(`${page}?short=${Date.now()}`);
  await redis('LSET', 'siteissues', index, JSON.stringify({ ...issue, status: choice, note }));
  redirect(`${page}?done=${Date.now()}`);
}
