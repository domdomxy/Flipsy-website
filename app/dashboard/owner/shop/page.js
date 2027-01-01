import { redirect } from 'next/navigation';
import InfoTip from '../../../../components/InfoTip';
import ShopEditor from '../../../../components/ShopEditor';
import { Waiting } from '../../../../components/Editor';
import { reviewer } from '../../../../lib/owner';
import { redis } from '../../../../lib/redis';

export const metadata = { title: 'Shop items' };

export default async function Page({ searchParams }) {
  const user = await reviewer();
  if (!user) redirect('/dashboard');
  const { sent } = await searchParams;
  const [items, notice] = await Promise.all([redis('GET', 'shop:items'), redis('GET', `ownernotice:${user.id}`)]);
  return (
    <>
      <h1>Shop items<InfoTip text="Items added here are sold in every server Flipsy is in." /></h1>
      <Waiting sent={sent} notice={notice} />
      <ShopEditor items={JSON.parse(items ?? '[]')} />
    </>
  );
}
