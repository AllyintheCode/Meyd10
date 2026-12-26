import { loadDb } from '@/lib/db';
import { Arenas, presentArena } from '@/models';
import PageHero from '@/views/site/PageHero';
import ArenaExplorer from '@/views/pages/Arenas';

export const metadata = { title: 'Arenalar — meydança və klub rezervasiyası' };

export default async function ArenasPage({ searchParams }) {
  const sp = { ...(await searchParams) };
  await loadDb();
  const arenas = Arenas.where((a) => a.approved).map(presentArena);
  const cats = new Set(arenas.flatMap((a) => a.cats)).size;
  return (
    <>
      <PageHero
        eyebrow="Arenalar"
        title="Meydanını"
        accent="rezerv et."
        text="Futbol meydançaları, tennis kortları, bilyard klubları, PlayStation zalları və döyüş idman salonları — foto, video tur və onlayn rezervasiya ilə."
        video="/media/v/v-futbol.mp4"
        img="/media/img/w-arena.webp"
        crumbs={[[null, 'Arenalar']]}
      >
        <div className="phero-stats">
          <div><b className="f-head">{arenas.length}</b><span>məkan</span></div>
          <div><b className="f-head">{cats}</b><span>fəaliyyət növü</span></div>
          <div><b className="f-head">24/7</b><span>onlayn rezerv</span></div>
        </div>
      </PageHero>
      <ArenaExplorer key={JSON.stringify(sp)} arenas={arenas} initial={sp} />
    </>
  );
}
