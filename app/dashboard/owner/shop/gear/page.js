import { redirect } from 'next/navigation';
import InfoTip from '../../../../../components/InfoTip';
import ShopEditor from '../../../../../components/ShopEditor';
import { Waiting } from '../../../../../components/Editor';
import { shopStaff } from '../../../../../lib/owner';
import { redis } from '../../../../../lib/redis';

export const metadata = { title: 'Economy gear' };

export default async function Page({ searchParams }) {
  const user = await shopStaff();
  if (!user) redirect('/dashboard');
  const { sent } = await searchParams;
  const [items, looks, art, notice] = await Promise.all([redis('GET', 'shop:items'), redis('GET', 'cosmetics'), redis('GET', 'cardart'), redis('GET', `ownernotice:${user.id}`)]);
  return (
    <>
      <h1>Economy gear<InfoTip text="Hunting weapons and cooking and delivery tools. Changes apply in every server." /></h1>
      <Waiting sent={sent} notice={notice} />
      <ShopEditor section="gear" items={JSON.parse(items ?? '[]').filter((i) => 'kind' in i && 'key' in i)} looks={JSON.parse(looks ?? '{}')} art={JSON.parse(art ?? '{}')} />
    </>
  );
}
