import { redirect } from 'next/navigation';
import InfoTip from '../../../../components/InfoTip';
import WorldEditor from '../../../../components/WorldEditor';
import { Waiting } from '../../../../components/Editor';
import { reviewer } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';

export const metadata = { title: 'Scenes' };

export default async function Page({ searchParams }) {
  const user = await reviewer();
  if (!user) redirect('/dashboard');
  const { sent } = await searchParams;
  const [scenes, notice] = await Promise.all([redis('GET', 'world'), redis('GET', `ownernotice:${user.id}`)]);
  return (
    <>
      <h1>Scenes<InfoTip text="The backgrounds Flipsy draws, and the places members unlock." /></h1>
      <Waiting sent={sent} notice={notice} />
      <WorldEditor scenes={JSON.parse(scenes ?? '[]')} />
    </>
  );
}
