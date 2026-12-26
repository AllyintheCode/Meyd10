import { redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import { Users } from '@/models';
import { LoginForm } from '@/views/pages/Auth';

export const metadata = { title: 'Daxil ol' };

const homeFor = (u) => (u.role === 'admin' ? '/admin' : u.role === 'business' ? '/business/panel' : '/kabinet');

export default function LoginPage({ searchParams }) {
  const u = currentUserRecord();
  if (u) redirect(homeFor(u));
  const next = typeof searchParams.next === 'string' ? searchParams.next : '';
  return <LoginForm next={next} players={Users.where((x) => x.role !== 'admin').length} />;
}
