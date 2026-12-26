'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageCircle, MapPin, Target, Clock, Trophy, Settings, Lock, Star, GraduationCap } from 'lucide-react';
import { Avatar, PremiumBadge, Empty } from '../ui';
import { ListingCard, TournamentCard } from '../cards';
import { CountUp, Reveal, Stagger, Item } from '../motion';
import ReportButton from '../site/ReportButton';
import { useApp } from '../providers';
import { catById } from '@/lib/constants';
import { shortDate, timeAgo, niceDate } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];

export default function Profile({ data }) {
  const { user: viewer } = useApp();
  const u = data.user;
  const s = u.stats || {};
  const total = (s.wins || 0) + (s.losses || 0);
  const wr = total ? Math.round((s.wins / total) * 100) : 0;
  const me = viewer?.id === u.id;
  const cover = catById(u.sports?.[0] || 'futbol').img;
  const online = u.lastSeen && Date.now() - new Date(u.lastSeen).getTime() < 5 * 60000;

  return (
    <>
      <section className="pf-hero">
        <motion.img className="pf-cover" src={cover} alt="" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: EASE }} />
        <div className="pf-shade" />
        <div className="wrap pf-in">
          <motion.div className="pf-av" initial={{ scale: 0.6, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 0.9, ease: EASE }}>
            <Avatar user={u} size={150} ring />
            {online && <span className="pf-online" title="Onlayn" />}
          </motion.div>
          <motion.div className="pf-id" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}>
            <div className="row-wrap" style={{ gap: 10 }}>
              {data.rank > 0 && <span className="badge b-neon"><Trophy />#{data.rank} reytinqdə</span>}
              {u.role === 'business' && <span className="badge">Biznes</span>}
              {u.coach && <span className="badge b-violet"><GraduationCap />Məşqçi</span>}
            </div>
            <h1 className="pf-name">{u.name} <PremiumBadge plan={u.premium} /></h1>
            <div className="row-wrap muted small" style={{ gap: 16 }}>
              <span className="row" style={{ gap: 6 }}><Target style={{ width: 15 }} />{u.level}</span>
              <span className="row" style={{ gap: 6 }}><MapPin style={{ width: 15 }} />{u.city}, {u.areaName}</span>
              <span className="row" style={{ gap: 6 }} suppressHydrationWarning><Clock style={{ width: 15 }} />{online ? 'İndi onlayn' : u.lastSeen ? `Son aktivlik: ${timeAgo(u.lastSeen)}` : `Üzv: ${shortDate(u.createdAt)}`}</span>
            </div>
            {u.bio && <p className="pf-bio">{u.bio}</p>}
          </motion.div>
          <motion.div className="pf-act" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}>
            {me ? (
              <Link href="/kabinet?tab=ayarlar" className="btn btn-primary"><Settings />Profili redaktə et</Link>
            ) : (
              <>
                <Link href={`/mesajlar?to=${u.id}`} className="btn btn-primary"><MessageCircle />Mesaj yaz</Link>
                <ReportButton targetType="user" targetId={u.id} label="Şikayət et" className="btn btn-ghost btn-sm" />
              </>
            )}
          </motion.div>
        </div>
      </section>

      <section className="section-sm" style={{ paddingTop: 10 }}>
        <div className="wrap stack" style={{ gap: 28 }}>
          <Stagger className="pf-stats">
            {[
              ['Reytinq', s.rating || 0, '', 'xal'],
              ['Oyun', s.played || 0, '', 'oynanılıb'],
              ['Qələbə', s.wins || 0, '', `${s.losses || 0} məğlubiyyət`],
              ['Qələbə faizi', wr, '%', total ? `${total} nəticəli oyun` : 'hələ nəticə yoxdur'],
            ].map(([k, v, suf, sub]) => (
              <Item key={k} className="pf-stat">
                <span className="tiny dim upper">{k}</span>
                <b className="f-head"><CountUp to={v} />{suf}</b>
                <span className="tiny muted">{sub}</span>
                {k === 'Qələbə faizi' && <div className="bar" style={{ marginTop: 8 }}><motion.i initial={{ width: 0 }} whileInView={{ width: `${wr}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} /></div>}
              </Item>
            ))}
          </Stagger>

          <div className="pf-grid">
            <div className="stack" style={{ gap: 28, minWidth: 0 }}>
              {u.coach && (
                <Reveal className="pf-coach">
                  <span className="pf-coach-ic"><GraduationCap /></span>
                  <div className="grow">
                    <span className="tiny upper neon">Məşqçi</span>
                    <b className="f-head" style={{ display: 'block', fontSize: 22, margin: '4px 0' }}>{u.coach.specialty}</b>
                    <span className="small muted">Fərdi və qrup məşqləri · Vaxt və yer razılaşma ilə</span>
                  </div>
                  <div className="pf-coach-p"><b className="f-head">{u.coach.price} ₼</b><span className="tiny muted">/ saat</span></div>
                </Reveal>
              )}

              <div>
                <h2 className="pf-h">Aktiv elanlar</h2>
                {data.listings.length ? (
                  <div className="cab-cards">{data.listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
                ) : <div className="card"><Empty icon="📣" title="Aktiv elan yoxdur" text={me ? 'Yeni elan yarat və rəqiblərini tap.' : `${u.name.split(' ')[0]} hazırda elan yerləşdirməyib.`} /></div>}
              </div>

              {data.tournaments.length > 0 && (
                <div>
                  <h2 className="pf-h">Turnirlər</h2>
                  <div className="cab-cards">{data.tournaments.map((t) => <TournamentCard key={t.id} t={t} />)}</div>
                </div>
              )}
            </div>

            <aside className="stack" style={{ gap: 20 }}>
              <div className="card card-pad">
                <h3 className="cab-h3" style={{ marginBottom: 14 }}>İdman növləri</h3>
                {u.sports?.length ? (
                  <div className="row-wrap" style={{ gap: 6 }}>
                    {u.sports.map((id) => { const c = catById(id); return <Link key={id} href={`/reqibtap?cat=${id}`} className="chip chip-sm">{c.emoji} {c.name}</Link>; })}
                  </div>
                ) : <p className="small muted">Qeyd olunmayıb.</p>}
              </div>

              <div className="card card-pad">
                <h3 className="cab-h3" style={{ marginBottom: 14 }}>Son nəticələr</h3>
                {data.results.length ? (
                  <div className="pf-res">
                    {data.results.map((r) => (
                      <Link key={r.id} href={`/reqibtap/${r.id}`} className="pf-r">
                        <span className={`pf-wl ${r.won ? 'w' : 'l'}`}>{r.won ? 'Q' : 'M'}</span>
                        <span className="grow"><b className="small clamp-1">{r.emoji} {r.title}</b><span className="tiny dim">{niceDate(r.date)}</span></span>
                      </Link>
                    ))}
                  </div>
                ) : <p className="small muted">Hələ qeydə alınmış nəticə yoxdur.</p>}
              </div>

              <div className="card card-pad">
                <div className="row between" style={{ marginBottom: 14 }}>
                  <h3 className="cab-h3">Nailiyyətlər</h3>
                  <span className="tiny muted">{data.achievements.filter((a) => a.done).length}/{data.achievements.length}</span>
                </div>
                <div className="pf-ach">
                  {data.achievements.map((a) => (
                    <span key={a.id} className={`pf-a ${a.done ? 'on' : ''}`} title={`${a.name} — ${a.desc}`}>
                      {a.done ? a.icon : <Lock />}
                    </span>
                  ))}
                </div>
              </div>

              {data.reviewsCount > 0 && (
                <div className="card card-pad row" style={{ gap: 12 }}>
                  <Star style={{ color: 'var(--gold)', fill: 'var(--gold)' }} />
                  <span className="small"><b>{data.reviewsCount}</b> arena rəyi yazıb</span>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

export function ProfileNotFound() {
  return (
    <section className="section" style={{ paddingTop: 'calc(var(--hdr) + 80px)' }}>
      <div className="wrap">
        <Empty icon="🕵️" title="İstifadəçi tapılmadı" text="Bu profil mövcud deyil və ya bloklanıb.">
          <Link href="/reytinq" className="btn btn-primary btn-sm">Reytinqə bax</Link>
        </Empty>
      </div>
    </section>
  );
}
