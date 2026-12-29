import { redirect } from 'next/navigation';

export const metadata = { title: 'Tickets' };

export default async function Page({ params }) {
  const { guildId } = await params;
  redirect(`/dashboard/${guildId}/tickets/panels`);
}
