import { loadDb } from '@/lib/db';
import { homeData } from '@/controllers/pages';
import { currentUserRecord } from '@/lib/auth';
import Hero from '@/views/home/Hero';
import { Ticker, Categories, RaqibShowcase, VideoScale, ArenaRail, TournamentsBlock, Leaders, ActiveLife, CoinBlock, BusinessBlock, Testimonials, FinalCta } from '@/views/home/Sections';

// Route → Controller → Model → View
// Bölmələrin görünməsi və kateqoriya plitələri admin paneldən (/admin/ana-sehife) idarə olunur.
// Məlumatsız bölmələr (yeni saytda arena, turnir, reytinq) avtomatik gizlənir, məlumat yarananda özləri görünür.
export default async function HomePage() {
  await loadDb();
  const u = await currentUserRecord();
  const d = homeData(u?.id);
  const on = d.home.sections;
  const cats = d.home.categories.filter((c) => c.visible);
  return (
    <>
      <Hero listings={d.listings} stats={d.stats} showreel={on.showreel} />
      {on.ticker && <Ticker />}
      {on.categories && cats.length > 0 && <Categories counts={d.catCounts} cats={cats} />}
      {on.raqib && <RaqibShowcase listings={d.listings} />}
      {on.showreel && <VideoScale />}
      {on.arenas && d.arenas.length > 0 && <ArenaRail arenas={d.arenas} />}
      {on.tournaments && d.tournaments.length > 0 && <TournamentsBlock tournaments={d.tournaments} />}
      {on.leaders && d.leaders.length >= 3 && <Leaders leaders={d.leaders} />}
      {on.active && <ActiveLife coaches={d.coaches} />}
      {on.coin && <CoinBlock />}
      {on.business && <BusinessBlock />}
      {on.testimonials && <Testimonials />}
      {on.cta && <FinalCta />}
    </>
  );
}
