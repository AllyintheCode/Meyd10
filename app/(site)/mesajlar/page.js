import { redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import Messages from '@/views/pages/Messages';

export const metadata = { title: 'Mesajlar' };

export default function MessagesPage({ searchParams }) {
  const u = currentUserRecord();
  const to = typeof searchParams.to === 'string' && /^\d+$/.test(searchParams.to) ? searchParams.to : '';
  if (!u) redirect(`/giris?next=${encodeURIComponent(to ? `/mesajlar?to=${to}` : '/mesajlar')}`);
  return <Messages key={to} to={Number(to) === u.id ? '' : to} meId={u.id} />;
}
