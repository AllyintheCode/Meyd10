import Link from 'next/link';
import { Plus } from 'lucide-react';
import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { queryListings } from '@/controllers/listings';
import PageHero from '@/views/site/PageHero';
import ReqibtapExplorer from '@/views/pages/Reqibtap';

export const metadata = { title: 'RəqibTap — rəqib və komanda yoldaşı tap' };

export default async function ReqibtapPage({ searchParams }) {
  const sp = { ...(await searchParams) };
  await loadDb();
  const u = await currentUserRecord();
  const listings = queryListings({}, u?.id);
  return (
    <>
      <PageHero
        eyebrow="RəqibTap"
        title="Rəqibini tap."
        accent="Meydana çıx."
        text="Futboldan nərdə, EA FC-dən boksa qədər — səviyyənə, ərazinə və vaxtına uyğun oyun tap və ya öz elanını yarat."
        video="/media/v/v-stadium.mp4"
        img="/media/img/w-stadium.webp"
        crumbs={[[null, 'RəqibTap']]}
      >
        <div className="row-wrap">
          <Link href="/reqibtap/yeni" className="btn btn-primary btn-lg"><Plus />Elan yarat</Link>
          <span className="pill-note"><span className="live-dot" />{listings.length} aktiv elan · {new Set(listings.map((l) => l.cat)).size} kateqoriya</span>
        </div>
      </PageHero>
      <ReqibtapExplorer key={JSON.stringify(sp)} listings={listings} initial={sp} />
    </>
  );
}
