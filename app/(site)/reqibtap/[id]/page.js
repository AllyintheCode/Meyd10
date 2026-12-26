import { currentUserRecord } from '@/lib/auth';
import { listingDetail } from '@/controllers/pages';
import ListingDetail, { ListingNotFound } from '@/views/pages/ListingDetail';
import { Listings } from '@/models';

export function generateMetadata({ params }) {
  const l = Listings.get(params.id);
  return { title: l ? l.title : 'Elan tapılmadı' };
}

export default function ListingPage({ params }) {
  const data = listingDetail(params.id, currentUserRecord());
  if (!data) return <ListingNotFound />;
  return <ListingDetail {...data} />;
}
