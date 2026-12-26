import { arenaDetail } from '@/controllers/pages';
import { Arenas } from '@/models';
import ArenaDetail, { ArenaNotFound } from '@/views/pages/ArenaDetail';

export function generateMetadata({ params }) {
  const a = Arenas.get(params.id);
  return { title: a ? a.name : 'Arena tapılmadı' };
}

export default function ArenaPage({ params }) {
  const data = arenaDetail(params.id);
  if (!data || (!data.arena.approved)) return <ArenaNotFound />;
  return <ArenaDetail {...data} />;
}
