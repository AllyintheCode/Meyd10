import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { Users, demoActive } from '@/models';
import { LoginForm } from '@/views/pages/Auth';

export const metadata = { title: 'Daxil ol' };

const homeFor = (u) => (u.role === 'admin' ? '/admin' : u.role === 'business' ? '/business/panel' : '/kabinet');

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  await loadDb();
  const u = await currentUserRecord();
  if (u) redirect(homeFor(u));
  const next = typeof sp.next === 'string' ? sp.next : '';
  // Demo hesab düymələri yalnız demo rejimində (DEMO_MODE=0 deyil və baza hələ demo məlumatdadır).
  return <LoginForm next={next} players={Users.where((x) => x.role !== 'admin').length} demo={demoActive()} />;
}
