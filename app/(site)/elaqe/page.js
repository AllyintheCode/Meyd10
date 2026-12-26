import PageHero from '@/views/site/PageHero';
import Contact from '@/views/pages/Contact';

export const metadata = { title: 'Əlaqə' };

export default function ContactPage() {
  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Əlaqə"
        title="Danışaq."
        accent="Meydanda görüşək."
        text="Sual, təklif, əməkdaşlıq və ya texniki dəstək — komandamız hər gün 09:00–23:00 arası onlayndır."
        img="/media/img/w-hero.webp"
        crumbs={[[null, 'Əlaqə']]}
      />
      <Contact />
    </>
  );
}
