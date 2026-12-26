'use client';
// MEYD10 Business açılış səhifəsi: dəyər təklifi, imkanlar, addımlar, qiymət, FAQ.
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Building2, CalendarCheck, Star, BarChart3, Megaphone, Trophy, ArrowRight, Video, Users, Wallet, Check, LayoutDashboard,
} from 'lucide-react';
import { Reveal, Stagger, Item, CountUp, Tilt, Parallax, SplitWords, Magnetic } from '../motion';
import { BusinessBlock } from '../home/Sections';
import { useApp } from '../providers';
import { Faq } from './Contact';
import { ARENA_PROMO_COST } from '@/lib/constants';

const EASE = [0.22, 1, 0.36, 1];

export default function BusinessLanding({ stats }) {
  const { user } = useApp();
  const isBiz = user && (user.role === 'business' || user.role === 'admin');
  const feats = [
    [Building2, 'Obyekt profili', 'Foto qalereya, video tur, xidmətlər, iş saatları və xəritədə yer.'],
    [CalendarCheck, 'Onlayn rezervasiya', 'Saatlıq slotlar avtomatik idarə olunur, ikiqat rezerv olmur.'],
    [BarChart3, 'Analitika', 'Gəlir, doluluq faizi, rezervasiya dinamikası — real vaxtda.'],
    [Star, 'Rəylər və reytinq', 'Müştəri rəylərini izlə, reytinqini yüksəlt.'],
    [Megaphone, 'Önə çıxarma', 'Obyektini ana səhifədə və axtarışda ilk sırada göstər.'],
    [Trophy, 'Turnir və tədbirlər', 'Öz turnirini təşkil et, yeni auditoriya qazan.'],
  ];
  const steps = [
    ['Biznes hesabı yarat', 'Qeydiyyatda "Biznes" növünü seç — 1 dəqiqə.'],
    ['Obyektini əlavə et', 'Şəkil, video, qiymət və iş saatlarını yüklə.'],
    ['Rezervasiyaları qəbul et', 'Bildiriş al, bir kliklə təsdiqlə, gəlirini izlə.'],
  ];

  return (
    <>
      <section className="bz-hero">
        <video className="bz-bg" src="/media/v/v-gym.mp4" poster="/media/img/ar-gym-1.webp" autoPlay muted loop playsInline />
        <div className="bz-shade" />
        <div className="wrap bz-in">
          <motion.span className="eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE }}>MEYD10 Business</motion.span>
          <h1 className="phero-t" style={{ maxWidth: '16ch' }}><SplitWords text="Obyektini" /> <SplitWords text="oyunçularla" delay={0.1} /> <SplitWords text="doldur." className="neon glow-text" delay={0.2} /></h1>
          <motion.p className="lead phero-p" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.4 }}>
            Meydança, klub, zal və ya kafe — MEYD10 sənə hər gün oynamağa yer axtaran minlərlə aktiv oyunçunu gətirir. Komissiya yoxdur.
          </motion.p>
          <motion.div className="row-wrap" style={{ marginTop: 30 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.55 }}>
            {isBiz ? (
              <Magnetic><Link href="/business/panel" className="btn btn-primary btn-lg"><LayoutDashboard />Business panelə keç</Link></Magnetic>
            ) : (
              <Magnetic><Link href="/qeydiyyat?type=business" className="btn btn-primary btn-lg">Pulsuz qoşul <ArrowRight /></Link></Magnetic>
            )}
            <Link href="/elaqe" className="btn btn-ghost btn-lg">Bizimlə əlaqə</Link>
          </motion.div>
          <motion.div className="phero-stats" style={{ marginTop: 50 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <div><b className="f-head"><CountUp to={stats.players} /></b><span>aktiv oyunçu</span></div>
            <div><b className="f-head"><CountUp to={stats.bookings} /></b><span>rezervasiya</span></div>
            <div><b className="f-head">0%</b><span>komissiya</span></div>
          </motion.div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Reveal><span className="eyebrow">İmkanlar</span></Reveal>
              <h2><SplitWords text="Hər şey bir" /> <SplitWords text="paneldə." className="neon" delay={0.15} /></h2>
            </div>
            <Reveal delay={0.2}><p className="lead">Obyektini idarə etmək üçün lazım olan bütün alətlər — ayrıca sistem, Excel və ya zəng lazım deyil.</p></Reveal>
          </div>
          <Stagger className="bz-feats">
            {feats.map(([I, t, d]) => (
              <Item key={t} className="bz-f spot">
                <span className="bz-fi"><I /></span>
                <b>{t}</b>
                <p className="small muted">{d}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <BusinessBlock hideCta />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap bz-steps-grid">
          <div>
            <Reveal><span className="eyebrow">Necə işləyir</span></Reveal>
            <h2 style={{ marginTop: 14 }}><SplitWords text="3 addımda" /> <SplitWords text="başla." className="neon" delay={0.1} /></h2>
            <Stagger className="bz-steps">
              {steps.map(([t, d], i) => (
                <Item key={t} className="bz-step">
                  <span className="bz-sn f-head">{i + 1}</span>
                  <div><b>{t}</b><p className="small muted">{d}</p></div>
                </Item>
              ))}
            </Stagger>
          </div>
          <Parallax offset={50}>
            <Tilt className="bz-price card" max={6}>
              <span className="badge b-neon">Tarif</span>
              <div className="pr-price" style={{ margin: '18px 0 6px' }}><b className="f-head">0</b><span>₼ / ay</span></div>
              <p className="muted small">Qoşulmaq, obyekt əlavə etmək və rezervasiya qəbul etmək tamamilə pulsuzdur.</p>
              <ul className="pr-feats">
                {['Limitsiz obyekt və şəkil', 'Video tur yükləmə', 'Rezervasiya idarəetməsi', 'Analitika paneli', 'Rəylər və bildirişlər', `Önə çıxarma — ${ARENA_PROMO_COST} coin`].map((f) => <li key={f}><Check />{f}</li>)}
              </ul>
              <Link href={isBiz ? '/business/panel' : '/qeydiyyat?type=business'} className="btn btn-primary btn-block">{isBiz ? 'Panelə keç' : 'İndi başla'} <ArrowRight /></Link>
            </Tilt>
          </Parallax>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap faq-grid">
          <div>
            <Reveal><span className="eyebrow">FAQ</span></Reveal>
            <Reveal delay={0.1}><h2 style={{ marginTop: 14 }}>Biznes <span className="neon">sualları</span></h2></Reveal>
            <Reveal delay={0.2} className="row" style={{ gap: 14, marginTop: 24 }}><Video style={{ color: 'var(--neon)' }} /><span className="muted small">Video turu olan obyektlər 2.4x daha çox rezervasiya alır.</span></Reveal>
            <Reveal delay={0.25} className="row" style={{ gap: 14, marginTop: 12 }}><Users style={{ color: 'var(--neon)' }} /><span className="muted small">Oyunçular RəqibTap elanlarından birbaşa arenana yönləndirilir.</span></Reveal>
            <Reveal delay={0.3} className="row" style={{ gap: 14, marginTop: 12 }}><Wallet style={{ color: 'var(--neon)' }} /><span className="muted small">Ödəniş birbaşa sənə — MEYD10 komissiya götürmür.</span></Reveal>
          </div>
          <Reveal delay={0.15}>
            <Faq items={[
              ['Rezervasiyalar necə təsdiqlənir?', 'Yeni rezervasiya gələndə bildiriş alırsan. Business paneldə bir kliklə təsdiqləyir və ya ləğv edirsən — müştəriyə avtomatik bildiriş gedir.'],
              ['Neçə obyekt əlavə edə bilərəm?', 'Limit yoxdur. Hər obyekt üçün ayrıca qalereya, video, qiymət və iş saatları təyin edə bilərsən.'],
              ['Video turu necə yükləyim?', 'Obyekt formasında MP4/WebM video (80 MB-a qədər) yüklə. Video obyekt səhifəsində xüsusi pleyerdə göstərilir.'],
              ['Önə çıxarma nə verir?', `${ARENA_PROMO_COST} coin müqabilində obyektin "Tövsiyə olunur" nişanı alır, siyahılarda və ana səhifədə ilk sırada görünür.`],
            ]} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
