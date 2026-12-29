import Looks from '../../../../../../components/Looks';

export const metadata = { title: 'Rank backgrounds' };

export default async function Page({ params, searchParams }) {
  const { guildId } = await params;
  const { sent } = await searchParams;
  return <Looks guildId={guildId} sent={sent} title="Rank card" kinds={[['backgrounds', 'Backgrounds'], ['frames', 'Frames']]} />;
}
