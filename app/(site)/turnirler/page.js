import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { Tournaments, presentTournament } from '@/models';
import PageHero from '@/views/site/PageHero';
import TournamentList from '@/views/pages/Tournaments';

export const metadata = { title: 'Turnirlər və liqalar' };

export default async function TournamentsPage() {
  await loadDb();
  const u = await currentUserRecord();
  const order = { active: 0, upcoming: 1, finished: 2 };
  const list = Tournaments.all().map((t) => presentTournament(t, u?.id))
    .sort((a, b) => (order[a.status] - order[b.status]) || a.startDate.localeCompare(b.startDate));
  return (
    <>
      <PageHero
        eyebrow="Turnirlər"
        title="Rəqabətin"
        accent="zirvəsi."
        text="Futbol kubokları, EA FC liqaları, bilyard açıq turnirləri və döyüş gecələri. Qeydiyyatdan keç, püşkatmanı izlə, çempion ol."
        video="/media/v/v-boks.mp4"
        img="/media/img/w-boxing.webp"
        crumbs={[[null, 'Turnirlər']]}
      >
        <div className="phero-stats">
          <div><b className="f-head">{list.filter((t) => t.status !== 'finished').length}</b><span>aktiv turnir</span></div>
          <div><b className="f-head">{list.reduce((s, t) => s + t.count, 0)}</b><span>iştirakçı</span></div>
          <div><b className="f-head">+1000</b><span>coin çempiona</span></div>
        </div>
      </PageHero>
      <TournamentList tournaments={list} />
    </>
  );
}
