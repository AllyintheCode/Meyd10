'use client';
// Turnir səhifəsi: qeydiyyat (fərdi/komanda), iştirakçılar, tam cədvəl (bracket), admin idarəsi.
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, CalendarDays, MapPin, Users, Wallet, ArrowLeft, Play, UserPlus, LogOut, ScrollText, Check, Crown, Gamepad2 } from 'lucide-react';
import { Avatar, Countdown, StatusBadge, Tabs, Modal, Field, Empty } from '../ui';
import { Reveal, Stagger, Item } from '../motion';
import { useApp, useRun, useRequireAuth } from '../providers';
import { api } from '../lib/api';
import { shortDate } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const roundName = (r, total) => {
  const left = total - r;
  if (left === 1) return 'Final';
  if (left === 2) return 'Yarımfinal';
  return `1/${2 ** (left - 1)} final`;
};

export function Bracket({ t, admin, onPick }) {
  const pname = (id) => t.participants.find((p) => p.id === id)?.name;
  const rounds = t.rounds || [];
  if (!rounds.length) return <Empty icon="🗂️" title="Cədvəl hələ qurulmayıb" text="Qeydiyyat bağlandıqdan sonra püşkatma keçiriləcək." />;
  return (
    <div className="br-wrap" data-lenis-prevent>
      <div className="br">
        {rounds.map((r, ri) => (
          <div key={ri} className="br-col">
            <span className="br-h tiny upper">{roundName(ri, rounds.length)}</span>
            <div className="br-body">
              {Array.from({ length: Math.ceil(r.length / 2) }).map((_, pi) => (
                <div key={pi} className={`br-pair ${r.length === 1 ? 'single' : ''}`}>
                  {r.slice(pi * 2, pi * 2 + 2).map((m, k) => {
                    const mi = pi * 2 + k;
                    const nextDone = rounds[ri + 1]?.[mi >> 1]?.winner;
                    const can = admin && t.status === 'active' && m.a && m.b && !nextDone;
                    return (
                      <div key={mi} className="br-slot">
                        <motion.button type="button" className={`br-m ${can ? 'can' : ''} ${m.winner ? 'done' : ''}`} disabled={!can} onClick={() => can && onPick(ri, mi, m)}
                          initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: ri * 0.15 + mi * 0.04 }}>
                          {[m.a, m.b].map((pid, j) => (
                            <span key={j} className={`br-p ${m.winner && m.winner === pid ? 'w' : ''} ${m.winner && pid && m.winner !== pid ? 'l' : ''} ${!pid ? 'tbd' : ''}`}>
                              <i>{pid ? (pname(pid) || '—') : m.score === 'bye' && j === 1 ? 'bye' : 'TBD'}</i>
                              {m.winner && m.winner === pid && <Check />}
                            </span>
                          ))}
                          {m.score && m.score !== 'bye' && <span className="br-sc mono">{m.score}</span>}
                        </motion.button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="br-col br-champ">
          <span className="br-h tiny upper">Çempion</span>
          <div className="br-body">
            <div className="br-slot">
              <div className={`br-cup ${t.winner ? 'on' : ''}`}>
                <Crown />
                <b>{t.winner ? t.winner.name : '?'}</b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TournamentDetail({ tournament: t }) {
  const { user } = useApp();
  const need = useRequireAuth();
  const [run, busy] = useRun();
  const admin = user?.role === 'admin';
  const [tab, setTab] = useState(t.status === 'upcoming' ? 'info' : 'bracket');
  const [teamOpen, setTeamOpen] = useState(false);
  const [team, setTeam] = useState('');
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState('');
  const [winner, setWinner] = useState(null);
  const pct = Math.min(100, (t.count / t.size) * 100);
  const full = t.count >= t.size;

  const register = (teamName) => run('reg', () => api(`/tournaments/${t.id}/register`, { method: 'POST', body: { teamName } }), { ok: 'Qeydiyyat tamamlandı! Uğurlar 🏆', onOk: () => setTeamOpen(false) });
  const leave = () => run('leave', () => api(`/tournaments/${t.id}/register`, { method: 'DELETE' }), { ok: 'Qeydiyyat ləğv edildi' });
  const start = () => run('start', () => api(`/tournaments/${t.id}/start`, { method: 'POST' }), { ok: 'Turnir başladı! Püşkatma hazırdır', onOk: () => setTab('bracket') });
  const saveMatch = () => run('match', () => api(`/tournaments/${t.id}/match`, { method: 'POST', body: { round: pick.r, index: pick.i, winner, score } }), { ok: 'Nəticə yadda saxlandı', onOk: () => setPick(null) });
  const openPick = (r, i, m) => { setPick({ r, i, m }); setWinner(m.winner || null); setScore(m.score || ''); };
  const pname = (id) => t.participants.find((p) => p.id === id)?.name;

  return (
    <>
      <section className="td-hero">
        <motion.img src={t.image} alt="" className="td-bg" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: EASE }} />
        <div className="ld-shade" />
        <div className="wrap td-in">
          <Link href="/turnirler" className="link-arrow small ld-back"><ArrowLeft />Turnirlər</Link>
          <div className="row-wrap"><StatusBadge status={t.status} /><span className="badge b-glass">{t.catEmoji} {t.catName}</span><span className="badge b-glass">{t.mode === 'team' ? 'Komanda' : 'Fərdi'} · {t.size} yer</span></div>
          <motion.h1 className="ld-title" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.15 }}>{t.name}</motion.h1>
          <motion.div className="ld-facts" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}>
            <span><CalendarDays /><b>{shortDate(t.startDate)}{t.endDate && t.endDate !== t.startDate ? ` – ${shortDate(t.endDate)}` : ''}</b></span>
            <span><MapPin /><b>{t.venue || t.areaName}</b></span>
            <span><Trophy /><b>{t.prize}</b></span>
            <span><Wallet /><b>{t.entryFee ? `${t.entryFee} ₼ giriş` : 'Pulsuz giriş'}</b></span>
          </motion.div>
        </div>
      </section>

      {t.status === 'finished' && t.winner && (
        <section className="wrap" style={{ marginTop: 30 }}>
          <motion.div className="td-champ" initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }}>
            <img src="/media/img/trophy.webp" alt="" />
            <div>
              <span className="tiny upper" style={{ color: 'var(--gold)' }}>Çempion</span>
              <h2 className="f-head">{t.winner.name}</h2>
              <p className="muted small">{t.name} qalibi · {t.prize}</p>
            </div>
          </motion.div>
        </section>
      )}

      <section className="section-sm">
        <div className="wrap dt-grid">
          <div style={{ minWidth: 0 }}>
            <Tabs value={tab} onChange={setTab} tabs={[
              { id: 'info', label: 'Ümumi məlumat' },
              { id: 'players', label: 'İştirakçılar', count: t.count },
              { id: 'bracket', label: 'Turnir cədvəli' },
            ]} />
            <div style={{ marginTop: 26 }}>
              {tab === 'info' && (
                <div className="stack" style={{ gap: 20 }}>
                  <Reveal className="card card-pad">
                    <h3 className="ld-h">Turnir haqqında</h3>
                    <p className="muted">{t.description}</p>
                  </Reveal>
                  {t.rules?.length > 0 && (
                    <Reveal className="card card-pad">
                      <h3 className="ld-h"><ScrollText style={{ color: 'var(--neon)' }} />Qaydalar</h3>
                      <Stagger className="td-rules">
                        {t.rules.map((r, i) => <Item key={i} className="td-rule"><span className="mono">{String(i + 1).padStart(2, '0')}</span>{r}</Item>)}
                      </Stagger>
                    </Reveal>
                  )}
                  <Stagger className="ld-dl">
                    {[[Trophy, 'Mükafat', t.prize], [Users, 'Format', `${t.mode === 'team' ? 'Komanda' : 'Fərdi'} · olimpiya sistemi`], [Gamepad2, 'Kateqoriya', t.catName],
                      [CalendarDays, 'Başlama', shortDate(t.startDate)], [MapPin, 'Məkan', t.venue || t.areaName], [Wallet, 'Giriş haqqı', t.entryFee ? `${t.entryFee} ₼` : 'Pulsuz']].map(([I, k, v]) => (
                      <Item key={k} className="ld-fact"><span className="ld-fi"><I /></span><div><span className="tiny dim upper">{k}</span><b>{v}</b></div></Item>
                    ))}
                  </Stagger>
                </div>
              )}
              {tab === 'players' && (
                t.participantsInfo.length === 0 ? <Empty icon="👥" title="Hələ qeydiyyat yoxdur" text="İlk qeydiyyatdan keçən sən ol!" /> : (
                  <Stagger className="td-players">
                    {t.participantsInfo.map((p, i) => (
                      <Item key={p.id} className={`td-pl ${t.winnerId === p.id ? 'w' : ''}`}>
                        <span className="mono dim">#{i + 1}</span>
                        {t.mode === 'team' ? <span className="td-team f-head">{p.name.slice(0, 2).toUpperCase()}</span> : <Avatar user={p.user} size={40} />}
                        <div className="grow">
                          <b>{p.name}</b>
                          {t.mode === 'team' && p.user && <span className="tiny dim" style={{ display: 'block' }}>Kapitan: {p.user.name}</span>}
                        </div>
                        {t.winnerId === p.id && <Crown style={{ color: 'var(--gold)' }} />}
                        {p.user && <Link href={`/profil/${p.user.id}`} className="btn btn-xs btn-ghost">Profil</Link>}
                      </Item>
                    ))}
                  </Stagger>
                )
              )}
              {tab === 'bracket' && (
                <>
                  {admin && t.status === 'active' && <div className="pill-note" style={{ marginBottom: 16 }}>Admin rejimi: nəticəni qeyd etmək üçün oyuna klik edin</div>}
                  <Bracket t={t} admin={admin} onPick={openPick} />
                </>
              )}
            </div>
          </div>

          <aside className="ld-side">
            <motion.div className="card ld-act" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}>
              {t.status === 'upcoming' && (<><span className="tiny dim upper">Başlamağa qalıb</span><div style={{ margin: '12px 0 20px' }}><Countdown to={`${t.startDate}T10:00:00`} compact /></div></>)}
              {t.status === 'active' && <div className="pill-note" style={{ marginBottom: 18 }}><span className="live-dot" />Turnir davam edir</div>}
              <div className="lc-slots" style={{ marginBottom: 20 }}>
                <div className="row between small"><span><b>{t.count}</b>/{t.size} {t.mode === 'team' ? 'komanda' : 'iştirakçı'}</span><span className="muted">{full ? 'Dolub' : `${t.size - t.count} yer`}</span></div>
                <div className="bar" style={{ height: 8 }}><motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: EASE, delay: 0.4 }} /></div>
              </div>
              {t.status === 'upcoming' ? (
                t.myEntry ? (
                  <div className="stack" style={{ gap: 10 }}>
                    <div className="pill-note" style={{ justifyContent: 'center' }}><Check style={{ width: 16 }} />Qeydiyyatdasan{t.mode === 'team' ? `: ${t.myEntry.name}` : ''}</div>
                    <button className="btn btn-ghost btn-block" disabled={busy === 'leave'} onClick={leave}><LogOut />Qeydiyyatı ləğv et</button>
                  </div>
                ) : (
                  <button className="btn btn-primary btn-lg btn-block" disabled={full || busy === 'reg'} onClick={() => { if (!need()) return; if (t.mode === 'team') setTeamOpen(true); else register(); }}>
                    <UserPlus />{full ? 'Yerlər dolub' : 'Qeydiyyatdan keç'}
                  </button>
                )
              ) : (
                <button className="btn btn-dark btn-block" onClick={() => setTab('bracket')}>Cədvələ bax</button>
              )}
              {admin && t.status === 'upcoming' && (
                <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} disabled={busy === 'start' || t.count < 2} onClick={start}><Play />Turniri başlat (püşkatma)</button>
              )}
              {admin && <Link href="/admin/turnirler" className="btn btn-xs btn-dark btn-block" style={{ marginTop: 10 }}>Admin paneldə idarə et</Link>}
            </motion.div>
            <div className="card card-pad">
              <span className="tiny dim upper">Mükafat</span>
              <div className="row" style={{ gap: 14, marginTop: 12 }}>
                <img src="/media/img/trophy.webp" alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 16 }} />
                <div><b className="f-head" style={{ fontSize: 20 }}>{t.prize}</b><p className="tiny dim">+1000 coin və +100 reytinq çempiona</p></div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Modal open={teamOpen} onClose={() => setTeamOpen(false)} title="Komanda qeydiyyatı" subtitle="Komandanın adını yaz. Sən kapitan kimi qeyd olunacaqsan.">
        <form onSubmit={(e) => { e.preventDefault(); register(team); }} className="stack" style={{ gap: 16 }}>
          <Field label="Komanda adı"><input className="input" value={team} onChange={(e) => setTeam(e.target.value)} maxLength={40} placeholder="Məs: Nəsimi Lions" autoFocus /></Field>
          <button className="btn btn-primary btn-block" disabled={team.trim().length < 3 || busy === 'reg'}><UserPlus />Qeydiyyatdan keç</button>
        </form>
      </Modal>

      <Modal open={!!pick} onClose={() => setPick(null)} title="Oyunun nəticəsi" subtitle={pick ? `${roundName(pick.r, t.rounds.length)} · oyun #${pick.i + 1}` : ''}>
        {pick && (
          <div className="stack" style={{ gap: 12 }}>
            {[pick.m.a, pick.m.b].map((pid) => (
              <button key={pid} type="button" className={`win-opt ${winner === pid ? 'on' : ''}`} onClick={() => setWinner(pid)}>
                <span className="td-team f-head">{(pname(pid) || '?').slice(0, 2).toUpperCase()}</span>
                <b className="grow" style={{ textAlign: 'left' }}>{pname(pid)}</b>
                <span className="win-chk">{winner === pid ? <Trophy /> : null}</span>
              </button>
            ))}
            <Field label="Hesab"><input className="input" value={score} onChange={(e) => setScore(e.target.value)} maxLength={30} placeholder="Məs: 3:1" /></Field>
            <button className="btn btn-primary btn-block" disabled={!winner || busy === 'match'} onClick={saveMatch}><Check />Yadda saxla</button>
          </div>
        )}
      </Modal>
    </>
  );
}

export function TournamentNotFound() {
  return <section className="section"><div className="wrap"><Empty icon="🏆" title="Turnir tapılmadı"><Link href="/turnirler" className="btn btn-primary btn-sm">Turnirlərə qayıt</Link></Empty></div></section>;
}
