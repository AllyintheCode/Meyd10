import { redirect } from 'next/navigation';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { Listings, isPremium } from '@/models';
import ListingCreate from '@/views/pages/ListingCreate';

export const metadata = { title: 'Yeni elan' };

export default async function NewListingPage({ searchParams }) {
  const sp = await searchParams;
  const cat = typeof sp.cat === 'string' ? sp.cat : undefined;
  await loadDb();
  const u = await currentUserRecord();
  if (!u) redirect('/giris?next=' + encodeURIComponent('/reqibtap/yeni' + (cat ? `?cat=${cat}` : '')));
  const openCount = Listings.where((l) => l.userId === u.id && l.status === 'open').length;
  return <ListingCreate initialCat={cat} openCount={openCount} premium={isPremium(u)} />;
}
