import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { Users } from '@/models';
import { RegisterForm } from '@/views/pages/Auth';

export const metadata = { title: 'Qeydiyyat' };

const homeFor = (u) => (u.role === 'admin' ? '/admin' : u.role === 'business' ? '/business/panel' : '/kabinet');
const s = (v) => (typeof v === 'string' ? v : '');

export default async function RegisterPage({ searchParams }) {
  const sp = await searchParams;
  await loadDb();
  const u = await currentUserRecord();
  if (u) redirect(homeFor(u));
  return (
    <RegisterForm
      next={s(sp.next)}
      type={s(sp.type)}
      refCode={s(sp.ref).slice(0, 20)}
      players={Users.where((x) => x.role !== 'admin').length}
    />
  );
}
