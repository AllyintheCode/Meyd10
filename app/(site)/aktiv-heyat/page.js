import { currentUserRecord } from '@/lib/auth';
import { queryListings } from '@/controllers/listings';
import { Users, publicUser } from '@/models';
import PageHero from '@/views/site/PageHero';
import ActiveLife from '@/views/pages/ActiveLife';

export const metadata = { title: 'Aktiv Həyat — gym, qaçış, velosiped partnyoru' };

export default function ActiveLifePage({ searchParams }) {
  const u = currentUserRecord();
  const listings = queryListings({ group: 'active' }, u?.id);
  const counts = listings.reduce((m, l) => ({ ...m, [l.cat]: (m[l.cat] || 0) + 1 }), {});
  const coaches = Users.where((x) => x.coach && !x.banned).map(publicUser);
  return (
    <>
      <PageHero
        eyebrow="Rəqabətdən kənar"
        title="Aktiv"
        accent="Həyat."
        text="Gym, pilates, qaçış, velosiped və yürüş — tək məşq etmə. Birlikdə hərəkət edəcəyin partnyoru və ya peşəkar məşqçini tap."
        video="/media/v/v-run.mp4"
        img="/media/img/w-run-night.webp"
        crumbs={[[null, 'Aktiv Həyat']]}
      />
      <ActiveLife key={JSON.stringify(searchParams)} listings={listings} coaches={coaches} initial={searchParams} counts={counts} />
    </>
  );
}
