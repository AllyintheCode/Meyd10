import { HomeController } from '@/controllers/controllers';
import { JoinProvider } from '@/views/JoinProvider';
import Header from '@/views/Header';
import { Hero, Categories, RaqibTap, Steps, Arenas, Tournaments, ActiveLife, Coin, Business, FinalCta, Footer } from '@/views/Sections';

export const dynamic = 'force-dynamic';

// Route → Controller → Model → View
export default function Page() {
  const d = HomeController.index();
  return (
    <JoinProvider>
      <Header />
      <main>
        <Hero ads={d.ads} />
        <Categories categories={d.categories} />
        <RaqibTap ads={d.ads} />
        <Steps steps={d.steps} />
        <Arenas arenas={d.arenas} />
        <Tournaments tournaments={d.tournaments} leaderboard={d.leaderboard} />
        <ActiveLife items={d.activeLife} />
        <Coin history={d.coinHistory} />
        <Business items={d.business} />
        <FinalCta />
      </main>
      <Footer />
    </JoinProvider>
  );
}
