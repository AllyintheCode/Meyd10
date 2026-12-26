'use client';
// Elan yaratma sihirbazı: 4 addım (fəaliyyət → detallar → vaxt/məkan → önizləmə), animasiyalı keçidlər.
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Rocket, CalendarDays, Clock, MapPin, Users, Wallet } from 'lucide-react';
import { Field, Seg } from '../ui';
import { ListingCard } from '../cards';
import { useApp, useRun } from '../providers';
import { api } from '../lib/api';
import { CATEGORIES, ACTIVE_CATS, AREAS, LEVELS, LISTING_TYPES, AGE_GROUPS, FORMATS, FREE_LISTING_LIMIT, catById, areaById } from '@/lib/constants';
import { ymd, addDays, parseYmd, WEEKDAYS_SHORT, MONTHS_SHORT } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const STEPS = ['Fəaliyyət', 'Detallar', 'Vaxt və məkan', 'Önizləmə'];
const TIMES = ['08:00', '10:00', '12:00', '15:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

export default function ListingCreate({ initialCat, openCount = 0, premium = false }) {
  const router = useRouter();
  const { user } = useApp();
  const [run, busy] = useRun();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [err, setErr] = useState('');
  const [d, setD] = useState({
    cat: [...CATEGORIES, ...ACTIVE_CATS].some((c) => c.id === initialCat) ? initialCat : '', type: 'reqib', title: '', description: '', format: '1v1', level: 'Orta',
    ageGroup: 'Fərqi yoxdur', slots: 2, filled: 1, price: 0, date: ymd(), time: '19:00', area: user?.area || 'nesimi', address: '',
  });
  const set = (k, v) => setD((o) => ({ ...o, [k]: v }));
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => ymd(addDays(new Date(), i))), []);

  const check = (s) => {
    if (s === 0 && !d.cat) return 'Fəaliyyət növünü seç';
    if (s === 1) {
      if (d.title.trim().length < 6) return 'Başlıq ən azı 6 simvol olmalıdır';
      if (d.filled >= d.slots) return 'Hazırda olan oyunçu sayı ümumi saydan az olmalıdır';
    }
    if (s === 2) {
      if (!d.date || d.date < ymd()) return 'Tarixi seç';
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time)) return 'Saatı düzgün daxil et';
    }
    return '';
  };
  const go = (n) => {
    if (n > step) { const e = check(step); if (e) { setErr(e); return; } }
    setErr('');
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.__lenis?.scrollTo(0, { duration: 0.8 });
  };
  const submit = () => run('create', () => api('/listings', { method: 'POST', body: d }), {
    ok: 'Elan yayımlandı! Müraciətlər gələn kimi bildiriş alacaqsan 🚀', refresh: false,
    onOk: (r) => router.push(`/reqibtap/${r.listing.id}`),
  });

  const cat = d.cat ? catById(d.cat) : null;
  const preview = {
    id: 0, ...d, catName: cat?.name || '—', catEmoji: cat?.emoji || '✨', image: cat?.img, areaName: areaById(d.area).name,
    owner: user, count: d.filled, boosted: !!premium, myApplication: null,
  };
  const limitHit = !premium && openCount >= FREE_LISTING_LIMIT;

  return (
    <section className="section-sm cw">
      <div className="wrap cw-grid">
        <aside className="cw-rail">
          <span className="eyebrow">Yeni elan</span>
          <h1 className="cw-title">Meydanı <span className="neon glow-text">sən qur.</span></h1>
          <p className="muted small" style={{ margin: '14px 0 28px' }}>4 sadə addım. Elan dərhal RəqibTap-da görünəcək və uyğun oyunçular müraciət edəcək.</p>
          <ol className="cw-steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>
                <button type="button" onClick={() => i < step && go(i)} disabled={i > step}>
                  <span className="cw-n">{i < step ? <Check /> : i + 1}</span>{s}
                </button>
              </li>
            ))}
          </ol>
          <div className="cw-prog"><motion.i animate={{ height: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
          {!premium && (
            <div className="pill-note" style={{ marginTop: 26 }}>Pulsuz plan: {openCount}/{FREE_LISTING_LIMIT} aktiv elan</div>
          )}
        </aside>

        <div className="cw-body card">
          <div className="cw-top">
            <span className="tiny dim upper">Addım {step + 1} / {STEPS.length}</span>
            <div className="bar" style={{ height: 4, marginTop: 10 }}><motion.i animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} /></div>
          </div>

          <div className="cw-stage">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -60 }} transition={{ duration: 0.45, ease: EASE }}>
                {step === 0 && (
                  <div className="stack" style={{ gap: 28 }}>
                    <div>
                      <h2 className="cw-h">Hansı fəaliyyət?</h2>
                      <div className="cw-cats">
                        {[...CATEGORIES, ...ACTIVE_CATS].map((c) => (
                          <button key={c.id} type="button" className={`cw-cat ${d.cat === c.id ? 'on' : ''}`} onClick={() => set('cat', c.id)}>
                            <img src={c.img} alt="" />
                            <span className="cw-cat-n"><i>{c.emoji}</i>{c.name}</span>
                            {d.cat === c.id && <motion.span layoutId="cw-tick" className="cw-tick"><Check /></motion.span>}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h2 className="cw-h">Nə axtarırsan?</h2>
                      <div className="cw-types">
                        {LISTING_TYPES.map((t) => (
                          <button key={t.id} type="button" className={`cw-type ${d.type === t.id ? 'on' : ''}`} onClick={() => set('type', t.id)}>{t.name}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="stack" style={{ gap: 20 }}>
                    <h2 className="cw-h">Detallar</h2>
                    <Field label="Başlıq" hint={`${d.title.length}/90`}>
                      <input className="input" value={d.title} maxLength={90} onChange={(e) => set('title', e.target.value)} placeholder={`Məs: ${cat?.name || 'Futbol'} — axşam oyunu, 2 oyunçu lazımdır`} autoFocus />
                    </Field>
                    <Field label="Təsvir">
                      <textarea className="textarea" value={d.description} maxLength={1200} onChange={(e) => set('description', e.target.value)} placeholder="Oyun qaydaları, tələblər, ödəniş bölgüsü və s." />
                    </Field>
                    <div className="grid g2 resp-2">
                      <Field label="Format">
                        <select className="select" value={d.format} onChange={(e) => set('format', e.target.value)}>{FORMATS.map((x) => <option key={x}>{x}</option>)}</select>
                      </Field>
                      <Field label="Yaş qrupu">
                        <select className="select" value={d.ageGroup} onChange={(e) => set('ageGroup', e.target.value)}>{AGE_GROUPS.map((x) => <option key={x}>{x}</option>)}</select>
                      </Field>
                    </div>
                    <Field label="Səviyyə">
                      <div className="row-wrap">{LEVELS.map((x) => <button key={x} type="button" className={`chip chip-sm ${d.level === x ? 'on' : ''}`} onClick={() => set('level', x)}>{x}</button>)}</div>
                    </Field>
                    <div className="grid g3 resp-3">
                      <Field label="Ümumi oyunçu sayı">
                        <div className="stepper">
                          <button type="button" onClick={() => set('slots', Math.max(2, d.slots - 1))}>−</button>
                          <b>{d.slots}</b>
                          <button type="button" onClick={() => set('slots', Math.min(50, d.slots + 1))}>+</button>
                        </div>
                      </Field>
                      <Field label="Hazırda var (sən daxil)">
                        <div className="stepper">
                          <button type="button" onClick={() => set('filled', Math.max(1, d.filled - 1))}>−</button>
                          <b>{d.filled}</b>
                          <button type="button" onClick={() => set('filled', Math.min(d.slots - 1, d.filled + 1))}>+</button>
                        </div>
                      </Field>
                      <Field label="Adambaşı qiymət (₼)" hint="0 = pulsuz">
                        <input className="input" type="number" min={0} max={500} value={d.price} onChange={(e) => set('price', Math.max(0, Number(e.target.value) || 0))} />
                      </Field>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="stack" style={{ gap: 22 }}>
                    <h2 className="cw-h">Nə vaxt və harada?</h2>
                    <Field label="Tarix">
                      <div className="cw-days" data-lenis-prevent>
                        {days.map((x) => {
                          const dt = parseYmd(x);
                          return (
                            <button key={x} type="button" className={`cw-day ${d.date === x ? 'on' : ''}`} onClick={() => set('date', x)}>
                              <span>{x === ymd() ? 'Bu gün' : WEEKDAYS_SHORT[dt.getDay()]}</span>
                              <b>{dt.getDate()}</b>
                              <span>{MONTHS_SHORT[dt.getMonth()]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </Field>
                    <Field label="Saat">
                      <div className="row-wrap">
                        {TIMES.map((t) => <button key={t} type="button" className={`chip chip-sm ${d.time === t ? 'on' : ''}`} onClick={() => set('time', t)}>{t}</button>)}
                        <input className="input" type="time" value={d.time} onChange={(e) => set('time', e.target.value)} style={{ width: 130, height: 38 }} />
                      </div>
                    </Field>
                    <div className="grid g2 resp-2">
                      <Field label="Ərazi">
                        <select className="select" value={d.area} onChange={(e) => set('area', e.target.value)}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                      </Field>
                      <Field label="Ünvan / məkan">
                        <input className="input" value={d.address} maxLength={140} onChange={(e) => set('address', e.target.value)} placeholder={d.area === 'online' ? 'Platforma: PS5, Discord...' : 'Arena adı və ya küçə'} />
                      </Field>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="cw-prev">
                    <div>
                      <h2 className="cw-h">Hər şey düzgündür?</h2>
                      <ul className="cw-sum">
                        <li><span>{cat?.emoji}</span><b>{cat?.name}</b> · {LISTING_TYPES.find((t) => t.id === d.type)?.name}</li>
                        <li><CalendarDays /><b>{d.date === ymd() ? 'Bu gün' : `${parseYmd(d.date).getDate()} ${MONTHS_SHORT[parseYmd(d.date).getMonth()]}`}</b></li>
                        <li><Clock /><b>{d.time}</b></li>
                        <li><MapPin />{areaById(d.area).name}{d.address ? ` · ${d.address}` : ''}</li>
                        <li><Users />{d.filled}/{d.slots} oyunçu · {d.format} · {d.level}</li>
                        <li><Wallet />{d.price ? `${d.price} ₼ / nəfər` : 'Pulsuz'}</li>
                      </ul>
                      {limitHit && <div className="form-err" style={{ marginTop: 16 }}>Pulsuz planda {FREE_LISTING_LIMIT} aktiv elan limiti dolub. Premium ilə limitsiz elan yarada bilərsən.</div>}
                    </div>
                    <div className="cw-card"><span className="tiny dim upper" style={{ display: 'block', marginBottom: 10 }}>Kartın görünüşü</span><div style={{ pointerEvents: 'none' }}><ListingCard l={preview} /></div></div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {err && <div className="form-err" style={{ margin: '0 0 16px' }}>{err}</div>}
          <div className="cw-nav">
            <button type="button" className="btn btn-ghost" onClick={() => (step ? go(step - 1) : router.back())}><ArrowLeft />{step ? 'Geri' : 'İmtina'}</button>
            {step < STEPS.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>Davam et<ArrowRight /></button>
            ) : limitHit ? (
              <a href="/premium" className="btn btn-primary">Premium-a keç<ArrowRight /></a>
            ) : (
              <button type="button" className="btn btn-primary btn-lg" disabled={busy === 'create'} onClick={submit}><Rocket />Yayımla</button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
