import { loadDb } from '@/lib/db';
import { demoActive } from '@/models';
import PageHero from '@/views/site/PageHero';
import Premium from '@/views/pages/Premium';

export const metadata = { title: 'Premium üzvlük' };

export default async function PremiumPage() {
  await loadDb();
  // Kartla ödəniş yalnız demo rejimində (simulyasiya). Real rejimdə ödəniş şlüzü qoşulana qədər yalnız coin.
  const card = demoActive();
  return (
    <>
      <PageHero
        size="sm"
        align="center"
        eyebrow="MEYD10 Premium"
        title="Oyununu"
        accent="növbəti səviyyəyə qaldır."
        text={`Limitsiz elan, axtarışda prioritet, x2 coin bonusları və rezervasiyalarda endirim. ${card ? 'Coin və ya kartla' : 'Qazandığın coinlərlə'} — 30 saniyədə aktivləşdir.`}
        img="/media/img/w-lights.webp"
        crumbs={[[null, 'Premium']]}
      />
      <Premium card={card} />
    </>
  );
}
