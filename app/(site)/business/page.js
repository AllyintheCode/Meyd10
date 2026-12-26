import { loadDb } from '@/lib/db';
import { Users, Bookings } from '@/models';
import BusinessLanding from '@/views/pages/BusinessLanding';

export const metadata = { title: 'MEYD10 Business — obyektini oyunçularla doldur' };

export default async function BusinessPage() {
  await loadDb();
  const stats = {
    players: Users.where((u) => u.role !== 'admin').length,
    bookings: Bookings.where((b) => b.status !== 'cancelled').length,
  };
  return <BusinessLanding stats={stats} />;
}
