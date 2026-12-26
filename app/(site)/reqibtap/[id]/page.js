import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { listingDetail } from '@/controllers/pages';
import ListingDetail, { ListingNotFound } from '@/views/pages/ListingDetail';
import { Listings } from '@/models';

export async function generateMetadata({ params }) {
  const { id } = await params;
  await loadDb();
  const l = Listings.get(id);
  return { title: l ? l.title : 'Elan tapılmadı' };
}

export default async function ListingPage({ params }) {
  const { id } = await params;
  await loadDb();
  const data = listingDetail(id, await currentUserRecord());
  if (!data) return <ListingNotFound />;
  return <ListingDetail {...data} />;
}
