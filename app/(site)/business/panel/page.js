import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { businessData } from '@/controllers/pages';
import BusinessPanel from '@/views/pages/BusinessPanel';

export const metadata = { title: 'Business panel' };

export default async function BusinessPanelPage({ searchParams }) {
  const sp = await searchParams;
  const tab = typeof sp.tab === 'string' ? sp.tab : 'icmal';
  await loadDb();
  const u = await currentUserRecord();
  if (!u) redirect(`/giris?next=${encodeURIComponent('/business/panel')}`);
  if (u.role !== 'business' && u.role !== 'admin') redirect('/business');
  return <BusinessPanel data={businessData(u)} tab={tab} ownerName={u.name} />;
}
