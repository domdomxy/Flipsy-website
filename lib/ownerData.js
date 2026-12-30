import { notFound } from 'next/navigation';
import { botOwner } from './owner';
import { redis } from './redis';

export async function ownerData(...keys) {
  const user = await botOwner();
  if (!user) notFound();
  const [notice, ...raw] = await Promise.all([redis('GET', `ownernotice:${user.id}`), ...keys.map((k) => redis('GET', `owner:${k}`))]);
  return { notice, data: raw.map((r) => JSON.parse(r ?? '[]')) };
}

export const day = (t) => (t ? new Date(t * 1000).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }) : 'unknown');
export const openReports = (reports, id) => reports.filter((r) => r.target === id && (r.status === 'open' || r.status === 'review')).length;
