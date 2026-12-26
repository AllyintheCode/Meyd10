import { currentUserRecord } from '@/lib/auth';
import { tournamentDetail } from '@/controllers/pages';
import { Tournaments } from '@/models';
import TournamentDetail, { TournamentNotFound } from '@/views/pages/TournamentDetail';

export function generateMetadata({ params }) {
  const t = Tournaments.get(params.id);
  return { title: t ? t.name : 'Turnir tapılmadı' };
}

export default function TournamentPage({ params }) {
  const data = tournamentDetail(params.id, currentUserRecord()?.id);
  if (!data) return <TournamentNotFound />;
  return <TournamentDetail {...data} />;
}
