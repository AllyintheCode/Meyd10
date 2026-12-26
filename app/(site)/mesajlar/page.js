import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import Messages from '@/views/pages/Messages';

export const metadata = { title: 'Mesajlar' };

export default async function MessagesPage({ searchParams }) {
  const sp = await searchParams;
  const to = typeof sp.to === 'string' && /^\d+$/.test(sp.to) ? sp.to : '';
  await loadDb();
  const u = await currentUserRecord();
  if (!u) redirect(`/giris?next=${encodeURIComponent(to ? `/mesajlar?to=${to}` : '/mesajlar')}`);
  return <Messages key={to} to={Number(to) === u.id ? '' : to} meId={u.id} />;
}
