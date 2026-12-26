'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Instagram, Youtube, Send, Facebook, ArrowUp } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../providers';
import { Logo } from './Header';

const COLS = [
  ['Platforma', [['/reqibtap', 'RəqibTap'], ['/arenalar', 'Arenalar'], ['/turnirler', 'Turnirlər'], ['/aktiv-heyat', 'Aktiv Həyat'], ['/reytinq', 'Reytinq']]],
  ['Hesab', [['/qeydiyyat', 'Qeydiyyat'], ['/kabinet', 'Şəxsi kabinet'], ['/premium', 'Premium'], ['/kabinet?tab=coin', 'MEYD10 Coin'], ['/mesajlar', 'Mesajlar']]],
  ['Biznes', [['/business', 'MEYD10 Business'], ['/business/panel', 'Biznes panel'], ['/elaqe', 'Reklam'], ['/elaqe', 'Tərəfdaşlıq']]],
];

export default function Footer() {
  const { toast } = useApp();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const sub = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/contact', { method: 'POST', body: { name: 'Abunəçi', email, subject: 'Xəbər bülleteni', message: `Bülletenə abunə: ${email}` } });
      toast('Abunə oldun! Yeni turnirlərdən ilk sən xəbər tutacaqsan 🔥');
      setEmail('');
    } catch (err) { toast(err.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-top">
          <div className="ftr-brand">
            <Logo />
            <p className="muted" style={{ marginTop: 18, maxWidth: 340 }}>Rəqabət. Aktivlik. Həyat. Rəqibini tap, rəqabətə qoşul, öz meydanını yarat.</p>
            <form className="ftr-sub" onSubmit={sub}>
              <input className="input" type="email" required placeholder="E-mail ünvanın" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="E-mail" />
              <button className="btn btn-primary btn-sm" disabled={busy} aria-label="Abunə ol"><Send /></button>
            </form>
            <span className="tiny dim">Həftəlik turnir və oyun xəbərləri. Spam yoxdur.</span>
          </div>
          {COLS.map(([h, links]) => (
            <div key={h} className="ftr-col">
              <h5>{h}</h5>
              {links.map(([href, label]) => <Link key={label} href={href}>{label}</Link>)}
            </div>
          ))}
          <div className="ftr-col">
            <h5>Əlaqə</h5>
            <a href="mailto:info@meyd10.az">info@meyd10.az</a>
            <a href="tel:+994501010010">+994 50 101 00 10</a>
            <Link href="/elaqe">Dəstək mərkəzi</Link>
            <div className="row" style={{ marginTop: 10 }}>
              {[Instagram, Youtube, Facebook].map((I, i) => <a key={i} href="#" className="icon-btn" aria-label="Sosial şəbəkə"><I /></a>)}
            </div>
          </div>
        </div>
        <div className="ftr-word" aria-hidden>
          <span>MEYD</span><b>10</b>
        </div>
        <div className="ftr-bot">
          <span>© {new Date().getFullYear()} MEYD10. Bütün hüquqlar qorunur.</span>
          <span className="row" style={{ gap: 20 }}>
            <Link href="/elaqe">Məxfilik</Link><Link href="/elaqe">İstifadə şərtləri</Link>
            <button className="link-arrow" onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' }))}>Yuxarı <ArrowUp /></button>
          </span>
        </div>
      </div>
    </footer>
  );
}
