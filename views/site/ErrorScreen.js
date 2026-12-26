'use client';
// Brendli xəta ekranı (görünüşü app/not-found.js ilə eynidir).
// app/error.js — səhifə xətaları, app/global-error.js — kök layout-un öz xətaları üçün istifadə edir.
// "Ana səhifə" adi <a>-dır: xətadan sonra səhifəni tam yenidən yükləmək ən etibarlı bərpadır.
import { Logo } from './Header';

export default function ErrorScreen({ digest, onRetry }) {
  return (
    <div className="nf">
      <video className="nf-bg" src="/media/v/v-stadium.mp4" poster="/media/img/w-stadium.webp" autoPlay muted loop playsInline />
      <div className="nf-shade" />
      <div className="nf-top"><Logo /></div>
      <div className="nf-in">
        <span className="eyebrow">Xəta 500</span>
        <h1 className="nf-code" aria-label="500">5<span className="nf-ball">⚽</span>0</h1>
        <h2 className="nf-t">Fasilə! Nəsə səhv getdi.</h2>
        <p className="muted">Serverdə gözlənilməz xəta baş verdi. Bir neçə saniyədən sonra yenidən cəhd et.</p>
        <div className="row-wrap" style={{ gap: 10, justifyContent: 'center', marginTop: 26 }}>
          <button type="button" className="btn btn-primary btn-lg" onClick={onRetry}>Yenidən cəhd et</button>
          <a href="/" className="btn btn-ghost btn-lg">Ana səhifə</a>
        </div>
        {digest && <p className="muted" style={{ marginTop: 18, fontSize: 12 }}>Xəta kodu: {digest}</p>}
      </div>
    </div>
  );
}
