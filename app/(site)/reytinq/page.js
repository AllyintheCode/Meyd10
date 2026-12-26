import { leaderboard } from '@/controllers/pages';
import { ALL_CATS } from '@/lib/constants';
import PageHero from '@/views/site/PageHero';
import Rating from '@/views/pages/Rating';

export const metadata = { title: 'Reytinq — meydanın liderləri' };

export default function RatingPage({ searchParams }) {
  const cat = ALL_CATS.some((c) => c.id === searchParams.cat) ? searchParams.cat : 'all';
  const leaders = leaderboard(cat, 100);
  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Reytinq"
        title="Meydanın"
        accent="liderləri."
        text="Hər qələbə +25 xal, hər məğlubiyyət −10. Turnir çempionları +100 xal qazanır. Zirvəyə qalx."
        img="/media/img/w-lights.webp"
        crumbs={[[null, 'Reytinq']]}
      />
      <Rating leaders={leaders} cat={cat} />
    </>
  );
}
