'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Play, Search, MapPin, CalendarDays, Swords } from 'lucide-react';
import { CATEGORIES, ACTIVE_CATS, AREAS } from '@/lib/constants';
import { niceDate } from '@/lib/util';
import { Magnetic, CountUp, useReady } from '../motion';
import { Avatar } from '../ui';
import Showreel from '../site/Showreel';

const CLIPS = [
  { src: '/media/v/hero-1.mp4', label: 'Futbol', emoji: '⚽' },
  { src: '/media/v/hero-2.mp4', label: 'Basketbol', emoji: '🏀' },
  { src: '/media/v/hero-3.mp4', label: 'Boks', emoji: '🥊' },
  { src: '/media/v/hero-4.mp4', label: 'E-idman', emoji: '🎮' },
  { src: '/media/v/hero-5.mp4', label: 'Streetball', emoji: '🔥' },
];
const DUR = 6500;
const EASE = [0.22, 1, 0.36, 1];

function VideoMontage({ idx }) {
  const refs = useRef([]);
  useEffect(() => {
    const timers = [];
    refs.current.forEach((v, i) => {
      if (!v) return;
      if (i === idx) {
        v.preload = 'auto';
        try { v.currentTime = 0; } catch {}
        v.play().catch(() => {});
      } else {
        if (i === (idx + 1) % CLIPS.length) v.preload = 'auto';
        timers.push(setTimeout(() => v.pause(), 1300));
      }
    });
    return () => timers.forEach(clearTimeout);
  }, [idx]);
  return (
    <div className="hero-videos">
      {CLIPS.map((c, i) => (
        <video key={c.src} ref={(el) => (refs.current[i] = el)} className={i === idx ? 'on' : ''} src={c.src}
          muted playsInline loop preload={i === 0 ? 'auto' : 'none'} poster={i === 0 ? '/media/img/w-hero.webp' : undefined} />
      ))}
    </div>
  );
}

export default function Hero({ listings, stats, showreel = true }) {
  const ready = useReady();
  const router = useRouter();
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const [reel, setReel] = useState(false);
  const [f, setF] = useState({ cat: 'all', area: 'all', when: 'all' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yContent = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  useEffect(() => {
    if (reel) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % CLIPS.length), DUR);
    return () => clearTimeout(t);
  }, [idx, reel]);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v !== 'all' && p.set(k, v));
    router.push(`/reqibtap${p.toString() ? `?${p}` : ''}`);
  };

  const line = (i) => ({
    initial: { y: '60%', opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
    animate: ready ? { y: '0%', opacity: 1, clipPath: 'inset(-40% -10% -40% -10%)' } : {},
    transition: { duration: 1.1, ease: EASE, delay: 0.1 + i * 0.12 },
  });
  const fadeUp = (d) => ({ initial: { opacity: 0, y: 30 }, animate: ready ? { opacity: 1, y: 0 } : {}, transition: { duration: 1, ease: EASE, delay: d } });

  return (
    <section className="hero" ref={ref}>
      <motion.div className="hero-bg" style={{ scale }}>
        <VideoMontage idx={idx} />
      </motion.div>
      <div className="hero-shade" />
      <div className="hero-grid" aria-hidden />
      <div className="hero-glow" aria-hidden />

      <motion.div className="wrap hero-in" style={{ y: yContent, opacity: fade }}>
        <div className="hero-main">
          <motion.div className="hero-tag" {...fadeUp(0.05)}>
            <span className="live-dot" /> {stats.listings > 0
              ? <>Bakıda indi <b className="mono">{stats.listings}</b> aktiv oyun axtarışı</>
              : <>Bakıda ilk oyunu sən başlat</>}
          </motion.div>
          <h1 className="hero-title">
            <span className="ln"><motion.span {...line(0)}>Rəqibini tap.</motion.span></span>
            <span className="ln"><motion.span className="neon glow-text" {...line(1)}>Meydana çıx!</motion.span></span>
          </h1>
          <motion.p className="lead hero-lead" {...fadeUp(0.45)}>
            İdman, oyun və rəqabət həvəskarlarının bir araya gəldiyi platforma. Rəqib, komanda yoldaşı, arena və turnir — hamısı <b className="neon">3 addımda</b>.
          </motion.p>
          <motion.div className="row-wrap hero-cta" {...fadeUp(0.6)}>
            <Magnetic><Link href="/reqibtap" className="btn btn-primary btn-lg"><Swords />Rəqib tap<ArrowRight /></Link></Magnetic>
            {showreel && <Magnetic><button className="btn btn-ghost btn-lg" onClick={() => setReel(true)}><span className="play-ring"><Play /></span>Showreel-ə bax</button></Magnetic>}
          </motion.div>

          <motion.form className="hero-search glass" onSubmit={search} {...fadeUp(0.75)}>
            <label className="hs-f">
              <span className="hs-l"><Swords />Fəaliyyət</span>
              <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}>
                <option value="all">Hamısı</option>
                <optgroup label="Rəqabət">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</optgroup>
                <optgroup label="Aktiv həyat">{ACTIVE_CATS.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</optgroup>
              </select>
            </label>
            <label className="hs-f">
              <span className="hs-l"><MapPin />Ərazi</span>
              <select value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })}>
                <option value="all">Bütün Bakı</option>
                {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <label className="hs-f">
              <span className="hs-l"><CalendarDays />Vaxt</span>
              <select value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })}>
                <option value="all">İstənilən vaxt</option>
                <option value="today">Bu gün</option>
                <option value="tomorrow">Sabah</option>
                <option value="week">Bu həftə</option>
              </select>
            </label>
            <button className="btn btn-primary hs-go" type="submit"><Search />Axtar</button>
          </motion.form>
        </div>

        <motion.aside className="hero-live glass hide-m" initial={{ opacity: 0, x: 60 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ duration: 1.1, ease: EASE, delay: 0.7 }}>
          <div className="row between" style={{ marginBottom: 14 }}>
            <span className="row small" style={{ gap: 8 }}><span className="live-dot" /><b>Canlı axtarışlar</b></span>
            <Link href="/reqibtap" className="tiny neon">Hamısı →</Link>
          </div>
          {listings.slice(0, 4).map((l, i) => (
            <motion.div key={l.id} initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.9 + i * 0.12, duration: 0.8, ease: EASE }}>
              <Link href={`/reqibtap/${l.id}`} className="hl-item">
                <span className="hl-ico">{l.catEmoji}</span>
                <span className="grow">
                  <b className="clamp-2">{l.title}</b>
                  <span className="tiny dim" suppressHydrationWarning>{niceDate(l.date)} · {l.time} · {l.areaName}</span>
                </span>
                <Avatar user={l.owner} size={28} />
              </Link>
            </motion.div>
          ))}
          {listings.length === 0 && (
            <Link href="/reqibtap/yeni" className="hl-item">
              <span className="hl-ico">⚽</span>
              <span className="grow">
                <b>Hələ aktiv axtarış yoxdur</b>
                <span className="tiny dim">İlk elanı sən yarat — rəqiblər səni tapsın.</span>
              </span>
              <ArrowRight style={{ width: 16, color: 'var(--neon)' }} />
            </Link>
          )}
        </motion.aside>
      </motion.div>

      <div className="wrap hero-bottom">
        <div className="hero-clips">
          {CLIPS.map((c, i) => (
            <button key={c.src} className={`hc ${i === idx ? 'on' : ''} ${i < idx ? 'done' : ''}`} onClick={() => setIdx(i)}>
              <span className="hc-bar"><i key={`${idx}-${i}`} style={{ animationDuration: `${DUR}ms` }} /></span>
              <span className="hc-l">{c.emoji} {c.label}</span>
            </button>
          ))}
        </div>
        {/* Yeni saytda "1 oyunçu · 0 arena" kimi rəqəmlər göstərilmir. */}
        {stats.players >= 10 && (
          <div className="hero-stats hide-m">
            <div><b><CountUp to={stats.players} /></b><span>oyunçu</span></div>
            {stats.arenas > 0 && <div><b><CountUp to={stats.arenas} /></b><span>arena</span></div>}
            {stats.tournaments > 0 && <div><b><CountUp to={stats.tournaments} /></b><span>turnir</span></div>}
          </div>
        )}
      </div>
      <div className="scroll-cue" aria-hidden><span>Aşağı</span><i /></div>
      {showreel && <Showreel open={reel} onClose={() => setReel(false)} />}
    </section>
  );
}
