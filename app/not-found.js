import Link from 'next/link';
import { Logo } from '@/views/site/Header';

export const metadata = { title: 'Səhifə tapılmadı' };

export default function NotFound() {
  return (
    <div className="nf">
      <video className="nf-bg" src="/media/v/v-stadium.mp4" poster="/media/img/w-stadium.webp" autoPlay muted loop playsInline />
      <div className="nf-shade" />
      <div className="nf-top"><Logo /></div>
      <div className="nf-in">
        <span className="eyebrow">Xəta 404</span>
        <h1 className="nf-code" aria-label="404">4<span className="nf-ball">⚽</span>4</h1>
        <h2 className="nf-t">Top meydandan çıxdı.</h2>
        <p className="muted">Axtardığın səhifə mövcud deyil və ya köçürülüb. Oyuna qayıt — rəqiblərin gözləyir.</p>
        <div className="row-wrap" style={{ gap: 10, justifyContent: 'center', marginTop: 26 }}>
          <Link href="/" className="btn btn-primary btn-lg">Ana səhifə</Link>
          <Link href="/reqibtap" className="btn btn-ghost btn-lg">Rəqib tap</Link>
        </div>
      </div>
    </div>
  );
}
