import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { Reports, Contacts, selfUser } from '@/models';
import AdminShell from '@/views/admin/Shell';

export const metadata = { title: { default: 'Admin panel', template: '%s · Admin · MEYD10' }, robots: { index: false } };

export default async function AdminLayout({ children }) {
  await loadDb();
  const u = await currentUserRecord();
  if (!u) redirect('/giris?next=/admin');
  if (u.role !== 'admin') redirect('/');
  const counts = {
    reports: Reports.where((r) => r.status === 'open').length,
    contacts: Contacts.where((c) => !c.handled).length,
  };
  return <AdminShell me={selfUser(u)} counts={counts}>{children}</AdminShell>;
}
