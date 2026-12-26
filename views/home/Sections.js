'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useSpring, useTransform, useVelocity, useInView } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play, Swords, SlidersHorizontal, Send, Trophy, Crown, Building2, CalendarCheck, Star, BarChart3, Megaphone, Check, Plus } from 'lucide-react';
import { CATEGORIES, ACTIVE_CATS, TASKS, PLANS, TILE_DEFAULT_SIZE } from '@/lib/constants';
import { Reveal, Stagger, Item, SplitWords, MaskReveal, CountUp, Magnetic, Marquee, Parallax, Tilt } from '../motion';
import { Avatar, PremiumBadge, Countdown, StatusBadge, Empty } from '../ui';
import { ListingCard, ArenaCard, TournamentCard } from '../cards';
import Showreel from '../site/Showreel';

const EASE = [0.22, 1, 0.36, 1];

function Head({ eyebrow, title, accent, text, children, center = false }) {
  return (
    <div className={`sec-head ${center ? 'center' : ''}`}>
      <div>
        <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>
        <h2><SplitWords text={title} /> {accent && <SplitWords text={accent} className="neon" delay={0.15} />}</h2>
      </div>
      {(text || children) && (
        <Reveal delay={0.2} className="sec-head-r">
          {text && <p className="lead">{text}</p>}
          {children}
        </Reveal>
      )}
    </div>
  );
}

/* ───────── 1. Sürət əyilməli marquee ───────── */
export function Ticker() {
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const smooth = useSpring(vel, { damping: 50, stiffness: 300 });
  const skew = useTransform(smooth, [-2500, 0, 2500], [7, 0, -7]);
  const words = ['FUTBOL', 'BASKETBOL', 'TENNİS', 'BİLYARD', 'EA FC', 'NƏRD', 'OKEY', 'BOKS', 'MMA', 'PİLATES', 'QAÇIŞ'];
  return (
    <section className="ticker" aria-hidden>
      <motion.div style={{ skewY: skew }}>
        <Marquee speed={50}>
          {words.map((w, i) => <span key={w} className={`tk-w ${i % 2 ? 'outline-text' : ''}`}>{w}<i>✦</i></span>)}
        </Marquee>
        <Marquee speed={38} reverse className="tk-2">
          {['RƏQİBİNİ TAP', 'MEYDANA ÇIX', 'RƏQABƏTƏ QOŞUL', 'ÖZ MEYDANINI YARAT'].map((w) => <span key={w} className="tk-s">{w}<i>●</i></span>)}
        </Marquee>
      </motion.div>
    </section>
  );
}

/* ───────── 2. Kateqoriyalar (bento) ───────── */
// Plitələrin sırası, ölçüsü, adı, şəkli və görünməsi admin paneldən gəlir (Home.config()).
const SIZE_CLASS = { big: 'b-big', tall: 'b-tall', wide: 'b-wide' };
const DEFAULT_TILES = CATEGORIES.map((c) => ({ ...c, size: TILE_DEFAULT_SIZE[c.id] || 'normal' }));

function CatTile({ c, count }) {
  const [hover, setHover] = useState(false);
  const vref = useRef(null);
  useEffect(() => { if (hover && vref.current) vref.current.play().catch(() => {}); }, [hover]);
  return (
    <Item className={`bento-i ${SIZE_CLASS[c.size] || ''}`}>
      <Link href={`/reqibtap?cat=${c.id}`} className="cat-tile zoom-hover" data-cursor="BAX"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); vref.current?.pause(); }}>
        <div className="media-cover shade" style={{ position: 'absolute', inset: 0 }}>
          <img src={c.img} alt={c.name} loading="lazy" decoding="async" />
          {c.video && hover && <video ref={vref} className="ct-video" src={c.video} muted loop playsInline autoPlay />}
        </div>
        <span className="ct-emoji">{c.emoji}</span>
        <div className="ct-body">
          <h3>{c.name}</h3>
          <span className="ct-count">{count ? <><span className="live-dot" />{count} aktiv elan</> : 'İlk elanı sən yarat'}</span>
        </div>
        <span className="ct-go"><ArrowUpRight /></span>
      </Link>
    </Item>
  );
}

export function Categories({ counts, cats = DEFAULT_TILES }) {
  return (
    <section className="section" id="kateqoriyalar">
      <div className="wrap">
        <Head eyebrow="Kateqoriyalar" title="Hansı meydanda" accent="oynayırsan?" text="İdmandan stolüstü oyunlara, e-idmandan döyüş sənətlərinə qədər — hər rəqabət üçün öz meydanı var." />
        <Stagger className="bento" gap={0.05}>
          {cats.map((c) => <CatTile key={c.id} c={c} count={counts[c.id]} />)}
          <Item className="bento-i">
            <Link href="/reqibtap/yeni" className="cat-tile cat-cta">
              <Plus className="cc-plus" />
              <h3>Öz oyununu yarat</h3>
              <span className="small muted">Elan yerləşdir, rəqiblər səni tapsın</span>
            </Link>
          </Item>
        </Stagger>
      </div>
    </section>
  );
}

/* ───────── 3. RəqibTap vitrini ───────── */
export function RaqibShowcase({ listings }) {
  const cats = useMemo(() => {
    const ids = [...new Set(listings.map((l) => l.cat))];
    return [['all', 'Hamısı'], ...ids.map((id) => [id, CATEGORIES.find((c) => c.id === id)?.name || id])].slice(0, 7);
  }, [listings]);
  const [f, setF] = useState('all');
  const shown = (f === 'all' ? listings : listings.filter((l) => l.cat === f)).slice(0, 6);
  const steps = [
    [Swords, 'Fəaliyyəti seç', 'Futboldan nərdə qədər 18 kateqoriya.'],
    [SlidersHorizontal, 'Filtrlə', 'Ərazi, vaxt, səviyyə, format və qiymət.'],
    [Send, 'Müraciət et', 'Bir kliklə qoşul, çatda razılaş, meydana çıx.'],
  ];
  return (
    <section className="section rt-show">
      <div className="rt-bgword" aria-hidden>RƏQİBTAP</div>
      <div className="wrap rt-grid">
        <div className="rt-left">
          <div className="rt-sticky">
            <Reveal><span className="eyebrow">Platformanın ürəyi</span></Reveal>
            <h2 className="rt-title">
              <MaskReveal>Rəqib<span className="neon glow-text">Tap</span></MaskReveal>
            </h2>
            <Reveal delay={0.15}><p className="lead" style={{ margin: '20px 0 36px' }}>Özünə uyğun rəqib, komanda yoldaşı və ya oyun partnyoru tap. Maksimum 3 addımda — ekrandan meydana.</p></Reveal>
            <div className="rt-steps">
              {steps.map(([I, t, d], i) => (
                <Reveal key={t} delay={0.2 + i * 0.1} className="rt-step">
                  <span className="rs-n">0{i + 1}</span>
                  <span className="rs-i"><I /></span>
                  <div><b>{t}</b><p className="small muted">{d}</p></div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.4} className="row-wrap" style={{ marginTop: 36 }}>
              <Link href="/reqibtap" className="btn btn-primary">Bütün elanlar <ArrowRight /></Link>
              <Link href="/reqibtap/yeni" className="btn btn-ghost"><Plus />Elan yarat</Link>
            </Reveal>
          </div>
        </div>
        <div className="rt-right">
          {listings.length === 0 ? (
            <Reveal>
              <Empty icon="⚔️" title="Hələ aktiv elan yoxdur" text="İlk elanı sən yarat — futbol, tennis, bilyard, nərd və ya EA FC üçün rəqib və komanda yoldaşı tap.">
                <Link href="/reqibtap/yeni" className="btn btn-primary"><Plus />Elan yarat</Link>
              </Empty>
            </Reveal>
          ) : (
            <>
              <div className="scroll-x" style={{ marginBottom: 22 }}>
                {cats.map(([id, n]) => <button key={id} className={`chip ${f === id ? 'on' : ''}`} onClick={() => setF(id)}>{n}</button>)}
              </div>
              <motion.div layout className="rt-cards">
                <AnimatePresence mode="popLayout">
                  {shown.map((l) => (
                    <motion.div key={l.id} layout initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.5, ease: EASE }}>
                      <ListingCard l={l} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────── 4. Scroll ilə böyüyən video ───────── */
export function VideoScale() {
  const ref = useRef(null);
  const vref = useRef(null);
  const [reel, setReel] = useState(false);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const scale = useTransform(p, [0, 0.55], [0.42, 1]);
  const radius = useTransform(p, [0, 0.55], [48, 0]);
  const lx = useTransform(p, [0, 0.5], ['0vw', '-55vw']);
  const rx = useTransform(p, [0, 0.5], ['0vw', '55vw']);
  const wordsO = useTransform(p, [0.3, 0.5], [1, 0]);
  const overO = useTransform(p, [0.55, 0.72], [0, 1]);
  const overY = useTransform(p, [0.55, 0.75], [60, 0]);
  useEffect(() => {
    const v = vref.current;
    if (!v) return;
    if (inView) v.play().catch(() => {}); else v.pause();
  }, [inView]);
  return (
    <section ref={ref} className="vscale">
      <div className="vs-sticky">
        <motion.div className="vs-words" style={{ opacity: wordsO }} aria-hidden>
          <motion.span style={{ x: lx }}>EKRANDAN</motion.span>
          <motion.span style={{ x: rx }} className="outline-neon">ÇIX.</motion.span>
        </motion.div>
        <motion.div className="vs-frame" style={{ scale, borderRadius: radius }}>
          <video ref={vref} src="/media/v/v-stadium.mp4" muted loop playsInline preload="none" poster="/media/img/w-stadium.webp" />
          <div className="vs-shade" />
          <motion.div className="vs-over" style={{ opacity: overO, y: overY }}>
            <span className="eyebrow">Real həyat. Real rəqabət.</span>
            <h2>Meydana <span className="neon glow-text">gəl.</span></h2>
            <p className="lead" style={{ margin: '18px auto 32px', textAlign: 'center' }}>MEYD10 insanları ekran qarşısından real həyata, hərəkətə və rəqabətə dəvət edir.</p>
            <Magnetic><button className="btn btn-white btn-lg" onClick={() => setReel(true)} data-cursor="PLAY"><Play />Showreel-i izlə</button></Magnetic>
          </motion.div>
        </motion.div>
      </div>
      <Showreel open={reel} onClose={() => setReel(false)} />
    </section>
  );
}

/* ───────── 5. Horizontal arena relsi ───────── */
export function ArenaRail({ arenas }) {
  const ref = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);
  const [desk, setDesk] = useState(false);
  useLayoutEffect(() => {
    const calc = () => {
      const d = window.innerWidth > 900;
      setDesk(d);
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 60));
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, [arenas.length]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const prog = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  return (
    <section ref={ref} className={`arail ${desk ? 'desk' : ''}`} style={desk ? { height: `calc(${dist}px + 100vh)` } : undefined}>
      <div className="ar-sticky">
        <motion.div ref={track} className="ar-track" style={desk ? { x } : undefined}>
          <div className="ar-intro">
            <span className="eyebrow">Məkanlar</span>
            <h2>Populyar <span className="neon">arenalar</span></h2>
            <p className="lead" style={{ margin: '20px 0 32px' }}>Meydançalar, kortlar, klublar və zallar — foto, video tur, qiymət və onlayn rezervasiya ilə.</p>
            <Link href="/arenalar" className="btn btn-primary">Bütün arenalar <ArrowRight /></Link>
            {desk && <div className="ar-prog"><motion.i style={{ width: prog }} /></div>}
          </div>
          {arenas.map((a) => <div key={a.id} className="ar-item"><ArenaCard a={a} big /></div>)}
          <Link href="/business" className="ar-end">
            <Building2 />
            <h3>Obyektin var?</h3>
            <p className="muted">MEYD10 Business ilə rezervasiyaları qəbul et.</p>
            <span className="link-arrow">Qoşul <ArrowRight /></span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────── 6. Turnirlər ───────── */
function MiniBracket({ t }) {
  const name = (id) => t.participants.find((p) => p.id === id)?.name || 'TBD';
  const rounds = t.rounds.slice(-2);
  return (
    <div className="mini-br">
      {rounds.map((r, ri) => (
        <div key={ri} className="mb-col">
          <span className="tiny dim upper">{ri === rounds.length - 1 ? 'Final' : 'Yarımfinal'}</span>
          {r.map((m, mi) => (
            <div key={mi} className="mb-m">
              {[m.a, m.b].map((pid, k) => (
                <div key={k} className={`mb-p ${m.winner && m.winner === pid ? 'w' : ''} ${m.winner && m.winner !== pid ? 'l' : ''}`}>
                  <span className="clamp-2">{pid ? name(pid) : 'TBD'}</span>
                  {m.winner && m.winner === pid && <Check />}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function TournamentsBlock({ tournaments }) {
  const live = tournaments.find((t) => t.status === 'active');
  const next = tournaments.filter((t) => t.status === 'upcoming').sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const rest = tournaments.filter((t) => t !== live && t !== next).slice(0, 3);
  return (
    <section className="section tour-sec">
      <div className="wrap">
        <Head eyebrow="Yarışlar" title="Turnirlər və" accent="liqalar" text="Qeydiyyat, püşkatma, canlı turnir cədvəli və nəticələr — hamısı bir yerdə." >
          <Link href="/turnirler" className="link-arrow" style={{ marginTop: 18 }}>Bütün turnirlər <ArrowRight /></Link>
        </Head>
        <div className="tour-top">
          {live && (
            <Reveal className="tour-live">
              <Link href={`/turnirler/${live.id}`} className="tl-card zoom-hover" data-cursor="BAX">
                <div className="media-cover tl-bg"><img src={live.image} alt="" loading="lazy" /></div>
                <div className="tl-shade" />
                <div className="tl-in">
                  <div className="row-wrap"><StatusBadge status="active" /><span className="badge b-glass">{live.catEmoji} {live.catName}</span><span className="badge b-glass"><Trophy />{live.prize}</span></div>
                  <h3 className="tl-name">{live.name}</h3>
                  <MiniBracket t={live} />
                  <span className="link-arrow">Canlı cədvələ bax <ArrowRight /></span>
                </div>
              </Link>
            </Reveal>
          )}
          {next && (
            <Reveal delay={0.15} className="tour-next card card-pad">
              <span className="eyebrow">Növbəti turnir</span>
              <img src={next.image} alt="" className="tn-img" loading="lazy" />
              <h3 style={{ margin: '18px 0 6px' }}>{next.name}</h3>
              <p className="small muted">{next.venue} · {next.prize}</p>
              <Countdown to={`${next.startDate}T19:00:00`} />
              <div className="lc-slots" style={{ margin: '6px 0 18px' }}>
                <div className="row between tiny"><span><b>{next.count}</b>/{next.size} qeydiyyat</span><span className="neon">{next.size - next.count} yer qalıb</span></div>
                <div className="bar"><i style={{ width: `${(next.count / next.size) * 100}%` }} /></div>
              </div>
              <Link href={`/turnirler/${next.id}`} className="btn btn-primary btn-block">Qeydiyyatdan keç <ArrowRight /></Link>
            </Reveal>
          )}
        </div>
        <Stagger className="grid g3" style={{ marginTop: 20 }}>
          {rest.map((t) => <Item key={t.id}><TournamentCard t={t} /></Item>)}
        </Stagger>
      </div>
    </section>
  );
}

/* ───────── 7. Reytinq podiumu ───────── */
export function Leaders({ leaders }) {
  const [a, b, c, ...rest] = leaders;
  const pod = [[b, 2, 150], [a, 1, 210], [c, 3, 110]].filter(([u]) => u);
  return (
    <section className="section leaders">
      <div className="wrap ld-grid">
        <div>
          <Head eyebrow="Reytinq" title="Meydanın" accent="liderləri" />
          <Reveal><p className="lead" style={{ marginTop: -30, marginBottom: 30 }}>Hər qələbə reytinqinə +25 xal qazandırır. Zirvəyə qalx, profilində nailiyyətlərini topla.</p></Reveal>
          <Stagger className="ld-list">
            {rest.slice(0, 5).map((u) => (
              <Item key={u.id}>
                <Link href={`/profil/${u.id}`} className="ld-row">
                  <span className="ld-rank mono">#{u.rank}</span>
                  <Avatar user={u} size={38} />
                  <span className="grow"><span className="row" style={{ gap: 6 }}><b>{u.name}</b><PremiumBadge plan={u.premium} /></span><span className="tiny dim">{u.stats.wins} qələbə · {u.winRate}% qələbə faizi</span></span>
                  <span className="ld-pts mono">{u.stats.rating}</span>
                </Link>
              </Item>
            ))}
          </Stagger>
          <Link href="/reytinq" className="link-arrow" style={{ marginTop: 24 }}>Tam reytinq cədvəli <ArrowRight /></Link>
        </div>
        <div className="podium">
          {pod.map(([u, place, h], i) => (
            <div key={u.id} className={`pd pd-${place}`}>
              <Reveal delay={0.3 + i * 0.1} y={20}>
                <Link href={`/profil/${u.id}`} className="pd-user">
                  {place === 1 && <span className="pd-crown">👑</span>}
                  <Avatar user={u} size={place === 1 ? 92 : 72} ring />
                  <b>{u.name.split(' ')[0]}</b>
                  <span className="mono neon">{u.stats.rating} xal</span>
                </Link>
              </Reveal>
              <motion.div className="pd-bar" initial={{ height: 0 }} whileInView={{ height: h }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE, delay: 0.2 + i * 0.12 }}>
                <span>{place}</span>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── 8. Aktiv həyat (akkordeon) ───────── */
export function ActiveLife({ coaches }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="section active-sec">
      <div className="wrap">
        <Head eyebrow="Rəqabətdən kənar" title="Aktiv" accent="Həyat" text="Gym, pilates, qaçış, velosiped və yürüş — birlikdə hərəkət etmək istəyən insanlar üçün." >
          <Link href="/aktiv-heyat" className="link-arrow" style={{ marginTop: 18 }}>Aktiv Həyat bölməsi <ArrowRight /></Link>
        </Head>
        <Reveal className="acc">
          {ACTIVE_CATS.map((c, i) => (
            <Link key={c.id} href={`/aktiv-heyat?cat=${c.id}`} className={`acc-p ${open === i ? 'on' : ''}`} onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)}>
              <img src={c.img} alt="" loading="lazy" />
              <div className="acc-shade" />
              <span className="acc-vert">{c.emoji} {c.name}</span>
              <div className="acc-body">
                <span className="acc-n mono">0{i + 1}</span>
                <h3>{c.emoji} {c.name}</h3>
                <p>{c.text}</p>
                <span className="btn btn-primary btn-sm">Partnyor tap <ArrowRight /></span>
              </div>
            </Link>
          ))}
        </Reveal>
        {coaches.length > 0 && (
          <div style={{ marginTop: 60 }}>
            <Reveal className="row between" style={{ marginBottom: 22 }}><h3>Məşqçilər</h3><Link href="/aktiv-heyat#mesqciler" className="link-arrow small">Hamısı <ArrowRight /></Link></Reveal>
            <Stagger className="grid g4">
              {coaches.slice(0, 4).map((u) => (
                <Item key={u.id}>
                  <Link href={`/profil/${u.id}`} className="coach card card-hover">
                    <Avatar user={u} size={64} ring />
                    <b>{u.name}</b>
                    <span className="small muted">{u.coach.specialty}</span>
                    <span className="badge b-neon">{u.coach.price} ₼ / seans</span>
                  </Link>
                </Item>
              ))}
            </Stagger>
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────── 9. Coin və Premium ───────── */
export function CoinBlock() {
  return (
    <section className="section coin-sec">
      <div className="wrap coin-grid">
        <div className="coin-stage">
          <div className="coin3d"><div className="c-face c-front"><span>M</span><b>10</b></div><div className="c-face c-back"><span>MEYD</span><b>10</b></div></div>
          {['+50', '+100', '+75', '+10'].map((v, i) => <span key={v} className={`coin-pop cp-${i}`}>{v}</span>)}
          <div className="coin-floor" />
        </div>
        <div>
          <Reveal><span className="eyebrow">Mükafat sistemi</span></Reveal>
          <h2><SplitWords text="MEYD10" /> <SplitWords text="Coin" className="neon" delay={0.1} /></h2>
          <Reveal delay={0.15}><p className="lead" style={{ margin: '20px 0 30px' }}>Platformada aktiv ol, coin qazan. Oyna, qalib gəl, turnirə qoşul, dostlarını dəvət et — coinlərini Premium-a və elanlarını önə çıxarmağa xərclə.</p></Reveal>
          <Stagger className="coin-tasks">
            {TASKS.slice(1, 6).map((t) => (
              <Item key={t.id} className="ctask"><span className="ct-i"><Check /></span><span className="grow"><b>{t.title}</b><span className="tiny dim">{t.text}</span></span><span className="neon mono">+{t.reward}</span></Item>
            ))}
          </Stagger>
        </div>
      </div>
      <div className="wrap">
        <Stagger className="grid g3 plans-mini">
          {PLANS.map((p) => (
            <Item key={p.id}>
              <Tilt className={`plan-mini card ${p.popular ? 'pop' : ''}`} max={6}>
                {p.popular && <span className="badge b-solid plan-flag">Ən populyar</span>}
                <span className="row" style={{ gap: 8 }}>{p.id === 'elite' ? <Crown /> : p.id === 'pro' ? <Star /> : <Swords />}<b className="f-head" style={{ fontSize: 22 }}>{p.name}</b></span>
                <p className="small muted">{p.tagline}</p>
                <div className="pm-price"><b className="f-head">{p.price ? p.price : '0'}</b><span>₼ / ay</span></div>
                {p.coin > 0 && <span className="tiny neon">və ya {p.coin} coin</span>}
                <ul>{p.features.slice(0, 4).map((x) => <li key={x}><Check />{x}</li>)}</ul>
                <Link href="/premium" className={`btn btn-block ${p.popular ? 'btn-primary' : 'btn-ghost'}`}>{p.price ? 'Planı seç' : 'Pulsuz başla'}</Link>
              </Tilt>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ───────── 10. Business ───────── */
export function BusinessBlock({ hideCta = false }) {
  const bars = [42, 64, 38, 80, 56, 92, 74, 60, 88, 70, 96, 84];
  const feats = [[Building2, 'Obyektini əlavə et'], [CalendarCheck, 'Rezervasiyaları qəbul et'], [Star, 'Rəyləri izlə'], [BarChart3, 'Statistikaya bax'], [Megaphone, 'Reklam və önə çıxarma'], [Trophy, 'Turnir təşkil et']];
  return (
    <section className="section biz-sec">
      <div className="wrap biz-grid">
        <div>
          <Reveal><span className="eyebrow">Bizneslər üçün</span></Reveal>
          <h2><SplitWords text="MEYD10" /> <SplitWords text="Business" className="neon" delay={0.1} /></h2>
          <Reveal delay={0.15}><p className="lead" style={{ margin: '20px 0 30px' }}>İdman obyekti, klub və ya xidmət təminatçısısan? Müştərilərini birbaşa MEYD10 oyunçularından qazan.</p></Reveal>
          <Stagger className="biz-feats">
            {feats.map(([I, t]) => <Item key={t} className="bf"><I />{t}</Item>)}
          </Stagger>
          {!hideCta && (
            <Reveal delay={0.3} className="row-wrap" style={{ marginTop: 34 }}>
              <Link href="/business" className="btn btn-primary">Ətraflı <ArrowRight /></Link>
              <Link href="/qeydiyyat?type=business" className="btn btn-ghost">Biznes hesabı yarat</Link>
            </Reveal>
          )}
        </div>
        <Parallax offset={40}>
          <Tilt className="dash-mock card" max={5}>
            <div className="row between"><b>Baku Arena · Panel</b><span className="badge b-neon"><span className="live-dot" />Canlı</span></div>
            <div className="dm-kpis">
              <div><span className="tiny dim">Gəlir (30 gün)</span><b className="f-head"><CountUp to={8640} suffix=" ₼" /></b></div>
              <div><span className="tiny dim">Rezervasiya</span><b className="f-head"><CountUp to={214} /></b></div>
              <div><span className="tiny dim">Doluluq</span><b className="f-head neon"><CountUp to={78} suffix="%" /></b></div>
            </div>
            <div className="dm-chart">
              {bars.map((h, i) => (
                <motion.i key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: 0.3 + i * 0.05 }} />
              ))}
            </div>
            <div className="dm-list">
              {[['Rauf M.', '20:00 · 2 saat', 'Təsdiq'], ['Tural Ə.', '22:00 · 1 saat', 'Gözləyir'], ['Elvin K.', 'Sabah 18:00', 'Təsdiq']].map(([n, t, s]) => (
                <div key={n} className="row between small"><span className="row"><span className="av" style={{ '--s': '28px' }}>{n[0]}</span>{n}</span><span className="dim">{t}</span><span className={`badge ${s === 'Təsdiq' ? 'b-neon' : 'b-amber'}`}>{s}</span></div>
              ))}
            </div>
          </Tilt>
        </Parallax>
      </div>
    </section>
  );
}

/* ───────── 11. Rəylər ───────── */
const QUOTES = [
  ['Rauf M.', 1, 'Hər həftə oyunçu çatışmırdı. İndi 10 dəqiqəyə komandanı tamamlayıram.'],
  ['Leyla S.', 13, 'Stolüstü tennisə yeni başlamışdım — səbirli partnyor tapdım, indi turnirdəyəm!'],
  ['Elvin K.', 3, 'EA FC-də özümə layiq rəqib tapmaq çətin idi. MEYD10 reytinqi bunu həll etdi.'],
  ['Aysel M.', 14, 'Pilates qruplarımı burada toplayıram. Rezervasiya və mesajlaşma çox rahatdır.'],
  ['Kamran B.', 5, 'Sparrinq partnyoru axtarmaq üçün ən yaxşı yer. Səviyyə filtri əladır.'],
  ['Orxan H.', 8, 'Business panel ilə arenamızın doluluğu 30% artdı.'],
  ['Nigar Ə.', 15, 'Voleybol komandası üçün 2 oyunçu lazım idi — eyni gün tapdıq.'],
  ['Fərid Q.', 7, 'Okey axşamlarımız artıq tanımadığımız, amma çox xoş insanlarla keçir.'],
];
export function Testimonials() {
  return (
    <section className="section-sm testi">
      <div className="wrap"><Head eyebrow="İcma" title="Oyunçular" accent="nə deyir?" /></div>
      <Marquee speed={60}>
        {QUOTES.map(([n, a, q]) => (
          <figure key={n} className="quote card">
            <div className="stars">★★★★★</div>
            <blockquote>“{q}”</blockquote>
            <figcaption className="row"><Avatar user={{ name: n, avatar: `/media/img/av-${a}.webp` }} size={36} /><b>{n}</b></figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}

/* ───────── 12. Final CTA ───────── */
export function FinalCta() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-15%', '15%']);
  return (
    <section ref={ref} className="final">
      <motion.div className="final-bg" style={{ y }}><img src="/media/img/w-stadium.webp" alt="" loading="lazy" /></motion.div>
      <div className="final-shade" />
      <div className="wrap final-in">
        <Reveal><span className="eyebrow">Hazırsan?</span></Reveal>
        <h2 className="final-t"><SplitWords text="Meydana çıxmaq üçün" /> <SplitWords text="səbəb" className="neon glow-text" delay={0.2} /> <SplitWords text="axtarırsan?" delay={0.3} /></h2>
        <Reveal delay={0.3}><p className="lead" style={{ margin: '24px auto 40px', textAlign: 'center' }}>MEYD10 sənə həmin səbəbi verir. Rəqibini tap. Rəqabətə qoşul. Öz meydanını yarat.</p></Reveal>
        <Reveal delay={0.4} className="row-wrap" style={{ justifyContent: 'center' }}>
          <Magnetic><Link href="/qeydiyyat" className="btn btn-primary btn-lg">İndi qoşul — 100 coin hədiyyə <ArrowRight /></Link></Magnetic>
          <Magnetic><Link href="/reqibtap" className="btn btn-ghost btn-lg">Elanlara bax</Link></Magnetic>
        </Reveal>
      </div>
    </section>
  );
}
