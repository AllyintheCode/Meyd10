import { loadDb } from '@/lib/db';
import { currentUserRecord } from '@/lib/auth';
import { tournamentDetail } from '@/controllers/pages';
import { Tournaments } from '@/models';
import TournamentDetail, { TournamentNotFound } from '@/views/pages/TournamentDetail';

export async function generateMetadata({ params }) {
  const { id } = await params;
  await loadDb();
  const t = Tournaments.get(id);
  return { title: t ? t.name : 'Turnir tapılmadı' };
}

export default async function TournamentPage({ params }) {
  const { id } = await params;
  await loadDb();
  const u = await currentUserRecord();
  const data = tournamentDetail(id, u?.id);
  if (!data) return <TournamentNotFound />;
  return <TournamentDetail {...data} />;
}
