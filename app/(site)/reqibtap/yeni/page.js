import { redirect } from 'next/navigation';
import { currentUserRecord } from '@/lib/auth';
import { Listings, isPremium } from '@/models';
import ListingCreate from '@/views/pages/ListingCreate';

export const metadata = { title: 'Yeni elan' };

export default function NewListingPage({ searchParams }) {
  const u = currentUserRecord();
  if (!u) redirect('/giris?next=' + encodeURIComponent('/reqibtap/yeni' + (searchParams.cat ? `?cat=${searchParams.cat}` : '')));
  const openCount = Listings.where((l) => l.userId === u.id && l.status === 'open').length;
  return <ListingCreate initialCat={searchParams.cat} openCount={openCount} premium={isPremium(u)} />;
}
