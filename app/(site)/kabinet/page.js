import { redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import { cabinetData } from '@/controllers/pages';
import Cabinet from '@/views/pages/Cabinet';

export const metadata = { title: 'Şəxsi kabinet' };

export default function CabinetPage({ searchParams }) {
  const u = currentUserRecord();
  const tab = typeof searchParams.tab === 'string' ? searchParams.tab : 'icmal';
  if (!u) redirect(`/giris?next=${encodeURIComponent(tab === 'icmal' ? '/kabinet' : `/kabinet?tab=${tab}`)}`);
  return <Cabinet data={cabinetData(u)} tab={tab} />;
}
