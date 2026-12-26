import { loadDb } from '@/lib/db';
import { profileData } from '@/controllers/pages';
import { Users } from '@/models';
import Profile, { ProfileNotFound } from '@/views/pages/Profile';

export async function generateMetadata({ params }) {
  const { id } = await params;
  await loadDb();
  const u = Users.get(id);
  return { title: u && !u.banned ? `${u.name} — oyunçu profili` : 'Profil tapılmadı' };
}

export default async function ProfilePage({ params }) {
  const { id } = await params;
  await loadDb();
  const data = profileData(id);
  if (!data) return <ProfileNotFound />;
  return <Profile data={data} />;
}
