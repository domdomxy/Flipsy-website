import { redirect } from 'next/navigation';
import InfoTip from '../../../../components/InfoTip';
import AnimalEditor from '../../../../components/AnimalEditor';
import { Waiting } from '../../../../components/Editor';
import { shopStaff } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';

export const metadata = { title: 'Animals' };

export default async function Page({ searchParams }) {
  const user = await shopStaff();
  if (!user) redirect('/dashboard');
  const { sent } = await searchParams;
  const [animals, scenes, notice] = await Promise.all([redis('GET', 'animals'), redis('GET', 'world'), redis('GET', `ownernotice:${user.id}`)]);
  return (
    <>
      <h1>Animals<InfoTip text="What members can meet on a hunt." /></h1>
      <Waiting sent={sent} notice={notice} />
      <AnimalEditor animals={JSON.parse(animals ?? '[]')} areas={JSON.parse(scenes ?? '[]').filter((s) => s.kind === 'area').map((s) => s.name)} />
    </>
  );
}
