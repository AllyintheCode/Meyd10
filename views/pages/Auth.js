'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, User, Phone, ArrowRight, ArrowLeft, Building2, Gamepad2, Check, Gift, MapPin, Sparkles,
} from 'lucide-react';
import { useApp } from '../providers';
import { api } from '../lib/api';
import { Logo } from '../site/Header';
import { SplitWords, useReady } from '../motion';
import { CATEGORIES, ACTIVE_CATS, AREAS, LEVELS } from '@/lib/constants';

const EASE = [0.22, 1, 0.36, 1];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Yalnız sayt daxili, nisbi ünvanlara yönləndiririk (open redirect qorunması). */
export const safeNext = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/giris') && !n.startsWith('/qeydiyyat') ? n : '');
export const homeFor = (u) => (u?.role === 'admin' ? '/admin' : u?.role === 'business' ? '/business/panel' : '/kabinet');

// Yalnız demo rejimində göstərilir. Admin hesabı burada heç vaxt olmur — onun şifrəsi ADMIN_PASSWORD-dədir.
const DEMOS = [
  ['Oyunçu', 'demo@meyd10.az', 'demo123', Gamepad2],
  ['Biznes', 'biznes@meyd10.az', 'biznes123', Building2],
];

const FLOAT_CARDS = [
  { e: '⚽', t: 'Futbol 5x5 · Bu gün 20:00', s: 'Nəsimi · 2 yer qalıb', x: '8%', y: '18%', d: 0 },
  { e: '🏆', t: 'Mini-Futbol Cup', s: 'Mükafat fondu 1 500 ₼', x: '46%', y: '8%', d: 1.2 },
  { e: '🎱', t: 'Bilyard rəqibi lazımdır', s: 'Yasamal · Sabah 19:00', x: '40%', y: '34%', d: 0.6 },
];

function AuthSide({ business, players }) {
  return (
    <aside className="au-side" aria-hidden>
      <video className="au-video" src={business ? '/media/v/v-gym.mp4' : '/media/v/hero-2.mp4'} poster={business ? '/media/img/ar-gym-1.webp' : '/media/img/w-stadium.webp'} autoPlay muted loop playsInline />
      <div className="au-shade" />
      <div className="au-floats">
        {FLOAT_CARDS.map((c, i) => (
          <motion.div key={i} className="au-fc" style={{ left: c.x, top: c.y }}
            initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: [0, -12, 0], scale: 1 }}
            transition={{ opacity: { delay: 0.6 + i * 0.2, duration: 0.6 }, scale: { delay: 0.6 + i * 0.2, duration: 0.6 }, y: { delay: c.d, duration: 5 + i, repeat: Infinity, ease: 'easeInOut' } }}>
            <span className="au-fe">{c.e}</span>
            <span><b>{c.t}</b><span className="tiny muted">{c.s}</span></span>
          </motion.div>
        ))}
      </div>
      <div className="au-side-in">
        <motion.h2 className="au-slogan" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.3 }}>
          Rəqabət.<br />Aktivlik.<br /><span className="neon glow-text">Həyat.</span>
        </motion.h2>
        {players >= 10 && (
          <motion.div className="au-proof" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
            <div className="au-avs">
              {[3, 7, 11, 14, 5].map((n) => <img key={n} src={`/media/img/av-${n}.webp`} alt="" />)}
            </div>
            <span className="small"><b className="neon">{players}+</b> oyunçu artıq meydandadır</span>
          </motion.div>
        )}
      </div>
    </aside>
  );
}

function AuthShell({ children, business, players }) {
  return (
    <div className="au">
      <div className="au-main">
        <div className="au-top">
          <Logo />
          <Link href="/" className="link-arrow small"><ArrowLeft />Sayta qayıt</Link>
        </div>
        <div className="au-body">{children}</div>
        <p className="tiny dim au-foot">© {new Date().getFullYear()} MEYD10 · Rəqabət. Aktivlik. Həyat.</p>
      </div>
      <AuthSide business={business} players={players} />
    </div>
  );
}

function PassInput({ value, onChange, placeholder = 'Şifrə', autoComplete = 'current-password', id }) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-icon au-pass">
      <Lock />
      <input id={id} className="input" type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} />
      <button type="button" className="au-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Şifrəni gizlət' : 'Şifrəni göstər'}>{show ? <EyeOff /> : <Eye />}</button>
    </div>
  );
}

function ErrorLine({ err }) {
  return (
    <AnimatePresence>
      {err && (
        <motion.p key={err} className="au-err" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto', x: [0, -8, 8, -5, 5, 0] }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4 }}>
          {err}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

// ───────────────────────── Giriş ─────────────────────────
export function LoginForm({ next, players, demo }) {
  const { setUser, toast } = useApp();
  const router = useRouter();
  const ready = useReady();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const login = async (creds) => {
    if (!EMAIL_RE.test(creds.email)) return setErr('E-mail ünvanını düzgün yaz');
    if (!creds.password) return setErr('Şifrəni daxil et');
    setBusy(true); setErr('');
    try {
      const r = await api('/auth/login', { method: 'POST', body: creds });
      setUser(r.user);
      toast(`Xoş gəldin, ${r.user.name.split(' ')[0]}! 👋`);
      router.push(safeNext(next) || homeFor(r.user));
      router.refresh();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  return (
    <AuthShell players={players}>
      <span className="eyebrow">Daxil ol</span>
      <h1 className="au-title"><SplitWords text="Meydana" start={ready} /> <SplitWords text="qayıt." className="neon" start={ready} delay={0.1} /></h1>
      <p className="muted">Hesabına daxil ol — oyunların, rezervasiyaların və coin-lərin səni gözləyir.</p>

      <form className="au-form" onSubmit={(e) => { e.preventDefault(); login(f); }} noValidate>
        <div className="field">
          <label htmlFor="em">E-mail</label>
          <div className="input-icon"><Mail /><input id="em" className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="ad@mail.az" autoComplete="email" /></div>
        </div>
        <div className="field">
          <label htmlFor="pw">Şifrə</label>
          <PassInput id="pw" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </div>
        <ErrorLine err={err} />
        <button className="btn btn-primary btn-lg au-submit" disabled={busy}>
          {busy ? <span className="spinner" /> : <>Daxil ol <ArrowRight /></>}
        </button>
      </form>

      {demo && (
        <div className="au-demo">
          <span className="au-or"><i />Demo hesablarla sına<i /></span>
          <div className="au-demo-row">
            {DEMOS.map(([label, email, password, I]) => (
              <button key={email} type="button" className="au-dc" disabled={busy} onClick={() => { setF({ email, password }); login({ email, password }); }}>
                <I /><span><b>{label}</b><span className="tiny dim">{email}</span></span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="small muted au-switch">Hesabın yoxdur? <Link href={`/qeydiyyat${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="neon hover-neon"><b>Qeydiyyatdan keç</b></Link></p>
    </AuthShell>
  );
}

// ───────────────────────── Qeydiyyat ─────────────────────────
function strength(p) {
  let s = 0;
  if (p.length >= 6) s++;
  if (p.length >= 10) s++;
  if (/[A-ZƏÖÜĞÇŞİ]/.test(p) && /[a-zəöüğçşı]/.test(p)) s++;
  if (/\d/.test(p) && /[^\w]/.test(p)) s++;
  return s;
}
const STRENGTH = ['Çox zəif', 'Zəif', 'Orta', 'Yaxşı', 'Güclü'];

export function RegisterForm({ next, type, refCode, players }) {
  const { setUser, toast } = useApp();
  const router = useRouter();
  const ready = useReady();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    role: type === 'business' ? 'business' : 'user', name: '', email: '', password: '', phone: '',
    area: 'nesimi', level: 'Həvəskar', sports: [], ref: refCode || '', terms: false,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });
  const biz = f.role === 'business';
  const st = strength(f.password);

  const toStep2 = () => {
    if (f.name.trim().length < 2) return setErr('Adını yaz (ən azı 2 simvol)');
    if (!EMAIL_RE.test(f.email)) return setErr('E-mail ünvanı düzgün deyil');
    if (f.password.length < 6) return setErr('Şifrə ən azı 6 simvol olmalıdır');
    setErr(''); setStep(1);
  };

  const submit = async () => {
    if (!f.terms) return setErr('Qaydalarla razılaşmaq lazımdır');
    setBusy(true); setErr('');
    try {
      const { terms, ...body } = f;
      const r = await api('/auth/register', { method: 'POST', body });
      setUser(r.user);
      toast('Hesab yaradıldı! Hesabına 100 bonus coin əlavə olundu 🎉');
      router.push(biz ? '/business/panel' : safeNext(next) || '/kabinet');
      router.refresh();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
      if (/e-mail|Ad |Şifrə/i.test(e.message)) setStep(0);
    }
  };

  const toggleSport = (id) => setF({ ...f, sports: f.sports.includes(id) ? f.sports.filter((s) => s !== id) : [...f.sports, id].slice(0, 8) });

  return (
    <AuthShell business={biz} players={players}>
      <span className="eyebrow">Qeydiyyat</span>
      <h1 className="au-title"><SplitWords text={biz ? 'Obyektini' : 'Meydana'} start={ready} /> <SplitWords text={biz ? 'qoş.' : 'çıx.'} className="neon" start={ready} delay={0.1} /></h1>
      <div className="au-steps">
        {['Hesab', biz ? 'Obyekt' : 'Profil'].map((s, i) => (
          <span key={s} className={`au-st ${step >= i ? 'on' : ''}`}><i>{step > i ? <Check /> : i + 1}</i>{s}</span>
        ))}
      </div>

      <form className="au-form" onSubmit={(e) => { e.preventDefault(); step === 0 ? toStep2() : submit(); }} noValidate>
        <AnimatePresence mode="wait" initial={false}>
          {step === 0 ? (
            <motion.div key="s0" className="stack" style={{ gap: 16 }} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35, ease: EASE }}>
              <div className="au-roles">
                {[['user', 'Oyunçu', 'Rəqib tap, oyna, qazan', Gamepad2], ['business', 'Biznes', 'Arena, klub, zal sahibi', Building2]].map(([id, t, s, I]) => (
                  <button key={id} type="button" className={`au-role ${f.role === id ? 'on' : ''}`} onClick={() => setF({ ...f, role: id })}>
                    <span className="au-ri"><I /></span>
                    <span><b>{t}</b><span className="tiny muted">{s}</span></span>
                    {f.role === id && <motion.span layoutId="role-chk" className="au-rc"><Check /></motion.span>}
                  </button>
                ))}
              </div>
              <div className="field">
                <label htmlFor="nm">{biz ? 'Ad, soyad (əlaqədar şəxs)' : 'Ad, soyad'}</label>
                <div className="input-icon"><User /><input id="nm" className="input" value={f.name} onChange={set('name')} placeholder="Məs: Elvin Kərimov" autoComplete="name" /></div>
              </div>
              <div className="field">
                <label htmlFor="em2">E-mail</label>
                <div className="input-icon"><Mail /><input id="em2" className="input" type="email" value={f.email} onChange={set('email')} placeholder="ad@mail.az" autoComplete="email" /></div>
              </div>
              <div className="field">
                <label htmlFor="pw2">Şifrə</label>
                <PassInput id="pw2" value={f.password} onChange={set('password')} placeholder="Ən azı 6 simvol" autoComplete="new-password" />
                {f.password && (
                  <div className="au-str">
                    <div className="au-str-bar">{[0, 1, 2, 3].map((i) => <i key={i} className={i < st ? `on s${st}` : ''} />)}</div>
                    <span className="tiny muted">{STRENGTH[st]}</span>
                  </div>
                )}
              </div>
              <div className="field">
                <label htmlFor="ph">Telefon <span className="dim">(istəyə bağlı)</span></label>
                <div className="input-icon"><Phone /><input id="ph" className="input" value={f.phone} onChange={set('phone')} placeholder="+994 50 000 00 00" autoComplete="tel" /></div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="s1" className="stack" style={{ gap: 16 }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.35, ease: EASE }}>
              <div className="resp-2" style={{ gap: 12 }}>
                <div className="field">
                  <label htmlFor="ar">Ərazi</label>
                  <div className="input-icon"><MapPin /><select id="ar" className="select" style={{ paddingLeft: 46 }} value={f.area} onChange={set('area')}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                </div>
                {!biz && (
                  <div className="field">
                    <label htmlFor="lv">Səviyyə</label>
                    <select id="lv" className="select" value={f.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
                  </div>
                )}
              </div>
              <div className="field">
                <label>{biz ? 'Obyektdə hansı idman növləri var?' : 'Nə oynayırsan?'} <span className="dim">({f.sports.length}/8)</span></label>
                <div className="au-sports" data-lenis-prevent>
                  {[...CATEGORIES, ...ACTIVE_CATS].map((c) => (
                    <button type="button" key={c.id} className={`chip chip-sm ${f.sports.includes(c.id) ? 'on' : ''}`} onClick={() => toggleSport(c.id)}>
                      <span>{c.emoji}</span>{c.name}
                    </button>
                  ))}
                </div>
              </div>
              {!biz && (
                <div className="field">
                  <label htmlFor="rf">Dəvət kodu <span className="dim">(varsa, +25 coin)</span></label>
                  <div className="input-icon"><Gift /><input id="rf" className="input" value={f.ref} onChange={set('ref')} placeholder="M10-0001" /></div>
                </div>
              )}
              <label className="check au-terms">
                <input type="checkbox" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} />
                <span className="small muted">İstifadə qaydaları və məxfilik siyasəti ilə razıyam. Fair-play prinsiplərinə əməl edəcəm.</span>
              </label>
              <div className="au-bonus"><Sparkles /><span className="small">Qeydiyyat bonusu: <b className="neon">+100 MEYD10 Coin</b></span></div>
            </motion.div>
          )}
        </AnimatePresence>

        <ErrorLine err={err} />
        <div className="row" style={{ gap: 10 }}>
          {step === 1 && <button type="button" className="btn btn-dark btn-lg" onClick={() => { setErr(''); setStep(0); }} aria-label="Geri"><ArrowLeft /></button>}
          <button className="btn btn-primary btn-lg au-submit grow" disabled={busy}>
            {busy ? <span className="spinner" /> : step === 0 ? <>Davam et <ArrowRight /></> : <>Hesab yarat <Check /></>}
          </button>
        </div>
      </form>

      <p className="small muted au-switch">Artıq hesabın var? <Link href={`/giris${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="neon hover-neon"><b>Daxil ol</b></Link></p>
    </AuthShell>
  );
}
