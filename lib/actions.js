'use server';
import { redirect } from 'next/navigation';
import { adminGuild } from './discord';
import { redis } from './redis';

export async function send(formData) {
  const { guild, type, ...data } = Object.fromEntries([...formData].filter(([k]) => !k.startsWith('$')));
  if (!(await adminGuild(guild))) redirect('/dashboard');
  await redis('RPUSH', 'actions', JSON.stringify({ guild, type, data }));
  const page = type.startsWith('tag_') ? 'tags' : type.startsWith('trigger_') ? 'triggers' : 'tickets';
  redirect(`/dashboard/${guild}/${page}?sent=${Date.now()}`);
}
