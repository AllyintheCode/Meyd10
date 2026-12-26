import { redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import { businessData } from '@/controllers/pages';
import BusinessPanel from '@/views/pages/BusinessPanel';

export const metadata = { title: 'Business panel' };

export default function BusinessPanelPage({ searchParams }) {
  const u = currentUserRecord();
  const tab = typeof searchParams.tab === 'string' ? searchParams.tab : 'icmal';
  if (!u) redirect(`/giris?next=${encodeURIComponent('/business/panel')}`);
  if (u.role !== 'business' && u.role !== 'admin') redirect('/business');
  return <BusinessPanel data={businessData(u)} tab={tab} ownerName={u.name} />;
}
