'use client';
// Premium planları: coin ilə (demo rejimində həm də simulyasiya olunan kartla) aktivləşdirmə, müqayisə cədvəli, FAQ.
// card=false olanda (real rejim, ödəniş şlüzü hələ yoxdur) yalnız coin ilə ödəniş göstərilir.
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Crown, Star, Swords, Coins, CreditCard, Zap, ShieldCheck, Sparkles } from 'lucide-react';
import { Modal, Seg } from '../ui';
import { Reveal, Stagger, Item, Tilt } from '../motion';
import { useApp, useRun, useRequireAuth } from '../providers';
import { api } from '../lib/api';
import { PLANS } from '@/lib/constants';
import { shortDate, num } from '@/lib/util';
import { Faq } from './Contact';

const EASE = [0.22, 1, 0.36, 1];
const ICON = { free: Swords, pro: Star, elite: Crown };
const COMPARE = [
  ['Aktiv elan sayı', '5', 'Limitsiz', 'Limitsiz'],
  ['Axtarışda prioritet', false, true, true],
  ['Elanlar həmişə önə çıxır', false, false, true],
  ['Profil nişanı', false, 'PRO', 'ELITE'],
  ['Coin bonusları', 'x1', 'x2', 'x2'],
  ['Rezervasiya endirimi', false, '10%', '10%'],
  ['Turnirlərdə erkən qeydiyyat', false, false, true],
  ['Aylıq bonus coin', false, false, '+500'],
  ['Şəxsi menecer', false, false, true],
];

export default function Premium({ card = false }) {
  const { user, setUser } = useApp();
  const need = useRequireAuth();
  const [run, busy] = useRun();
  const [plan, setPlan] = useState(null);
  const [method, setMethod] = useState('coin');

  const open = (p) => { if (!need()) return; setMethod(card && (user?.coins || 0) < p.coin ? 'card' : 'coin'); setPlan(p); };
  const buy = () => run('buy', () => api('/premium', { method: 'POST', body: { plan: plan.id, method } }), {
    ok: `MEYD10 ${plan.name} aktivləşdi! ⚡`, onOk: (r) => { setUser(r.user); setPlan(null); },
  });
  const enough = plan && (user?.coins || 0) >= plan.coin;

  return (
    <>
      <section className="section-sm" style={{ paddingTop: 30 }}>
        <div className="wrap">
          {user?.premium && (
            <Reveal className="pr-active">
              <Sparkles />
              <div className="grow"><b>Sən MEYD10 {user.premium === 'elite' ? 'Elite' : 'Pro'} üzvüsən</b><span className="small muted"> · {shortDate(user.premiumUntil)} tarixinədək aktivdir. Yeniləsən, müddət üstünə gələcək.</span></div>
            </Reveal>
          )}
          <Stagger className="pr-grid">
            {PLANS.map((p) => {
              const I = ICON[p.id];
              const current = (user?.premium || 'free') === p.id;
              return (
                <Item key={p.id}>
                  <Tilt className={`pr-card ${p.popular ? 'pop' : ''} pr-${p.id}`} max={5}>
                    {p.popular && <span className="pr-flag">Ən populyar</span>}
                    <div className="row" style={{ gap: 10 }}><span className="pr-ic"><I /></span><b className="f-head" style={{ fontSize: 24 }}>{p.name}</b></div>
                    <p className="small muted">{p.tagline}</p>
                    <div className="pr-price">
                      {card || !p.coin
                        ? <><b className="f-head">{p.price ? p.price.toFixed(2) : '0'}</b><span>₼ / ay</span></>
                        : <><b className="f-head">{num(p.coin)}</b><span>coin / ay</span></>}
                    </div>
                    {p.coin > 0 && (card
                      ? <span className="pr-coin"><Coins />və ya {num(p.coin)} coin</span>
                      : <span className="pr-coin"><CreditCard />Kartla ödəniş ({p.price.toFixed(2)} ₼) tezliklə</span>)}
                    <ul className="pr-feats">
                      {p.features.map((f) => <li key={f}><Check />{f}</li>)}
                    </ul>
                    {p.id === 'free' ? (
                      <Link href={user ? '/reqibtap' : '/qeydiyyat'} className="btn btn-ghost btn-block">{user ? 'Pulsuz plandasan' : 'Pulsuz başla'}</Link>
                    ) : (
                      <button className={`btn btn-block ${p.popular ? 'btn-primary' : 'btn-white'}`} onClick={() => open(p)}>
                        {current ? 'Uzat · +30 gün' : `${p.name}-a keç`}
                      </button>
                    )}
                  </Tilt>
                </Item>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal><h2 className="h-sm" style={{ marginBottom: 24 }}>Planları müqayisə et</h2></Reveal>
          <Reveal className="table-wrap">
            <table className="table pr-table">
              <thead><tr><th>Üstünlük</th><th>Start</th><th className="neon">Pro</th><th style={{ color: 'var(--gold)' }}>Elite</th></tr></thead>
              <tbody>
                {COMPARE.map(([k, ...v]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    {v.map((x, i) => <td key={i}>{x === true ? <Check className="pr-y" /> : x === false ? <X className="pr-n" /> : <b>{x}</b>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="wrap faq-grid">
          <div>
            <Reveal><span className="eyebrow">Suallar</span></Reveal>
            <Reveal delay={0.1}><h2 style={{ marginTop: 14 }}>Premium <span className="neon">haqqında</span></h2></Reveal>
            <Reveal delay={0.2}><p className="muted" style={{ marginTop: 16, maxWidth: 380 }}>Coinlərini kabinetdəki tapşırıqları yerinə yetirərək qazana bilərsən. <Link href="/kabinet?tab=coin" className="neon">Tapşırıqlara bax →</Link></p></Reveal>
          </div>
          <Reveal delay={0.15}>
            <Faq items={[
              ['Abunəlik avtomatik yenilənir?', 'Xeyr. Hər alış 30 gün qüvvədədir. Müddət bitəndə hesabın avtomatik pulsuz plana keçir.'],
              ['Coinlə ödəniş necə işləyir?', 'Balansındakı coin dərhal çıxılır və plan aktivləşir. Coinləri oyunlar, qələbələr, turnirlər və dəvətlər üçün qazanırsan.'],
              card
                ? ['Kartla ödəniş təhlükəsizdir?', 'Bu demo versiyada kart ödənişi simulyasiya olunur — heç bir kart məlumatı soruşulmur və saxlanılmır. Real versiyada bank ödəniş şlüzü qoşulacaq.']
                : ['Kartla ödəmək olar?', 'Kartla ödəniş tezliklə əlavə olunacaq. Hələlik Premium-u qazandığın coinlərlə aktivləşdirə bilərsən — heç bir kart məlumatı soruşulmur.'],
              ['Planı dəyişə bilərəm?', 'Bəli, istənilən vaxt Pro-dan Elite-a keçə bilərsən. Yeni plan 30 gün əlavə edilir.'],
            ]} />
          </Reveal>
        </div>
      </section>

      <Modal open={!!plan} onClose={() => setPlan(null)} title={plan ? `MEYD10 ${plan.name}` : ''} subtitle="30 günlük üzvlük">
        {plan && (
          <div className="stack" style={{ gap: 18 }}>
            {card && <Seg options={[['coin', 'MEYD10 Coin'], ['card', 'Bank kartı']]} value={method} onChange={setMethod} />}
            {method === 'coin' ? (
              <div className="pr-sum">
                <div className="row between"><span className="muted">Balans</span><b>{num(user?.coins)} coin</b></div>
                <div className="row between"><span className="muted">Qiymət</span><b>−{num(plan.coin)} coin</b></div>
                <div className="divider" style={{ margin: '4px 0' }} />
                <div className="row between"><span>Qalıq</span><b className={enough ? 'neon' : ''} style={!enough ? { color: 'var(--red)' } : undefined}>{num((user?.coins || 0) - plan.coin)} coin</b></div>
                {!enough && <p className="tiny" style={{ color: 'var(--red)' }}>Kifayət qədər coin yoxdur. Tapşırıqları yerinə yetir{card ? ' və ya kartla ödə' : ' — coin qazandıqca aktivləşdirə bilərsən'}.</p>}
              </div>
            ) : (
              <motion.div className="pr-cardmock" initial={{ rotateX: 20, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.6, ease: EASE }}>
                <div className="row between"><b className="f-head">MEYD<span className="neon">10</span></b><CreditCard /></div>
                <span className="mono pr-cn">•••• •••• •••• 2026</span>
                <div className="row between tiny"><span>DEMO ÖDƏNİŞ</span><b className="f-head" style={{ fontSize: 18 }}>{plan.price.toFixed(2)} ₼</b></div>
              </motion.div>
            )}
            {method === 'card' && <p className="tiny dim row" style={{ gap: 6 }}><ShieldCheck style={{ width: 14 }} />Demo rejim: real ödəniş alınmır, kart məlumatı tələb olunmur.</p>}
            <button className="btn btn-primary btn-lg btn-block" disabled={busy === 'buy' || (method === 'coin' && !enough)} onClick={buy}>
              <Zap />{method === 'coin' ? `${num(plan.coin)} coin ilə aktivləşdir` : `${plan.price.toFixed(2)} ₼ ödə`}
            </button>
            {plan.id === 'elite' && <p className="tiny neon" style={{ textAlign: 'center' }}>🎁 Elite ilə dərhal +500 bonus coin</p>}
          </div>
        )}
      </Modal>
    </>
  );
}

