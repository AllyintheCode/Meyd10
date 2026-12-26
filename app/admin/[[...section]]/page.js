import { notFound, redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import {
  adminData, adminUsers, adminListings, adminArenas, adminBookings, adminTournaments, adminReports, adminContacts, businessOwners, homeAdminData,
} from '@/controllers/pages';
import {
  Dashboard, UsersAdmin, ListingsAdmin, ArenasAdmin, BookingsAdmin, TournamentsAdmin, ReportsAdmin, ContactsAdmin,
} from '@/views/admin/Sections';
import HomeAdmin from '@/views/admin/HomeAdmin';

const TITLES = {
  '': 'İcmal', 'ana-sehife': 'Ana səhifə', istifadeciler: 'İstifadəçilər', elanlar: 'Elanlar', arenalar: 'Arenalar', rezervasiyalar: 'Rezervasiyalar',
  turnirler: 'Turnirlər', sikayetler: 'Şikayətlər', mesajlar: 'Əlaqə mesajları',
};

export function generateMetadata({ params }) {
  return { title: TITLES[params.section?.[0] || ''] || 'Admin' };
}

export default function AdminPage({ params }) {
  const u = currentUserRecord();
  if (!u || u.role !== 'admin') redirect('/giris?next=/admin');
  const parts = params.section || [];
  if (parts.length > 1) notFound();
  switch (parts[0] || '') {
    case '': return <Dashboard data={adminData()} />;
    case 'ana-sehife': return <HomeAdmin {...homeAdminData()} />;
    case 'istifadeciler': return <UsersAdmin users={adminUsers()} meId={u.id} />;
    case 'elanlar': return <ListingsAdmin listings={adminListings()} />;
    case 'arenalar': return <ArenasAdmin arenas={adminArenas()} owners={businessOwners()} />;
    case 'rezervasiyalar': return <BookingsAdmin bookings={adminBookings()} />;
    case 'turnirler': return <TournamentsAdmin tournaments={adminTournaments()} />;
    case 'sikayetler': return <ReportsAdmin reports={adminReports()} />;
    case 'mesajlar': return <ContactsAdmin contacts={adminContacts()} />;
    default: notFound();
  }
}
