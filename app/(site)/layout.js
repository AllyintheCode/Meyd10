import Header from '@/views/site/Header';
import Footer from '@/views/site/Footer';
import { SmoothScroll, Cursor, ScrollProgress, Preloader } from '@/views/site/Chrome';

export default function SiteLayout({ children }) {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <Cursor />
      <ScrollProgress />
      <Header />
      <main className="site-main">{children}</main>
      <Footer />
    </>
  );
}
