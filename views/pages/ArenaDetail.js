'use client';
// Arena səhifəsi: qalereya + lightbox, video tur, slot seçimli rezervasiya, rəylər, xəritə.
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MapPin, Clock, Phone, Play, Images, ChevronLeft, ChevronRight, X, Star, CalendarCheck, Check, ShowerHead, ParkingCircle,
  Shirt, Lightbulb, Coffee, Wifi, Package, Snowflake, Armchair, UserCheck, ArrowLeft, Zap, Loader2,
} from 'lucide-react';
import { Avatar, Stars, Empty, Field, Modal } from '../ui';
import { ArenaCard, ListingCard } from '../cards';
import { Reveal, Stagger, Item } from '../motion';
import VideoPlayer from '../site/VideoPlayer';
import MapView from '../site/MapView';
import ReportButton from '../site/ReportButton';
import { useApp, useRun, useRequireAuth } from '../providers';
import { api } from '../lib/api';
import { ymd, addDays, parseYmd, timeAgo, hourLabel, money, WEEKDAYS_SHORT, MONTHS_SHORT } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const SERVICE_ICON = {
  'Duş': ShowerHead, 'Parkinq': ParkingCircle, 'Soyunma otağı': Shirt, 'İşıqlandırma': Lightbulb, 'Kafe': Coffee, 'Wi-Fi': Wifi,
  'İnventar icarəsi': Package, 'Kondisioner': Snowflake, 'Tribuna': Armchair, 'Məşqçi xidməti': UserCheck,
};

function Lightbox({ images, index, onClose, onIndex }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const go = useCallback((d) => onIndex((i) => (i + d + images.length) % images.length), [images.length, onIndex]);
  useEffect(() => {
    if (index === null) return;
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k);
    window.__lenis?.stop();
    return () => { window.removeEventListener('keydown', k); window.__lenis?.start(); };
  }, [index, go, onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {index !== null && (
        <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <button className="icon-btn lb-x" onClick={onClose} aria-label="Bağla"><X /></button>
          <span className="lb-n mono">{index + 1} / {images.length}</span>
          <AnimatePresence mode="wait">
            <motion.img key={index} src={images[index]} alt="" className="lb-img" onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.35, ease: EASE }} />
          </AnimatePresence>
          {images.length > 1 && <>
            <button className="lb-nav l" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Əvvəlki"><ChevronLeft /></button>
            <button className="lb-nav r" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Növbəti"><ChevronRight /></button>
          </>}
          <div className="lb-thumbs" onClick={(e) => e.stopPropagation()}>
            {images.map((src, i) => <button key={src} className={i === index ? 'on' : ''} onClick={() => onIndex(i)}><img src={src} alt="" /></button>)}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Booking({ arena, initialSlots, today }) {
  const { user } = useApp();
  const need = useRequireAuth();
  const [run, busy] = useRun();
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState(initialSlots);
  const [loading, setLoading] = useState(false);
  const [start, setStart] = useState(null);
  const [hours, setHours] = useState(1);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(null);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => ymd(addDays(parseYmd(today), i))), [today]);

  const load = useCallback(async (d) => {
    setLoading(true);
    try { const r = await api(`/arenas/${arena.id}/slots?date=${d}`); setSlots(r.slots); } catch {}
    setLoading(false);
  }, [arena.id]);
  useEffect(() => { if (date !== today) load(date); else setSlots(initialSlots); setStart(null); }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  const fits = (h, n) => Array.from({ length: n }).every((_, k) => slots.find((s) => s.hour === h + k)?.available);
  const pick = (h) => {
    let n = hours;
    while (n > 1 && !fits(h, n)) n -= 1;
    setStart(h); setHours(n);
  };
  const discount = user?.premium ? 0.1 : 0;
  const total = Math.round(arena.price * hours * (1 - discount) * 100) / 100;
  const book = () => {
    if (!need()) return;
    run('book', () => api(`/arenas/${arena.id}/book`, { method: 'POST', body: { date, hour: start, hours, note } }), {
      ok: (r) => (r.instant ? 'Rezervasiya təsdiqləndi ✅' : 'Sorğu göndərildi — obyekt təsdiqləyəcək'),
      onOk: (r) => { setDone(r); setStart(null); setNote(''); load(date); },
    });
  };

  return (
    <div className="card bk">
      <div className="row between" style={{ marginBottom: 16 }}>
        <div><span className="tiny dim upper">Saatlıq qiymət</span><div className="bk-price f-head">{arena.price} ₼</div></div>
        {discount > 0 && <span className="badge b-pro">PRO −10%</span>}
      </div>

      <span className="label">Tarix</span>
      <div className="bk-days" data-lenis-prevent>
        {days.map((d) => {
          const dt = parseYmd(d);
          return (
            <button key={d} className={`cw-day ${d === date ? 'on' : ''}`} onClick={() => setDate(d)}>
              <span>{d === today ? 'Bu gün' : WEEKDAYS_SHORT[dt.getDay()]}</span><b>{dt.getDate()}</b><span>{MONTHS_SHORT[dt.getMonth()]}</span>
            </button>
          );
        })}
      </div>

      <div className="row between" style={{ margin: '18px 0 10px' }}>
        <span className="label">Başlama saatı</span>
        <span className="tiny dim row" style={{ gap: 10 }}><span className="bk-lg free" />Boş <span className="bk-lg busy" />Tutulub</span>
      </div>
      <div className={`bk-slots ${loading ? 'loading' : ''}`}>
        {slots.map((s) => {
          const inRange = start !== null && s.hour >= start && s.hour < start + hours;
          return (
            <button key={s.hour} disabled={!s.available} onClick={() => pick(s.hour)}
              className={`bk-s ${s.booked ? 'busy' : ''} ${s.past ? 'past' : ''} ${inRange ? 'on' : ''} ${s.hour === start ? 'first' : ''}`}>
              {s.label}
            </button>
          );
        })}
        {!slots.length && <span className="small muted">Bu gün üçün iş saatı yoxdur</span>}
      </div>

      <div className="row between" style={{ margin: '18px 0 10px' }}>
        <span className="label">Müddət</span>
        <div className="seg">
          {[1, 2, 3, 4].map((n) => (
            <button key={n} type="button" className={hours === n ? 'on' : ''} disabled={start !== null && !fits(start, n)} onClick={() => setHours(n)}
              style={hours === n ? { background: 'var(--neon)', color: '#031000' } : undefined}>{n} saat</button>
          ))}
        </div>
      </div>
      <input className="input" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="Qeyd (istəyə görə): komanda adı, inventar..." />

      <div className="bk-sum">
        <div className="row between small muted"><span>{start !== null ? `${hourLabel(start)} – ${hourLabel(start + hours)}` : 'Saat seçilməyib'}</span><span>{arena.price} ₼ × {hours}</span></div>
        <div className="row between"><b>Cəmi</b><b className="f-head neon" style={{ fontSize: 26 }}>{money(total)}</b></div>
      </div>
      <button className="btn btn-primary btn-lg btn-block" disabled={start === null || busy === 'book'} onClick={book}>
        {busy === 'book' ? <Loader2 className="spin" /> : <CalendarCheck />}{start === null ? 'Saat seç' : 'Rezerv et'}
      </button>
      <p className="tiny dim" style={{ textAlign: 'center', marginTop: 10 }}>Ödəniş məkanda edilir · Ləğv pulsuzdur</p>

      <Modal open={!!done} onClose={() => setDone(null)} title={done?.instant ? 'Rezervasiya təsdiqləndi!' : 'Sorğu göndərildi!'}>
        <div className="bk-done">
          <motion.div className="bk-ok" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}><Check /></motion.div>
          <p className="muted" style={{ textAlign: 'center' }}>
            {arena.name} · {done && `${parseYmd(done.booking.date).getDate()} ${MONTHS_SHORT[parseYmd(done.booking.date).getMonth()]}, ${hourLabel(done.booking.hour)}`}<br />
            {done?.instant ? 'Yerin hazırdır. Vaxtında gəl!' : 'Obyekt sahibi təsdiqlədikdə bildiriş alacaqsan.'}
          </p>
          <div className="row" style={{ gap: 10, width: '100%' }}>
            <button className="btn btn-dark grow" onClick={() => setDone(null)}>Bağla</button>
            <Link href="/kabinet?tab=rezervasiyalar" className="btn btn-primary grow">Rezervasiyalarım</Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function ReviewForm({ arenaId }) {
  const [run, busy] = useRun();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const submit = (e) => {
    e.preventDefault();
    run('rev', () => api(`/arenas/${arenaId}/reviews`, { method: 'POST', body: { rating, text } }), { ok: 'Rəyin üçün təşəkkürlər ⭐', onOk: () => setText('') });
  };
  return (
    <form onSubmit={submit} className="card card-pad rv-form">
      <div className="row between">
        <b>Rəy yaz</b>
        <div className="rv-stars" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} className={(hover || rating) >= n ? 'on' : ''} aria-label={`${n} ulduz`}><Star /></button>
          ))}
        </div>
      </div>
      <textarea className="textarea" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={600} placeholder="Meydança, xidmət, təmizlik necə idi?" />
      <button className="btn btn-primary btn-sm" disabled={busy === 'rev' || text.trim().length < 3} style={{ alignSelf: 'flex-end' }}>Göndər</button>
    </form>
  );
}

export default function ArenaDetail({ arena: a, reviews, slots, today, similar, upcomingGames }) {
  const { user } = useApp();
  const [lb, setLb] = useState(null);
  const [video, setVideo] = useState(false);
  const imgs = a.images?.length ? a.images : [a.cover];
  const dist = [5, 4, 3, 2, 1].map((n) => [n, reviews.filter((r) => r.rating === n).length]);

  return (
    <>
      <section className="ad-hero">
        <div className="wrap">
          <Link href="/arenalar" className="link-arrow small ld-back"><ArrowLeft />Arenalar</Link>
          <div className="ad-head">
            <div>
              <motion.div className="row-wrap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                {a.featured && <span className="badge b-solid"><Zap />Tövsiyə olunur</span>}
                {a.catNames.map((c) => <span key={c} className="badge">{c}</span>)}
              </motion.div>
              <motion.h1 className="ad-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}>{a.name}</motion.h1>
              <motion.div className="row-wrap muted" style={{ gap: 18 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
                <span className="row" style={{ gap: 6 }}><Stars value={a.rating} /><b style={{ color: 'var(--tx)' }}>{a.rating || '—'}</b>({a.reviewsCount} rəy)</span>
                <span className="row" style={{ gap: 6 }}><MapPin style={{ width: 16 }} />{a.areaName} · {a.address}</span>
                <span className="row" style={{ gap: 6 }}><Clock style={{ width: 16 }} />{a.hoursLabel}</span>
              </motion.div>
            </div>
          </div>
          <motion.div className="ad-gal" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.2 }}>
            {imgs.slice(0, 3).map((src, i) => (
              <button key={src} className={`ad-g g${i}`} onClick={() => setLb(i)} data-cursor="BAX">
                <img src={src} alt="" />
              </button>
            ))}
            <div className="ad-gal-x">
              {a.video && <button className="btn btn-white btn-sm" onClick={() => setVideo(true)}><Play />Video tur</button>}
              <button className="btn btn-dark btn-sm" onClick={() => setLb(0)}><Images />{imgs.length} şəkil</button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-sm" style={{ paddingTop: 40 }}>
        <div className="wrap dt-grid">
          <div className="stack" style={{ gap: 22, minWidth: 0 }}>
            <Reveal className="card card-pad">
              <h3 className="ld-h">Məkan haqqında</h3>
              <p className="muted">{a.description}</p>
              <div className="ad-info">
                <div><Clock /><span className="tiny dim upper">İş saatları</span><b>{a.hoursLabel}</b></div>
                {a.phone && <div><Phone /><span className="tiny dim upper">Telefon</span><a href={`tel:${a.phone.replace(/\s/g, '')}`} className="hover-neon"><b>{a.phone}</b></a></div>}
                <div><MapPin /><span className="tiny dim upper">Ünvan</span><b>{a.address}</b></div>
              </div>
            </Reveal>

            {a.services?.length > 0 && (
              <Reveal className="card card-pad">
                <h3 className="ld-h">Xidmətlər</h3>
                <Stagger className="ad-svc">
                  {a.services.map((s) => { const I = SERVICE_ICON[s] || Check; return <Item key={s} className="ad-s"><I />{s}</Item>; })}
                </Stagger>
              </Reveal>
            )}

            {a.video && (
              <Reveal className="ad-vid">
                <VideoPlayer src={a.video} poster={imgs[0]} title={`${a.name} — video tur`} />
              </Reveal>
            )}

            <Reveal className="card card-pad">
              <div className="row between" style={{ marginBottom: 18 }}>
                <h3 className="ld-h" style={{ margin: 0 }}>Rəylər</h3>
                <ReportButton targetType="arena" targetId={a.id} label="Şikayət" className="btn btn-ghost btn-xs" />
              </div>
              <div className="rv-top">
                <div className="rv-score"><b className="f-head">{a.rating || '—'}</b><Stars value={a.rating} size={18} /><span className="tiny dim">{a.reviewsCount} rəy</span></div>
                <div className="rv-dist">
                  {dist.map(([n, c]) => (
                    <div key={n} className="row" style={{ gap: 10 }}>
                      <span className="tiny" style={{ width: 12 }}>{n}</span>
                      <div className="bar grow"><motion.i initial={{ width: 0 }} whileInView={{ width: `${reviews.length ? (c / reviews.length) * 100 : 0}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }} style={{ background: 'var(--gold)' }} /></div>
                      <span className="tiny dim" style={{ width: 18, textAlign: 'right' }}>{c}</span>
                    </div>
                  ))}
                </div>
              </div>
              {user ? <ReviewForm arenaId={a.id} /> : <Link href={`/giris?next=/arenalar/${a.id}`} className="btn btn-ghost btn-sm" style={{ margin: '8px 0 18px' }}>Rəy yazmaq üçün daxil ol</Link>}
              <div className="stack" style={{ gap: 4, marginTop: 10 }}>
                {reviews.length === 0 && <p className="muted small">Hələ rəy yoxdur — ilk sən yaz!</p>}
                {reviews.map((r) => (
                  <div key={r.id} className="rv">
                    <Avatar user={r.user} size={42} />
                    <div className="grow">
                      <div className="row between"><Link href={`/profil/${r.user?.id}`} className="hover-neon"><b>{r.user?.name}</b></Link><span className="tiny dim" suppressHydrationWarning>{timeAgo(r.createdAt)}</span></div>
                      <Stars value={r.rating} size={13} />
                      <p className="small muted" style={{ marginTop: 6 }}>{r.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            {a.lat && (
              <Reveal className="card ld-map">
                <div className="card-pad row between"><h3 className="ld-h" style={{ margin: 0 }}>Xəritədə</h3><a className="link-arrow small" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`}>Yol tarifi</a></div>
                <MapView points={[{ id: a.id, lat: a.lat, lng: a.lng, title: a.name, emoji: a.catEmoji, href: '#' }]} single height={340} />
              </Reveal>
            )}

            {upcomingGames.length > 0 && (
              <Reveal>
                <h3 className="ld-h">Bu arenada yaxın oyunlar</h3>
                <div className="grid g2 resp-2">{upcomingGames.slice(0, 2).map((l) => <ListingCard key={l.id} l={l} />)}</div>
              </Reveal>
            )}
          </div>

          <aside className="ld-side bk-side">
            <Booking arena={a} initialSlots={slots} today={today} />
            <div className="card card-pad row" style={{ gap: 12 }}>
              <span className="ld-fi"><Zap /></span>
              <div className="grow"><b className="small">Premium ilə 10% endirim</b><p className="tiny dim">Bütün rezervasiyalarda avtomatik tətbiq olunur.</p></div>
              <Link href="/premium" className="btn btn-xs btn-ghost">Bax</Link>
            </div>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section-sm" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 className="h-sm" style={{ marginBottom: 24 }}>Oxşar məkanlar</h2>
            <Stagger className="grid g3 resp-3">{similar.map((s) => <Item key={s.id}><ArenaCard a={s} /></Item>)}</Stagger>
          </div>
        </section>
      )}

      <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
      <Modal open={video} onClose={() => setVideo(false)} wide>
        <div style={{ marginTop: 30 }}>{video && <VideoPlayer src={a.video} poster={imgs[0]} autoPlay title={a.name} />}</div>
      </Modal>
    </>
  );
}

export function ArenaNotFound() {
  return (
    <section className="section"><div className="wrap"><Empty icon="🏟️" title="Arena tapılmadı" text="Bu məkan silinib və ya mövcud deyil."><Link href="/arenalar" className="btn btn-primary btn-sm">Arenalara qayıt</Link></Empty></div></section>
  );
}
