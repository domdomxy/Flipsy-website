'use server';
import { redirect } from 'next/navigation';
import { adminGuild, discord } from './discord';
import { redis } from './redis';

export async function send(formData) {
  const { guild, type, ...data } = Object.fromEntries([...formData].filter(([k]) => !k.startsWith('$')));
  if (!(await adminGuild(guild))) redirect('/dashboard');
  await redis('DEL', `notice:${guild}`); // so an older reply isn't flashed for this change
  const by = (await discord('/users/@me'))?.id; // set here so the form can't fake it
  await redis('RPUSH', 'actions', JSON.stringify({ guild, type, data: { ...data, by } }));
  const page = type.startsWith('tag_') ? 'tags' : type.startsWith('trigger_') ? 'triggers' : type.startsWith('topic_') ? 'tickets/categories' : 'tickets/panels';
  redirect(`/dashboard/${guild}/${page}?sent=${Date.now()}`);
}

export async function toggleCategory(guild, category, enabled) {
  if (!(await adminGuild(guild))) redirect('/dashboard');
  await redis('RPUSH', 'actions', JSON.stringify({ guild, type: 'category_toggle', data: { category, enabled: enabled ? '1' : '0' } }));
}
