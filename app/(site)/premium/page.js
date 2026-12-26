import PageHero from '@/views/site/PageHero';
import Premium from '@/views/pages/Premium';

export const metadata = { title: 'Premium üzvlük' };

export default function PremiumPage() {
  return (
    <>
      <PageHero
        size="sm"
        align="center"
        eyebrow="MEYD10 Premium"
        title="Oyununu"
        accent="növbəti səviyyəyə qaldır."
        text="Limitsiz elan, axtarışda prioritet, x2 coin bonusları və rezervasiyalarda endirim. Coin və ya kartla — 30 saniyədə aktivləşdir."
        img="/media/img/w-lights.webp"
        crumbs={[[null, 'Premium']]}
      />
      <Premium />
    </>
  );
}
