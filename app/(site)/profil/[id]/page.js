import { profileData } from '@/controllers/pages';
import { Users } from '@/models';
import Profile, { ProfileNotFound } from '@/views/pages/Profile';

export function generateMetadata({ params }) {
  const u = Users.get(params.id);
  return { title: u && !u.banned ? `${u.name} — oyunçu profili` : 'Profil tapılmadı' };
}

export default function ProfilePage({ params }) {
  const data = profileData(params.id);
  if (!data) return <ProfileNotFound />;
  return <Profile data={data} />;
}
