import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { cabinetData } from '@/controllers/pages';
import Cabinet from '@/views/pages/Cabinet';

export const metadata = { title: 'Şəxsi kabinet' };

export default async function CabinetPage({ searchParams }) {
  const sp = await searchParams;
  const tab = typeof sp.tab === 'string' ? sp.tab : 'icmal';
  await loadDb();
  const u = await currentUserRecord();
  if (!u) redirect(`/giris?next=${encodeURIComponent(tab === 'icmal' ? '/kabinet' : `/kabinet?tab=${tab}`)}`);
  return <Cabinet data={cabinetData(u)} tab={tab} />;
}
