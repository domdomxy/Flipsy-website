import { redirect } from 'next/navigation';
import InfoTip from '../../../../components/InfoTip';
import WorldEditor from '../../../../components/WorldEditor';
import { Waiting } from '../../../../components/Editor';
import { shopStaff } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';

export const metadata = { title: 'Scenes' };

export default async function Page({ searchParams }) {
  const user = await shopStaff();
  if (!user) redirect('/dashboard');
  const { sent } = await searchParams;
  const [scenes, animals, notice] = await Promise.all([redis('GET', 'world'), redis('GET', 'animals'), redis('GET', `ownernotice:${user.id}`)]);
  return (
    <>
      <h1>Scenes<InfoTip text="The backgrounds Flipsy draws, and the places members unlock." /></h1>
      <Waiting sent={sent} notice={notice} />
      <WorldEditor animals={JSON.parse(animals ?? '[]')} scenes={JSON.parse(scenes ?? '[]')} />
    </>
  );
}
