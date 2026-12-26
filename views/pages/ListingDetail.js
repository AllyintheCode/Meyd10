'use client';
// Elan detalları: müraciət, müraciətlərin idarəsi (sahib), nəticə, önə çıxarma, xəritə, oxşar elanlar.
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  CalendarDays, Clock, MapPin, Wallet, Users, Gauge, Swords, Baby, Zap, Trophy, MessageCircle, Send, Check, X,
  Trash2, Lock, Unlock, Share2, ArrowLeft, UserRound, Undo2,
} from 'lucide-react';
import { Avatar, PremiumBadge, StatusBadge, Modal, Field, Empty } from '../ui';
import { ListingCard, ArenaCard } from '../cards';
import { Reveal, Stagger, Item } from '../motion';
import MapView from '../site/MapView';
import ReportButton from '../site/ReportButton';
import { useApp, useRun, useRequireAuth } from '../providers';
import { api } from '../lib/api';
import { niceDate, timeAgo, shortDate } from '@/lib/util';
import { typeName, BOOST_COST } from '@/lib/constants';

const EASE = [0.22, 1, 0.36, 1];

export default function ListingDetail({ listing: l, owner, applications, arena, similar, isOwner }) {
  const { user, toast } = useApp();
  const router = useRouter();
  const [run, busy] = useRun();
  const need = useRequireAuth();
  const [applyOpen, setApplyOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [resOpen, setResOpen] = useState(false);
  const [winners, setWinners] = useState([]);
  const [delOpen, setDelOpen] = useState(false);

  const left = Math.max(0, l.slots - l.count);
  const pct = Math.min(100, (l.count / l.slots) * 100);
  const finished = l.status === 'finished';
  const players = [l.owner, ...l.participantsInfo].filter(Boolean);
  const my = l.myApplication;
  const pending = applications.filter((a) => a.status === 'pending');

  const apply = (e) => {
    e.preventDefault();
    run('apply', () => api(`/listings/${l.id}/apply`, { method: 'POST', body: { message: msg } }), {
      ok: 'Müraciətin göndərildi! Təşkilatçı cavab verən kimi bildiriş alacaqsan.', onOk: () => { setApplyOpen(false); setMsg(''); },
    });
  };
  const decide = (id, status) => run(`app-${id}`, () => api(`/applications/${id}`, { method: 'PATCH', body: { status } }), { ok: status === 'accepted' ? 'Oyunçu qəbul edildi ✅' : 'Müraciət rədd edildi' });
  const withdraw = () => run('withdraw', () => api(`/applications/${my.id}`, { method: 'DELETE' }), { ok: 'Müraciət geri götürüldü' });
  const boost = () => run('boost', () => api(`/listings/${l.id}/boost`, { method: 'POST' }), { ok: `Elan önə çıxarıldı ⚡ (−${BOOST_COST} coin)` });
  const toggle = () => run('toggle', () => api(`/listings/${l.id}`, { method: 'PATCH', body: { status: l.status === 'closed' ? 'open' : 'closed' } }), { ok: l.status === 'closed' ? 'Elan yenidən açıldı' : 'Elan bağlandı' });
  const remove = () => run('del', () => api(`/listings/${l.id}`, { method: 'DELETE' }), { ok: 'Elan silindi', refresh: false, onOk: () => router.push('/kabinet?tab=elanlar') });
  const result = () => run('res', () => api(`/listings/${l.id}/result`, { method: 'POST', body: { winners } }), { ok: 'Nəticə qeyd olundu! Reytinq və coinlər paylandı 🏆', onOk: () => setResOpen(false) });
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: l.title, url });
      else { await navigator.clipboard.writeText(url); toast('Link kopyalandı'); }
    } catch {}
  };

  const facts = [
    [Swords, 'Elan növü', typeName(l.type)], [Users, 'Format', l.format], [Gauge, 'Səviyyə', l.level], [Baby, 'Yaş qrupu', l.ageGroup],
    [UserRound, 'Oyunçu sayı', `${l.slots} nəfər`], [Wallet, 'Qiymət', l.price ? `${l.price} ₼ / nəfər` : 'Pulsuz'],
  ];

  return (
    <>
      <section className="ld-hero">
        <motion.div className="ld-bg" initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease: EASE }}>
          <img src={l.image} alt="" />
        </motion.div>
        <div className="ld-shade" />
        <div className="wrap ld-in">
          <Link href="/reqibtap" className="link-arrow small ld-back"><ArrowLeft />RəqibTap</Link>
          <motion.div className="row-wrap" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}>
            <span className="badge b-glass">{l.catEmoji} {l.catName}</span>
            <span className="badge b-glass">{typeName(l.type)}</span>
            <StatusBadge status={l.status} />
            {l.boosted && <span className="badge b-solid"><Zap />Önə çıxan</span>}
          </motion.div>
          <motion.h1 className="ld-title" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.3 }}>{l.title}</motion.h1>
          <motion.div className="ld-facts" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}>
            <span><CalendarDays /><b suppressHydrationWarning>{niceDate(l.date)}</b></span>
            <span><Clock /><b>{l.time}</b></span>
            <span><MapPin /><b>{l.areaName}</b></span>
            <span><Wallet /><b>{l.price ? `${l.price} ₼` : 'Pulsuz'}</b></span>
          </motion.div>
        </div>
      </section>

      <section className="section-sm">
        <div className="wrap dt-grid">
          <div className="ld-main stack" style={{ gap: 22 }}>
            <Reveal className="card card-pad">
              <h3 className="ld-h">Haqqında</h3>
              <p className="muted" style={{ whiteSpace: 'pre-line' }}>{l.description || 'Təşkilatçı əlavə məlumat yazmayıb.'}</p>
              {l.address && <div className="pill-note" style={{ marginTop: 18 }}><MapPin style={{ width: 15 }} />{l.address}</div>}
            </Reveal>

            <Stagger className="ld-dl">
              {facts.map(([I, k, v]) => (
                <Item key={k} className="ld-fact"><span className="ld-fi"><I /></span><div><span className="tiny dim upper">{k}</span><b>{v}</b></div></Item>
              ))}
            </Stagger>

            <Reveal className="card card-pad">
              <div className="row between" style={{ marginBottom: 18 }}>
                <h3 className="ld-h" style={{ margin: 0 }}>İştirakçılar</h3>
                <span className="small muted"><b className="neon">{l.count}</b> / {l.slots}</span>
              </div>
              <div className="ld-players">
                {players.map((p, i) => (
                  <Link key={p.id} href={`/profil/${p.id}`} className="ld-pl">
                    <Avatar user={p} size={52} ring={i === 0} />
                    <b className="clamp-2">{p.name.split(' ')[0]}</b>
                    <span className="tiny dim">{i === 0 ? 'Təşkilatçı' : `${p.rating} xal`}</span>
                  </Link>
                ))}
                {Array.from({ length: Math.max(0, (l.filled || 0) - 1) }).map((_, i) => (
                  <div key={`f${i}`} className="ld-pl"><span className="ld-ghost on">+</span><b>Qonaq</b><span className="tiny dim">Komandada</span></div>
                ))}
                {Array.from({ length: Math.min(left, 8) }).map((_, i) => (
                  <div key={`e${i}`} className="ld-pl"><span className="ld-ghost">?</span><b className="dim">Boş yer</b><span className="tiny dim">Səni gözləyir</span></div>
                ))}
              </div>
            </Reveal>

            {isOwner && (
              <Reveal className="card card-pad ld-apps">
                <div className="row between" style={{ marginBottom: 16 }}>
                  <h3 className="ld-h" style={{ margin: 0 }}>Müraciətlər</h3>
                  {pending.length > 0 && <span className="badge b-amber">{pending.length} gözləyir</span>}
                </div>
                {applications.length === 0 ? (
                  <p className="muted small">Hələ müraciət yoxdur. Elanı paylaş və ya önə çıxar ki, daha çox oyunçu görsün.</p>
                ) : (
                  <div className="stack" style={{ gap: 10 }}>
                    {applications.map((a) => (
                      <motion.div layout key={a.id} className={`ap-row ${a.status}`}>
                        <Link href={`/profil/${a.user?.id}`}><Avatar user={a.user} size={44} /></Link>
                        <div className="grow">
                          <div className="row" style={{ gap: 8 }}><b>{a.user?.name}</b><PremiumBadge plan={a.user?.premium} /><span className="tiny dim">{a.user?.rating} xal · {a.user?.level}</span></div>
                          {a.message && <p className="small muted" style={{ marginTop: 4 }}>“{a.message}”</p>}
                          <span className="tiny dim" suppressHydrationWarning>{timeAgo(a.createdAt)}</span>
                        </div>
                        {a.status === 'pending' && !finished ? (
                          <div className="row" style={{ gap: 8 }}>
                            <button className="btn btn-xs btn-primary" disabled={busy === `app-${a.id}`} onClick={() => decide(a.id, 'accepted')}><Check />Qəbul</button>
                            <button className="btn btn-xs btn-danger" disabled={busy === `app-${a.id}`} onClick={() => decide(a.id, 'rejected')}><X /></button>
                          </div>
                        ) : (
                          <div className="row" style={{ gap: 8 }}>
                            <StatusBadge status={a.status} />
                            {a.status === 'accepted' && !finished && <button className="btn btn-xs btn-ghost" onClick={() => decide(a.id, 'rejected')} title="Çıxar"><X /></button>}
                          </div>
                        )}
                        <Link href={`/mesajlar?to=${a.user?.id}`} className="icon-btn" aria-label="Mesaj yaz"><MessageCircle /></Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Reveal>
            )}

            {finished && l.result && (
              <Reveal className="card card-pad ld-result">
                <h3 className="ld-h"><Trophy style={{ color: 'var(--gold)' }} />Nəticə</h3>
                <div className="row-wrap" style={{ gap: 14 }}>
                  {players.map((p) => {
                    const won = l.result.winners.includes(p.id);
                    return (
                      <div key={p.id} className={`res-p ${won ? 'w' : ''}`}>
                        <Avatar user={p} size={40} />
                        <div><b>{p.name}</b><span className="tiny">{won ? '🏆 Qalib · +25 xal' : 'İştirak · −10 xal'}</span></div>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            )}

            {l.lat && (
              <Reveal className="card ld-map">
                <div className="card-pad row between"><h3 className="ld-h" style={{ margin: 0 }}>Məkan</h3><span className="small muted">{l.address || l.areaName}</span></div>
                <MapView points={[{ id: l.id, lat: l.lat, lng: l.lng, title: l.title, emoji: l.catEmoji, href: '#' }]} single height={320} />
              </Reveal>
            )}

            {arena && (
              <Reveal>
                <h3 className="ld-h">Oyun bu arenada keçirilir</h3>
                <div style={{ maxWidth: 460 }}><ArenaCard a={arena} /></div>
              </Reveal>
            )}
          </div>

          <aside className="ld-side">
            <motion.div className="card ld-act" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}>
              <div className="ld-when">
                <div><span className="tiny dim upper">Tarix</span><b suppressHydrationWarning>{niceDate(l.date)}</b><span className="tiny muted">{shortDate(l.date)}</span></div>
                <div className="ld-time f-head">{l.time}</div>
              </div>
              <div className="lc-slots" style={{ margin: '18px 0 20px' }}>
                <div className="row between small"><span><b>{l.count}</b>/{l.slots} oyunçu</span><span className={left <= 1 ? 'neon' : 'muted'}>{l.status === 'full' ? 'Dolub' : `${left} yer qalıb`}</span></div>
                <div className="bar" style={{ height: 8 }}><motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: EASE, delay: 0.5 }} /></div>
              </div>

              {finished ? (
                <div className="pill-note" style={{ width: '100%', justifyContent: 'center' }}><Trophy style={{ width: 16 }} />Oyun başa çatıb</div>
              ) : isOwner ? (
                <div className="stack" style={{ gap: 10 }}>
                  <button className="btn btn-primary btn-block" onClick={() => { setWinners([]); setResOpen(true); }} disabled={!l.participants.length}><Trophy />Nəticəni qeyd et</button>
                  {!l.featured && <button className="btn btn-ghost btn-block" disabled={busy === 'boost'} onClick={boost}><Zap />Önə çıxar · {BOOST_COST} coin</button>}
                  <div className="row" style={{ gap: 10 }}>
                    <button className="btn btn-dark grow" disabled={busy === 'toggle'} onClick={toggle}>{l.status === 'closed' ? <><Unlock />Aç</> : <><Lock />Bağla</>}</button>
                    <button className="btn btn-danger grow" onClick={() => setDelOpen(true)}><Trash2 />Sil</button>
                  </div>
                  {!l.participants.length && <span className="tiny dim" style={{ textAlign: 'center' }}>Nəticə üçün ən azı 1 oyunçunu qəbul et</span>}
                </div>
              ) : my ? (
                <div className="stack" style={{ gap: 10 }}>
                  <div className="row between"><span className="small muted">Müraciətin</span><StatusBadge status={my.status} /></div>
                  {my.status === 'accepted' && <Link href={`/mesajlar?to=${l.userId}`} className="btn btn-primary btn-block"><MessageCircle />Təşkilatçıya yaz</Link>}
                  {my.status === 'rejected' ? (
                    <p className="tiny dim">Təəssüf ki, bu dəfə alınmadı. Oxşar elanlara bax 👇</p>
                  ) : (
                    <button className="btn btn-ghost btn-block" disabled={busy === 'withdraw'} onClick={withdraw}><Undo2 />Müraciəti geri götür</button>
                  )}
                </div>
              ) : l.status === 'open' ? (
                <button className="btn btn-primary btn-lg btn-block" onClick={() => need() && setApplyOpen(true)}><Send />Müraciət et</button>
              ) : (
                <button className="btn btn-dark btn-block" disabled>{l.status === 'full' ? 'Yerlər dolub' : 'Elan bağlıdır'}</button>
              )}

              <div className="row" style={{ gap: 10, marginTop: 12 }}>
                <button className="btn btn-ghost btn-sm grow" onClick={share}><Share2 />Paylaş</button>
                {!isOwner && <ReportButton targetType="listing" targetId={l.id} className="btn btn-ghost btn-sm grow" label="Şikayət" />}
              </div>
            </motion.div>

            {owner && (
              <motion.div className="card card-pad ld-owner" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}>
                <span className="tiny dim upper">Təşkilatçı</span>
                <div className="row" style={{ margin: '12px 0 16px' }}>
                  <Avatar user={owner} size={56} ring />
                  <div className="grow">
                    <div className="row" style={{ gap: 6 }}><b>{owner.name}</b><PremiumBadge plan={owner.premium} /></div>
                    <span className="tiny muted">{owner.level} · {owner.areaName}</span>
                  </div>
                </div>
                <div className="ld-ostats">
                  <div><b className="neon">{owner.stats?.rating}</b><span>Reytinq</span></div>
                  <div><b>{owner.stats?.played}</b><span>Oyun</span></div>
                  <div><b>{owner.stats?.wins}</b><span>Qələbə</span></div>
                </div>
                <div className="row" style={{ gap: 10, marginTop: 16 }}>
                  <Link href={`/profil/${owner.id}`} className="btn btn-dark btn-sm grow">Profil</Link>
                  {user?.id !== owner.id && <Link href={`/mesajlar?to=${owner.id}`} className="btn btn-ghost btn-sm grow"><MessageCircle />Yaz</Link>}
                </div>
              </motion.div>
            )}
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section-sm" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="row between" style={{ marginBottom: 24 }}>
              <h2 className="h-sm">Oxşar elanlar</h2>
              <Link href={`/reqibtap?cat=${l.cat}`} className="link-arrow small">Hamısı</Link>
            </div>
            <Stagger className="grid g3 resp-3">{similar.map((s) => <Item key={s.id}><ListingCard l={s} /></Item>)}</Stagger>
          </div>
        </section>
      )}

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title="Müraciət et" subtitle={`${l.title} · ${niceDate(l.date)} ${l.time}`}>
        <form onSubmit={apply} className="stack" style={{ gap: 16 }}>
          <Field label="Təşkilatçıya mesaj" hint="Səviyyən, mövqeyin, təcrübən — qısa yaz.">
            <textarea className="textarea" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={300} placeholder="Salam! Orta səviyyədə oynayıram, vaxtında gələcəm." autoFocus />
          </Field>
          <button className="btn btn-primary btn-block" disabled={busy === 'apply'}><Send />Göndər</button>
        </form>
      </Modal>

      <Modal open={resOpen} onClose={() => setResOpen(false)} title="Nəticəni qeyd et" subtitle="Qalibləri seç. Qaliblər +25 reytinq və +50 coin, digərləri +10 coin qazanır.">
        <div className="stack" style={{ gap: 10 }}>
          {players.map((p) => {
            const on = winners.includes(p.id);
            return (
              <button key={p.id} type="button" className={`win-opt ${on ? 'on' : ''}`} onClick={() => setWinners((w) => (on ? w.filter((x) => x !== p.id) : [...w, p.id]))}>
                <Avatar user={p} size={40} />
                <b className="grow" style={{ textAlign: 'left' }}>{p.name}</b>
                <span className="win-chk">{on ? <Trophy /> : null}</span>
              </button>
            );
          })}
          <button className="btn btn-primary btn-block" style={{ marginTop: 8 }} disabled={!winners.length || winners.length === players.length || busy === 'res'} onClick={result}><Trophy />Təsdiqlə</button>
        </div>
      </Modal>

      <Modal open={delOpen} onClose={() => setDelOpen(false)} title="Elanı silmək?" subtitle="Bütün müraciətlər də silinəcək və iştirakçılara bildiriş gedəcək. Bu əməliyyat geri qaytarılmır.">
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-dark grow" onClick={() => setDelOpen(false)}>İmtina</button>
          <button className="btn btn-danger grow" disabled={busy === 'del'} onClick={remove}><Trash2 />Bəli, sil</button>
        </div>
      </Modal>
    </>
  );
}

export function ListingNotFound() {
  return (
    <section className="section">
      <div className="wrap"><Empty icon="🫥" title="Elan tapılmadı" text="Bu elan silinib və ya mövcud deyil."><Link href="/reqibtap" className="btn btn-primary btn-sm">RəqibTap-a qayıt</Link></Empty></div>
    </section>
  );
}
