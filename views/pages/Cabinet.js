'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutGrid, Megaphone, Inbox, CalendarCheck, Trophy, Coins, Bell, Settings, Camera, Plus, ArrowUpRight, Check, X,
  Copy, Crown, Gift, Zap, LogOut, MapPin, Clock, Trash2, Eye, Lock, Sparkles, Target, Flame, ChevronRight,
} from 'lucide-react';
import { useApp, useRun } from '../providers';
import { api, upload } from '../lib/api';
import { Avatar, PremiumBadge, Empty, Seg, StatusBadge, Field, Modal } from '../ui';
import { ListingCard, TournamentCard } from '../cards';
import { CountUp, Stagger, Item } from '../motion';
import { CATEGORIES, ACTIVE_CATS, AREAS, LEVELS, CITIES, PLANS } from '@/lib/constants';
import { niceDate, shortDate, dateTime, timeAgo, hourLabel, money, num, ymd } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const NOTIF_ICON = { application: '📨', message: '💬', booking: '📍', coin: '🪙', result: '🏆', tournament: '🏆', premium: '⚡', review: '⭐', report: '🚩', listing: '📣' };

// ───────────────────────── Hero ─────────────────────────
function CabHero({ u, rank, onTab }) {
  const { setUser, toast } = useApp();
  const router = useRouter();
  const fileRef = useRef(null);
  const [pct, setPct] = useState(null);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Yalnız şəkil faylı seçin', 'err');
    try {
      setPct(0);
      const r = await upload(file, setPct);
      const res = await api('/me', { method: 'PATCH', body: { avatar: r.url } });
      setUser(res.user);
      toast('Profil şəkli yeniləndi');
      router.refresh();
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setPct(null);
    }
  };

  const played = u.stats?.played || 0;
  const wr = (u.stats?.wins || 0) + (u.stats?.losses || 0) ? Math.round((u.stats.wins / (u.stats.wins + u.stats.losses)) * 100) : 0;
  const stats = [
    ['Reytinq', u.stats?.rating || 0, ''],
    ['Yer', rank || 0, '#'],
    ['Oyun', played, ''],
    ['Qələbə', wr, '%'],
  ];

  return (
    <section className="cab-hero">
      <img className="cab-cover" src="/media/img/w-stadium.webp" alt="" />
      <div className="cab-cover-shade" />
      <div className="wrap cab-hero-in">
        <motion.div className="cab-av" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: EASE }}>
          <Avatar user={u} size={132} ring />
          <button className="cab-av-btn" onClick={() => fileRef.current?.click()} aria-label="Profil şəklini dəyiş" disabled={pct !== null}>
            {pct !== null ? <span className="tiny">{pct}%</span> : <Camera />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        </motion.div>
        <motion.div className="cab-id" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
          <span className="eyebrow">Şəxsi kabinet</span>
          <h1 className="cab-name">{u.name} <PremiumBadge plan={u.premium} /></h1>
          <div className="row-wrap muted small" style={{ gap: 16 }}>
            <span className="row" style={{ gap: 6 }}><Target style={{ width: 15 }} />{u.level}</span>
            <span className="row" style={{ gap: 6 }}><MapPin style={{ width: 15 }} />{u.city}, {u.areaName}</span>
            <span className="row" style={{ gap: 6 }}><Clock style={{ width: 15 }} />Üzv: {shortDate(u.createdAt)}</span>
          </div>
        </motion.div>
        <motion.div className="cab-hstats" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}>
          {stats.map(([k, v, s]) => (
            <div key={k}><b className="f-head">{s === '#' && '#'}<CountUp to={v} duration={1.4} />{s === '%' && '%'}</b><span>{k}</span></div>
          ))}
          <button className="cab-coin" onClick={() => onTab('coin')}>
            <span className="cab-coin-ic">🪙</span>
            <span><b className="f-head"><CountUp to={u.coins} duration={1.4} /></b><span>MEYD10 Coin</span></span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}

// ───────────────────────── İcmal ─────────────────────────
function Ring({ value, size = 120 }) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="cab-ring" role="img" aria-label={`Qələbə faizi ${value}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="10" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--neon)" strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (c * value) / 100 }}
        transition={{ duration: 1.6, ease: EASE, delay: 0.3 }} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ filter: 'drop-shadow(0 0 8px rgba(57,255,20,.5))' }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="cab-ring-t">{value}%</text>
    </svg>
  );
}

function Overview({ data, onTab }) {
  const u = data.user;
  const s = u.stats || {};
  const total = (s.wins || 0) + (s.losses || 0);
  const wr = total ? Math.round((s.wins / total) * 100) : 0;
  const doneAch = data.achievements.filter((a) => a.done).length;
  const pendingIn = data.incoming.filter((a) => a.status === 'pending').length;
  const unread = data.notifications.filter((n) => !n.read).length;

  return (
    <div className="stack" style={{ gap: 20 }}>
      {(pendingIn > 0 || unread > 0) && (
        <div className="cab-alerts">
          {pendingIn > 0 && <button className="cab-alert" onClick={() => onTab('muracietler')}><Inbox /><span><b>{pendingIn} yeni müraciət</b> cavab gözləyir</span><ChevronRight /></button>}
          {unread > 0 && <button className="cab-alert" onClick={() => onTab('bildirisler')}><Bell /><span><b>{unread} oxunmamış</b> bildiriş</span><ChevronRight /></button>}
        </div>
      )}

      <div className="cab-ov">
        <div className="card card-pad cab-wr">
          <Ring value={wr} />
          <div className="stack" style={{ gap: 10 }}>
            <span className="tiny dim upper">Qələbə faizi</span>
            <div className="cab-wl">
              <div><b className="f-head neon">{s.wins || 0}</b><span className="tiny muted">Qələbə</span></div>
              <div><b className="f-head">{s.losses || 0}</b><span className="tiny muted">Məğlubiyyət</span></div>
              <div><b className="f-head">{s.played || 0}</b><span className="tiny muted">Oyun</span></div>
            </div>
          </div>
        </div>
        <div className="card card-pad cab-quick">
          <span className="tiny dim upper">Sürətli əməliyyatlar</span>
          <div className="cab-qa">
            <Link href="/reqibtap/yeni" className="cab-q"><Plus /><span>Elan yarat</span></Link>
            <Link href="/reqibtap" className="cab-q"><Target /><span>Rəqib tap</span></Link>
            <Link href="/arenalar" className="cab-q"><MapPin /><span>Arena rezerv et</span></Link>
            <Link href="/turnirler" className="cab-q"><Trophy /><span>Turnirə qoşul</span></Link>
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="row between" style={{ marginBottom: 16 }}>
          <h3 className="cab-h3">Yaxın planlar</h3>
          <span className="tiny muted">{data.upcoming.length} plan</span>
        </div>
        {data.upcoming.length ? (
          <div className="cab-up">
            {data.upcoming.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}>
                <Link href={p.href} className="cab-up-i">
                  <span className="cab-up-d"><b>{niceDate(p.date).split(',')[0]}</b><span>{p.time}</span></span>
                  <span className="cab-up-e">{p.emoji}</span>
                  <span className="grow"><b className="clamp-1">{p.title}</b><span className="tiny muted">{p.kind === 'game' ? 'Oyun (qəbul olunub)' : p.kind === 'mine' ? 'Sənin elanın' : 'Arena rezervasiyası'}</span></span>
                  {p.status && <StatusBadge status={p.status} />}
                  <ArrowUpRight className="dim" style={{ width: 18 }} />
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <Empty icon="📅" title="Hələ plan yoxdur" text="Bir oyuna qoşul və ya arena rezerv et — burada görünəcək.">
            <Link href="/reqibtap" className="btn btn-primary btn-sm">Oyun tap</Link>
          </Empty>
        )}
      </div>

      <div className="card card-pad">
        <div className="row between" style={{ marginBottom: 16 }}>
          <h3 className="cab-h3">Nailiyyətlər</h3>
          <span className="tiny muted">{doneAch}/{data.achievements.length} açılıb</span>
        </div>
        <Stagger className="cab-ach" gap={0.05}>
          {data.achievements.map((a) => (
            <Item key={a.id} className={`cab-a ${a.done ? 'on' : ''}`}>
              <span className="cab-a-ic">{a.done ? a.icon : <Lock />}</span>
              <b>{a.name}</b>
              <span className="tiny muted">{a.desc}</span>
            </Item>
          ))}
        </Stagger>
      </div>
    </div>
  );
}

// ───────────────────────── Elanlar ─────────────────────────
function MyListings({ listings }) {
  const [f, setF] = useState('active');
  const list = listings.filter((l) => (f === 'all' ? true : f === 'active' ? ['open', 'full'].includes(l.status) : ['closed', 'finished'].includes(l.status)));
  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="row between wrap-m" style={{ gap: 12 }}>
        <Seg options={[['active', 'Aktiv'], ['past', 'Bitmiş'], ['all', 'Hamısı']]} value={f} onChange={setF} />
        <Link href="/reqibtap/yeni" className="btn btn-primary btn-sm"><Plus />Yeni elan</Link>
      </div>
      {list.length ? (
        <div className="cab-cards">{list.map((l) => <ListingCard key={l.id} l={l} />)}</div>
      ) : (
        <div className="card"><Empty icon="📣" title="Elan yoxdur" text="RəqibTap-da elan yarat — rəqib və komanda yoldaşları sənə müraciət etsin.">
          <Link href="/reqibtap/yeni" className="btn btn-primary btn-sm"><Plus />Elan yarat</Link>
        </Empty></div>
      )}
    </div>
  );
}

// ───────────────────────── Müraciətlər ─────────────────────────
function Applications({ incoming, outgoing }) {
  const [run, busy] = useRun();
  const [side, setSide] = useState(incoming.some((a) => a.status === 'pending') || !outgoing.length ? 'in' : 'out');
  const setStatus = (a, status) => run(`a${a.id}`, () => api(`/applications/${a.id}`, { method: 'PATCH', body: { status } }), { ok: status === 'accepted' ? `${a.user?.name} komandaya qəbul olundu` : 'Müraciət rədd edildi' });
  const withdraw = (a) => run(`w${a.id}`, () => api(`/applications/${a.id}`, { method: 'DELETE' }), { ok: 'Müraciət geri götürüldü' });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <Seg options={[['in', `Gələn (${incoming.length})`], ['out', `Göndərdiyim (${outgoing.length})`]]} value={side} onChange={setSide} />
      {side === 'in' ? (
        incoming.length ? (
          <div className="cab-list">
            {incoming.map((a) => (
              <div key={a.id} className="cab-row">
                <Link href={`/profil/${a.user?.id}`}><Avatar user={a.user} size={48} /></Link>
                <div className="grow">
                  <div className="row-wrap" style={{ gap: 8 }}>
                    <Link href={`/profil/${a.user?.id}`} className="hover-neon"><b>{a.user?.name}</b></Link>
                    <PremiumBadge plan={a.user?.premium} />
                    <span className="tiny dim">· {a.user?.level} · {a.user?.rating} xal</span>
                  </div>
                  <Link href={`/reqibtap/${a.listing.id}`} className="small muted hover-neon clamp-1">→ {a.listing.title}</Link>
                  {a.message && <p className="small cab-msg">“{a.message}”</p>}
                  <span className="tiny dim" suppressHydrationWarning>{timeAgo(a.createdAt)}</span>
                </div>
                <div className="cab-row-act">
                  {a.status === 'pending' ? (
                    <>
                      <button className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => setStatus(a, 'accepted')}><Check />Qəbul et</button>
                      <button className="btn btn-dark btn-sm" disabled={!!busy} onClick={() => setStatus(a, 'rejected')}><X />Rədd et</button>
                    </>
                  ) : <StatusBadge status={a.status} />}
                  <Link href={`/mesajlar?to=${a.user?.id}`} className="link-arrow tiny">Yaz <ArrowUpRight /></Link>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="card"><Empty icon="📨" title="Gələn müraciət yoxdur" text="Elan yaratdıqdan sonra oyunçuların müraciətləri burada görünəcək." /></div>
      ) : outgoing.length ? (
        <div className="cab-list">
          {outgoing.map((a) => (
            <div key={a.id} className="cab-row">
              <span className="cab-emo">{a.listing.catEmoji}</span>
              <div className="grow">
                <Link href={`/reqibtap/${a.listing.id}`} className="hover-neon"><b className="clamp-1">{a.listing.title}</b></Link>
                <div className="row-wrap tiny muted" style={{ gap: 12, marginTop: 4 }}>
                  <span>{niceDate(a.listing.date)} · {a.listing.time}</span>
                  <span>{a.listing.areaName}</span>
                  <span>Sahibi: {a.listing.owner?.name}</span>
                </div>
              </div>
              <div className="cab-row-act">
                <StatusBadge status={a.status} />
                {a.listing.status !== 'finished' && (
                  <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => withdraw(a)}>Geri götür</button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card"><Empty icon="🎯" title="Hələ müraciət etməmisən" text="RəqibTap-da sənə uyğun oyun tap və bir kliklə müraciət et.">
          <Link href="/reqibtap" className="btn btn-primary btn-sm">Oyunlara bax</Link>
        </Empty></div>
      )}
    </div>
  );
}

// ───────────────────────── Rezervasiyalar ─────────────────────────
function Bookings({ bookings }) {
  const [run, busy] = useRun();
  const today = ymd();
  const [f, setF] = useState('up');
  const [cancel, setCancel] = useState(null);
  const list = bookings.filter((b) => (f === 'all' ? true : f === 'up' ? b.date >= today && b.status !== 'cancelled' : b.date < today || b.status === 'cancelled'));
  const doCancel = () => run('c', () => api(`/bookings/${cancel.id}`, { method: 'PATCH', body: { status: 'cancelled' } }), { ok: 'Rezervasiya ləğv edildi', onOk: () => setCancel(null) });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="row between wrap-m" style={{ gap: 12 }}>
        <Seg options={[['up', 'Gələcək'], ['past', 'Keçmiş / ləğv'], ['all', 'Hamısı']]} value={f} onChange={setF} />
        <Link href="/arenalar" className="btn btn-primary btn-sm"><Plus />Yeni rezervasiya</Link>
      </div>
      {list.length ? (
        <div className="cab-bk">
          {list.map((b, i) => (
            <motion.div key={b.id} className="cab-bk-i" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.45, ease: EASE }}>
              <Link href={`/arenalar/${b.arenaId}`} className="cab-bk-img">{b.arena?.cover && <img src={b.arena.cover} alt="" />}</Link>
              <div className="cab-bk-b">
                <div className="row between" style={{ gap: 10 }}>
                  <Link href={`/arenalar/${b.arenaId}`} className="hover-neon"><b>{b.arena?.name || 'Arena'}</b></Link>
                  <StatusBadge status={b.status} />
                </div>
                <div className="row-wrap small muted" style={{ gap: 14 }}>
                  <span className="row" style={{ gap: 6 }}><CalendarCheck style={{ width: 15 }} />{niceDate(b.date)}</span>
                  <span className="row" style={{ gap: 6 }}><Clock style={{ width: 15 }} />{hourLabel(b.hour)} – {hourLabel(b.hour + b.hours)}</span>
                  {b.arena?.area && <span className="row" style={{ gap: 6 }}><MapPin style={{ width: 15 }} />{b.arena.area}</span>}
                </div>
                <div className="row between" style={{ marginTop: 'auto' }}>
                  <b className="f-head neon" style={{ fontSize: 20 }}>{money(b.total)}</b>
                  {b.status !== 'cancelled' && b.date >= today && (
                    <button className="btn btn-ghost btn-sm" onClick={() => setCancel(b)}>Ləğv et</button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card"><Empty icon="📍" title="Rezervasiya yoxdur" text="Bakının ən yaxşı arenalarında bir neçə kliklə yer tut.">
          <Link href="/arenalar" className="btn btn-primary btn-sm">Arenalara bax</Link>
        </Empty></div>
      )}
      <Modal open={!!cancel} onClose={() => setCancel(null)} title="Rezervasiyanı ləğv et" subtitle={cancel ? `${cancel.arena?.name} · ${niceDate(cancel.date)} ${hourLabel(cancel.hour)}` : ''}>
        <p className="muted">Bu əməliyyat geri qaytarıla bilməz. Obyekt sahibinə bildiriş göndəriləcək.</p>
        <div className="row" style={{ gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn btn-dark" onClick={() => setCancel(null)}>İmtina</button>
          <button className="btn btn-danger" disabled={busy === 'c'} onClick={doCancel}><Trash2 />Ləğv et</button>
        </div>
      </Modal>
    </div>
  );
}

// ───────────────────────── Coin ─────────────────────────
function CoinTab({ data }) {
  const { user, setUser, toast } = useApp();
  const [run, busy] = useRun();
  const [burst, setBurst] = useState(null);
  const coins = user?.coins ?? data.user.coins;
  const pro = PLANS.find((p) => p.id === 'pro');
  const pctToPro = Math.min(100, Math.round((coins / pro.coin) * 100));
  const refLink = typeof window !== 'undefined' ? `${window.location.origin}/qeydiyyat?ref=${data.user.refCode}` : '';

  const claim = (t) => run(t.id, () => api('/coins/claim', { method: 'POST', body: { taskId: t.id } }), {
    ok: (r) => `+${r.reward} coin qazandın! 🎉`,
    onOk: (r) => { setUser({ ...user, coins: r.coins }); setBurst(t.id); setTimeout(() => setBurst(null), 1200); window.dispatchEvent(new Event('m10:refresh-notif')); },
  });
  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast('Kopyalamaq alınmadı', 'err'); }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="cab-coin-grid">
        <div className="cab-bal">
          <div className="cab-bal-glow" />
          <span className="tiny upper" style={{ opacity: 0.7 }}>Balans</span>
          <div className="cab-bal-n"><span>🪙</span><b className="f-head"><CountUp to={coins} duration={1.2} /></b></div>
          <div className="stack" style={{ gap: 8 }}>
            <div className="row between tiny"><span>Pro üzvlüyə qədər</span><b>{num(coins)} / {num(pro.coin)}</b></div>
            <div className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${pctToPro}%` }} transition={{ duration: 1.2, ease: EASE }} /></div>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 6 }}>
            <Link href="/premium" className="btn btn-primary btn-sm"><Crown />Premium al</Link>
            <Link href="/reqibtap" className="btn btn-dark btn-sm"><Zap />Elanı önə çıxar</Link>
          </div>
        </div>
        <div className="card card-pad cab-ref">
          <span className="cab-ref-ic"><Gift /></span>
          <h3 className="cab-h3">Dostunu dəvət et</h3>
          <p className="small muted">Dostun sənin kodunla qoşulsa, sən <b className="neon">+75</b>, o isə <b className="neon">+25</b> coin qazanır.</p>
          <div className="cab-code">
            <span className="f-head">{data.user.refCode}</span>
            <button className="icon-btn" onClick={() => copy(data.user.refCode, 'Kod kopyalandı')} aria-label="Kodu kopyala"><Copy /></button>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => copy(refLink, 'Dəvət linki kopyalandı')}><Copy />Linki kopyala</button>
        </div>
      </div>

      <div className="card card-pad">
        <div className="row between" style={{ marginBottom: 14 }}>
          <h3 className="cab-h3">Tapşırıqlar</h3>
          {data.user.premium && <span className="badge b-neon"><Sparkles />Premium: x2 mükafat</span>}
        </div>
        <div className="cab-tasks">
          {data.tasks.map((t) => (
            <div key={t.id} className={`cab-task ${t.claimed ? 'done' : t.eligible ? 'ready' : ''}`}>
              <span className="cab-task-ic">{t.claimed ? <Check /> : t.repeat === 'daily' ? <Flame /> : <Target />}</span>
              <div className="grow">
                <b>{t.title}</b>
                <span className="tiny muted">{t.text}</span>
              </div>
              <span className="cab-task-r f-head">+{t.reward}</span>
              <div className="cab-task-b">
                {t.claimed ? <span className="tiny neon">Götürüldü</span>
                  : t.eligible ? <button className="btn btn-primary btn-sm" disabled={busy === t.id} onClick={() => claim(t)}>Götür</button>
                    : <span className="tiny dim">Tamamlanmayıb</span>}
              </div>
              <AnimatePresence>
                {burst === t.id && (
                  <motion.span className="cab-burst f-head" initial={{ opacity: 0, y: 0, scale: 0.6 }} animate={{ opacity: [0, 1, 0], y: -60, scale: 1.3 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}>
                    +{t.reward} 🪙
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      <div className="card card-pad">
        <h3 className="cab-h3" style={{ marginBottom: 14 }}>Əməliyyat tarixçəsi</h3>
        {data.history.length ? (
          <div className="cab-hist" data-lenis-prevent>
            {data.history.map((h) => (
              <div key={h.id} className="cab-h">
                <span className={`cab-h-ic ${h.amount > 0 ? 'p' : 'm'}`}>{h.amount > 0 ? '+' : '−'}</span>
                <span className="grow"><b className="small">{h.reason}</b><span className="tiny dim">{dateTime(h.createdAt)}</span></span>
                <b className={`f-head ${h.amount > 0 ? 'neon' : 'cab-neg'}`}>{h.amount > 0 ? '+' : '−'}{num(Math.abs(h.amount))}</b>
              </div>
            ))}
          </div>
        ) : <p className="muted small">Hələ əməliyyat yoxdur.</p>}
      </div>
    </div>
  );
}

// ───────────────────────── Bildirişlər ─────────────────────────
function NotificationsTab({ items }) {
  const router = useRouter();
  const [run, busy] = useRun();
  const unread = items.filter((n) => !n.read).length;
  const readAll = () => run('all', () => api('/notifications/read', { method: 'POST', body: {} }), { ok: 'Hamısı oxundu', onOk: () => window.dispatchEvent(new Event('m10:refresh-notif')) });
  const open = async (n) => {
    if (!n.read) {
      try { await api('/notifications/read', { method: 'POST', body: { id: n.id } }); } catch {}
      window.dispatchEvent(new Event('m10:refresh-notif'));
    }
    if (n.link) router.push(n.link);
    else router.refresh();
  };
  return (
    <div className="card">
      <div className="row between card-pad" style={{ borderBottom: '1px solid var(--line)' }}>
        <h3 className="cab-h3">Bildirişlər {unread > 0 && <span className="badge b-neon" style={{ marginLeft: 8 }}>{unread} yeni</span>}</h3>
        <button className="btn btn-ghost btn-sm" disabled={!unread || busy === 'all'} onClick={readAll}><Check />Hamısını oxu</button>
      </div>
      {items.length ? (
        <div className="cab-notifs">
          {items.map((n) => (
            <button key={n.id} className={`cab-n ${n.read ? '' : 'unread'}`} onClick={() => open(n)}>
              <span className="cab-n-ic">{NOTIF_ICON[n.type] || '🔔'}</span>
              <span className="grow"><span className="small">{n.text}</span><span className="tiny dim" suppressHydrationWarning>{timeAgo(n.createdAt)}</span></span>
              {!n.read && <i className="cab-n-dot" />}
            </button>
          ))}
        </div>
      ) : <Empty icon="🔔" title="Bildiriş yoxdur" text="Müraciətlər, mesajlar və rezervasiyalar haqqında bildirişlər burada görünəcək." />}
    </div>
  );
}

// ───────────────────────── Ayarlar ─────────────────────────
function SettingsTab({ u }) {
  const { setUser, toast } = useApp();
  const router = useRouter();
  const [run, busy] = useRun();
  const [f, setF] = useState({ name: u.name, phone: u.phone || '', city: u.city || 'Bakı', area: u.area, level: u.level, sports: u.sports || [], bio: u.bio || '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (id) => setF({ ...f, sports: f.sports.includes(id) ? f.sports.filter((s) => s !== id) : [...f.sports, id].slice(0, 8) });

  const save = (e) => {
    e.preventDefault();
    run('p', () => api('/me', { method: 'PATCH', body: f }), { ok: 'Profil yadda saxlanıldı', onOk: (r) => setUser(r.user) });
  };
  const changePw = (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) return toast('Yeni şifrələr eyni deyil', 'err');
    run('pw', () => api('/me/password', { method: 'POST', body: { current: pw.current, next: pw.next } }), { ok: 'Şifrə dəyişdirildi', refresh: false, onOk: () => setPw({ current: '', next: '', confirm: '' }) });
  };
  const removeAvatar = () => run('av', () => api('/me', { method: 'PATCH', body: { avatar: '' } }), { ok: 'Profil şəkli silindi', onOk: (r) => setUser(r.user) });
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <form className="card card-pad stack" style={{ gap: 16 }} onSubmit={save}>
        <h3 className="cab-h3">Profil məlumatları</h3>
        <div className="resp-2" style={{ gap: 14 }}>
          <Field label="Ad, soyad"><input className="input" value={f.name} onChange={set('name')} maxLength={60} /></Field>
          <Field label="Telefon"><input className="input" value={f.phone} onChange={set('phone')} placeholder="+994 50 000 00 00" maxLength={30} /></Field>
          <Field label="Şəhər"><select className="select" value={f.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Ərazi"><select className="select" value={f.area} onChange={set('area')}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
          <Field label="Səviyyə"><select className="select" value={f.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></Field>
          <Field label="E-mail" hint="E-mail dəyişdirilə bilməz"><input className="input" value={u.email} disabled /></Field>
        </div>
        <Field label={`İdman növləri (${f.sports.length}/8)`}>
          <div className="row-wrap" style={{ gap: 6 }}>
            {[...CATEGORIES, ...ACTIVE_CATS].map((c) => (
              <button type="button" key={c.id} className={`chip chip-sm ${f.sports.includes(c.id) ? 'on' : ''}`} onClick={() => toggle(c.id)}>{c.emoji} {c.name}</button>
            ))}
          </div>
        </Field>
        <Field label="Haqqında" hint={`${f.bio.length}/400`}>
          <textarea className="textarea" value={f.bio} onChange={set('bio')} maxLength={400} placeholder="Özün haqqında qısa yaz: mövqeyin, oyun tərzin, hədəflərin..." />
        </Field>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" disabled={busy === 'p'}>{busy === 'p' ? <span className="spinner" /> : <Check />}Yadda saxla</button>
        </div>
      </form>

      <div className="resp-2" style={{ gap: 20, alignItems: 'start' }}>
        <form className="card card-pad stack" style={{ gap: 14 }} onSubmit={changePw}>
          <h3 className="cab-h3">Şifrəni dəyiş</h3>
          <Field label="Cari şifrə"><input className="input" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></Field>
          <Field label="Yeni şifrə"><input className="input" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></Field>
          <Field label="Yeni şifrə (təkrar)"><input className="input" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></Field>
          <button className="btn btn-dark" disabled={busy === 'pw' || !pw.current || pw.next.length < 6}><Lock />Şifrəni yenilə</button>
        </form>
        <div className="card card-pad stack" style={{ gap: 14 }}>
          <h3 className="cab-h3">Hesab</h3>
          <div className="row" style={{ gap: 14 }}>
            <Avatar user={u} size={56} />
            <div className="grow"><b>{u.name}</b><span className="tiny muted" style={{ display: 'block' }}>{u.role === 'business' ? 'Biznes hesabı' : u.role === 'admin' ? 'Administrator' : 'Oyunçu hesabı'} · {u.refCode}</span></div>
          </div>
          {u.avatar && <button className="btn btn-ghost btn-sm" disabled={busy === 'av'} onClick={removeAvatar}><Trash2 />Profil şəklini sil</button>}
          <Link href={`/profil/${u.id}`} className="btn btn-ghost btn-sm"><Eye />Açıq profilə bax</Link>
          {u.premiumUntil && <p className="small muted"><Crown style={{ width: 14, color: 'var(--gold)', verticalAlign: '-2px' }} /> Premium aktivdir: {shortDate(u.premiumUntil)} tarixinədək</p>}
          <button className="btn btn-danger btn-sm" onClick={logout}><LogOut />Hesabdan çıx</button>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── Əsas ─────────────────────────
const TAB_IDS = ['icmal', 'elanlar', 'muracietler', 'rezervasiyalar', 'turnirler', 'coin', 'bildirisler', 'ayarlar'];

export default function Cabinet({ data, tab: initialTab }) {
  const { user } = useApp();
  const [tab, setTab] = useState(TAB_IDS.includes(initialTab) ? initialTab : 'icmal');
  useEffect(() => { if (TAB_IDS.includes(initialTab)) setTab(initialTab); }, [initialTab]);
  // Kontekstdəki istifadəçi (coin, avatar) daha təzədirsə onu göstəririk.
  const u = user && user.id === data.user.id ? { ...data.user, ...user } : data.user;

  const go = (t) => {
    setTab(t);
    window.history.replaceState(null, '', t === 'icmal' ? '/kabinet' : `/kabinet?tab=${t}`);
    const el = document.getElementById('cab-main');
    if (el && el.getBoundingClientRect().top < 0) window.__lenis?.scrollTo(el, { offset: -110 });
  };

  const today = ymd();
  const tabs = [
    ['icmal', 'İcmal', LayoutGrid],
    ['elanlar', 'Elanlarım', Megaphone, data.listings.filter((l) => ['open', 'full'].includes(l.status)).length],
    ['muracietler', 'Müraciətlər', Inbox, data.incoming.filter((a) => a.status === 'pending').length, true],
    ['rezervasiyalar', 'Rezervasiyalar', CalendarCheck, data.bookings.filter((b) => b.date >= today && b.status !== 'cancelled').length],
    ['turnirler', 'Turnirlərim', Trophy, data.tournaments.length],
    ['coin', 'MEYD10 Coin', Coins, data.tasks.filter((t) => t.eligible && !t.claimed).length, true],
    ['bildirisler', 'Bildirişlər', Bell, data.notifications.filter((n) => !n.read).length, true],
    ['ayarlar', 'Ayarlar', Settings],
  ];

  return (
    <>
      <CabHero u={u} rank={data.rank} onTab={go} />
      <section className="cab-sec">
        <div className="wrap cab-grid">
          <nav className="cab-nav" aria-label="Kabinet bölmələri">
            {tabs.map(([id, label, I, count, hot]) => (
              <button key={id} className={`cab-tab ${tab === id ? 'on' : ''}`} onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined}>
                {tab === id && <motion.span layoutId="cab-pill" className="cab-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <I />
                <span className="grow">{label}</span>
                {count > 0 && <span className={`cab-cnt ${hot ? 'hot' : ''}`}>{count}</span>}
              </button>
            ))}
            {!u.premium && (
              <Link href="/premium" className="cab-promo">
                <Crown />
                <b>Premium-a keç</b>
                <span className="tiny">Limitsiz elan, x2 coin, 10% endirim</span>
              </Link>
            )}
          </nav>
          <div className="cab-main" id="cab-main">
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }}>
                {tab === 'icmal' && <Overview data={{ ...data, user: u }} onTab={go} />}
                {tab === 'elanlar' && <MyListings listings={data.listings} />}
                {tab === 'muracietler' && <Applications incoming={data.incoming} outgoing={data.outgoing} />}
                {tab === 'rezervasiyalar' && <Bookings bookings={data.bookings} />}
                {tab === 'turnirler' && (data.tournaments.length ? (
                  <div className="cab-cards">{data.tournaments.map((t) => <TournamentCard key={t.id} t={t} />)}</div>
                ) : (
                  <div className="card"><Empty icon="🏆" title="Turnirdə iştirak etmirsən" text="Qeydiyyatı açıq turnirlərə bax, komandanla və ya tək qoşul.">
                    <Link href="/turnirler" className="btn btn-primary btn-sm">Turnirlərə bax</Link>
                  </Empty></div>
                ))}
                {tab === 'coin' && <CoinTab data={{ ...data, user: u }} />}
                {tab === 'bildirisler' && <NotificationsTab items={data.notifications} />}
                {tab === 'ayarlar' && <SettingsTab u={u} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}
