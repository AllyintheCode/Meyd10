import { loadDb } from '@/lib/db';
import { arenaDetail } from '@/controllers/pages';
import { Arenas } from '@/models';
import ArenaDetail, { ArenaNotFound } from '@/views/pages/ArenaDetail';

export async function generateMetadata({ params }) {
  const { id } = await params;
  await loadDb();
  const a = Arenas.get(id);
  return { title: a ? a.name : 'Arena tapılmadı' };
}

export default async function ArenaPage({ params }) {
  const { id } = await params;
  await loadDb();
  const data = arenaDetail(id);
  if (!data || (!data.arena.approved)) return <ArenaNotFound />;
  return <ArenaDetail {...data} />;
}
