'use client';
// Əlaqə səhifəsi + paylaşılan FAQ akkordeonu.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Plus, Instagram, Youtube, Facebook, Clock, CheckCircle2 } from 'lucide-react';
import { Field } from '../ui';
import { Reveal, Stagger, Item } from '../motion';
import MapView from '../site/MapView';
import { useApp, useRun } from '../providers';
import { api } from '../lib/api';

const EASE = [0.22, 1, 0.36, 1];

export function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map(([q, a], i) => (
        <div key={q} className={`faq-i ${open === i ? 'on' : ''}`}>
          <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span>{q}</span>
            <motion.span className="faq-ic" animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.3 }}><Plus /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} style={{ overflow: 'hidden' }}>
                <p className="faq-a">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

const FAQ = [
  ['MEYD10-dan istifadə pulsuzdur?', 'Bəli. Qeydiyyat, elan yaratmaq, müraciət etmək, arena rezervasiyası və turnir qeydiyyatı pulsuzdur. Premium yalnız əlavə üstünlüklər verir.'],
  ['Rəqibim oyuna gəlməsə nə edim?', 'Profilindən "Şikayət et" düyməsi ilə moderasiyaya bildir. Təkrarlanan pozuntularda hesab bloklanır.'],
  ['Arena rezervasiyasını necə ləğv edim?', 'Şəxsi kabinet → Rezervasiyalar bölməsindən istənilən vaxt pulsuz ləğv edə bilərsən.'],
  ['Biznesimi necə əlavə edim?', 'Qeydiyyatda "Biznes" hesab növünü seç, sonra Business panelindən obyektini, şəkil və videolarını əlavə et.'],
  ['MEYD10 Coin nədir?', 'Platformada aktivlik üçün qazandığın virtual valyutadır. Premium almaq, elan və obyektləri önə çıxarmaq üçün istifadə olunur.'],
];

export default function Contact() {
  const { user } = useApp();
  const [run, busy] = useRun();
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', subject: 'Ümumi sual', message: '' });
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    run('c', () => api('/contact', { method: 'POST', body: f }), { refresh: false, onOk: () => setSent(true) });
  };
  const info = [
    [Mail, 'E-mail', 'info@meyd10.az', 'mailto:info@meyd10.az'],
    [Phone, 'Telefon', '+994 50 101 00 10', 'tel:+994501010010'],
    [MapPin, 'Ofis', 'Bakı, Nizami küç. 10', null],
    [Clock, 'İş saatları', 'Hər gün 09:00 – 23:00', null],
  ];

  return (
    <section className="section-sm">
      <div className="wrap ct-grid">
        <Reveal className="card ct-form">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div key="ok" className="ct-ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }}>
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}><CheckCircle2 /></motion.span>
                <h3>Mesajın çatdı!</h3>
                <p className="muted">Komandamız 24 saat ərzində {f.email} ünvanına cavab yazacaq.</p>
                <button className="btn btn-ghost btn-sm" onClick={() => { setSent(false); setF((o) => ({ ...o, message: '' })); }}>Yeni mesaj</button>
              </motion.div>
            ) : (
              <motion.form key="f" onSubmit={submit} className="stack" style={{ gap: 18 }} exit={{ opacity: 0 }}>
                <div>
                  <h2 className="h-sm">Bizə yaz</h2>
                  <p className="muted small" style={{ marginTop: 6 }}>Sual, təklif, əməkdaşlıq və ya texniki problem — hər mesajı oxuyuruq.</p>
                </div>
                <div className="grid g2 resp-2">
                  <Field label="Adın"><input className="input" value={f.name} onChange={set('name')} required maxLength={80} /></Field>
                  <Field label="E-mail"><input className="input" type="email" value={f.email} onChange={set('email')} required maxLength={120} /></Field>
                </div>
                <Field label="Mövzu">
                  <div className="row-wrap">
                    {['Ümumi sual', 'Əməkdaşlıq', 'Texniki problem', 'Biznes / reklam', 'Təklif'].map((s) => (
                      <button key={s} type="button" className={`chip chip-sm ${f.subject === s ? 'on' : ''}`} onClick={() => setF((o) => ({ ...o, subject: s }))}>{s}</button>
                    ))}
                  </div>
                </Field>
                <Field label="Mesaj" hint={`${f.message.length}/2000`}>
                  <textarea className="textarea" rows={6} value={f.message} onChange={set('message')} required minLength={10} maxLength={2000} placeholder="Mesajını yaz..." />
                </Field>
                <button className="btn btn-primary btn-lg" disabled={busy === 'c'}><Send />Göndər</button>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>

        <div className="stack" style={{ gap: 16 }}>
          <Stagger className="ct-info">
            {info.map(([I, k, v, href]) => {
              const inner = <><span className="ld-fi"><I /></span><div><span className="tiny dim upper">{k}</span><b>{v}</b></div></>;
              return <Item key={k}>{href ? <a href={href} className="cx-i">{inner}</a> : <div className="cx-i">{inner}</div>}</Item>;
            })}
          </Stagger>
          <Reveal className="row" style={{ gap: 10 }}>
            {[Instagram, Youtube, Facebook].map((I, i) => <a key={i} href="#" className="icon-btn" aria-label="Sosial şəbəkə"><I /></a>)}
            <span className="small muted" style={{ marginLeft: 6 }}>@meyd10.az</span>
          </Reveal>
          <Reveal><MapView points={[{ id: 1, lat: 40.3777, lng: 49.8442, title: 'MEYD10 ofis', emoji: '⚡', href: '#' }]} single height={280} /></Reveal>
        </div>
      </div>

      <div className="wrap" style={{ marginTop: 'clamp(60px, 8vw, 110px)' }}>
        <div className="faq-grid">
          <div>
            <Reveal><span className="eyebrow">FAQ</span></Reveal>
            <Reveal delay={0.1}><h2 style={{ marginTop: 14 }}>Tez-tez verilən <span className="neon">suallar</span></h2></Reveal>
          </div>
          <Reveal delay={0.15}><Faq items={FAQ} /></Reveal>
        </div>
      </div>
    </section>
  );
}
