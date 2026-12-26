import { redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import { Users } from '@/models';
import { RegisterForm } from '@/views/pages/Auth';

export const metadata = { title: 'Qeydiyyat' };

const homeFor = (u) => (u.role === 'admin' ? '/admin' : u.role === 'business' ? '/business/panel' : '/kabinet');
const s = (v) => (typeof v === 'string' ? v : '');

export default function RegisterPage({ searchParams }) {
  const u = currentUserRecord();
  if (u) redirect(homeFor(u));
  return (
    <RegisterForm
      next={s(searchParams.next)}
      type={s(searchParams.type)}
      refCode={s(searchParams.ref).slice(0, 20)}
      players={Users.where((x) => x.role !== 'admin').length}
    />
  );
}
