'use server';
import { redirect } from 'next/navigation';
import { discord } from './discord';
import { redis } from './redis';
import { servers } from './servers';

export async function remind(formData) {
  const { guild, type, ...data } = Object.fromEntries([...formData].filter(([k]) => !k.startsWith('$')));
  const user = await discord('/users/@me');
  if (!user || !(await servers())?.some((s) => s.id === guild && s.hasBot)) redirect('/dashboard');
  if (!['reminder_add', 'reminder_remove', 'reminder_pref'].includes(type)) redirect('/dashboard');
  await redis('DEL', `notice:${guild}:${user.id}`);
  // "by" comes last so the form can never act for someone else
  await redis('RPUSH', 'actions', JSON.stringify({ guild, type, data: { ...data, by: user.id } }));
  redirect(`/dashboard/member/${guild}/reminders?sent=${Date.now()}`);
}
