'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus, Wallet, CalendarCheck, Clock, Star, Building2, Check, X, Pencil, Trash2, Zap, Eye, MessageCircle, MapPin, Sparkles,
} from 'lucide-react';
import { useApp, useRun } from '../providers';
import { api } from '../lib/api';
import { Avatar, Empty, Seg, StatusBadge, Modal, Stars, Tabs } from '../ui';
import { ChartCard, ColumnChart, StatTile, Meter, weekDelta, dayLabel } from '../panel/Charts';
import ArenaForm from '../panel/ArenaForm';
import { ARENA_PROMO_COST } from '@/lib/constants';
import { niceDate, hourLabel, money, num, ymd, timeAgo } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const TAB_IDS = ['icmal', 'rezervasiyalar', 'obyektler', 'reyler'];

function BookingActions({ b, run, busy, compact }) {
  const set = (status) => run(`b${b.id}${status}`, () => api(`/bookings/${b.id}`, { method: 'PATCH', body: { status } }), { ok: status === 'confirmed' ? 'Rezervasiya təsdiqləndi ✅' : 'Rezervasiya ləğv edildi' });
  if (b.status === 'cancelled') return <span className="tiny dim">—</span>;
  return (
    <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
      {b.status === 'pending' && <button className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => set('confirmed')} aria-label="Təsdiqlə"><Check />{!compact && 'Təsdiqlə'}</button>}
      <button className="btn btn-dark btn-sm" disabled={!!busy} onClick={() => set('cancelled')} aria-label="Ləğv et"><X />{!compact && 'Ləğv et'}</button>
    </div>
  );
}

function Overview({ data, run, busy, go }) {
  const k = data.kpi;
  const pending = data.bookings.filter((b) => b.status === 'pending').slice(0, 5);
  const revDelta = weekDelta(data.revenueSeries);
  const bkDelta = weekDelta(data.bookingSeries);
  const rev14 = data.revenueSeries.reduce((s, d) => s + d.value, 0);
  const bk14 = data.bookingSeries.reduce((s, d) => s + d.value, 0);
  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="bp-kpis">
        <StatTile label="Gəlir · 30 gün" value={`${num(k.revenue30)} ₼`} delta={revDelta} sub=" həftəlik" spark={data.revenueSeries.map((d) => d.value)} icon={<Wallet />} />
        <StatTile label="Rezervasiyalar · 30 gün" value={num(k.bookings30)} delta={bkDelta} sub=" həftəlik" spark={data.bookingSeries.map((d) => d.value)} icon={<CalendarCheck />} />
        <button className="bp-kbtn" onClick={() => go('rezervasiyalar')}>
          <StatTile label="Təsdiq gözləyən" value={num(k.pending)} sub={k.pending ? 'Cavab ver →' : 'Hamısı cavablanıb'} icon={<Clock />} accent={k.pending > 0} />
        </button>
        <div className="vz-stat">
          <Meter value={k.occupancy} label="Doluluq · son 14 gün" sub="Rezerv olunan saat / iş saatı" />
          <div className="row" style={{ gap: 8, marginTop: 'auto' }}><Star style={{ width: 16, color: 'var(--gold)', fill: 'var(--gold)' }} /><span className="small"><b>{k.rating || '—'}</b> <span className="muted">orta reytinq</span></span></div>
        </div>
      </div>

      <div className="bp-charts">
        <ChartCard title="Gəlir" sub={`Son 14 gün · cəmi ${num(rev14)} ₼ (təsdiqlənmiş)`} rows={data.revenueSeries.map((d) => [dayLabel(d.date), money(d.value)])}>
          <ColumnChart data={data.revenueSeries} format={(v) => money(v)} name="Gəlir" />
        </ChartCard>
        <ChartCard title="Rezervasiyalar" sub={`Son 14 gün · cəmi ${bk14}`} rows={data.bookingSeries.map((d) => [dayLabel(d.date), String(d.value)])}>
          <ColumnChart data={data.bookingSeries} format={(v) => String(v)} name="Rezervasiya" />
        </ChartCard>
      </div>

      <div className="bp-charts">
        <div className="card card-pad">
          <div className="row between" style={{ marginBottom: 14 }}>
            <h3 className="cab-h3">Təsdiq gözləyənlər</h3>
            <button className="link-arrow small" onClick={() => go('rezervasiyalar')}>Hamısı</button>
          </div>
          {pending.length ? (
            <div className="stack" style={{ gap: 8 }}>
              {pending.map((b) => (
                <div key={b.id} className="bp-pend">
                  <Avatar user={b.user} size={40} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <b className="small clamp-1">{b.user?.name} · {b.arenaName}</b>
                    <span className="tiny muted">{niceDate(b.date)} · {hourLabel(b.hour)}–{hourLabel(b.hour + b.hours)} · {money(b.total)}</span>
                  </div>
                  <BookingActions b={b} run={run} busy={busy} compact />
                </div>
              ))}
            </div>
          ) : <p className="small muted">Gözləyən rezervasiya yoxdur 🎉</p>}
        </div>
        <div className="card card-pad">
          <div className="row between" style={{ marginBottom: 14 }}>
            <h3 className="cab-h3">Son rəylər</h3>
            <button className="link-arrow small" onClick={() => go('reyler')}>Hamısı</button>
          </div>
          {data.reviews.length ? (
            <div className="stack" style={{ gap: 12 }}>
              {data.reviews.slice(0, 3).map((r) => (
                <div key={r.id} className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                  <Avatar user={r.user} size={36} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row between"><b className="small">{r.user?.name}</b><Stars value={r.rating} size={12} /></div>
                    <p className="small muted clamp-2">{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="small muted">Hələ rəy yoxdur.</p>}
        </div>
      </div>
    </div>
  );
}

function BookingsTab({ data, run, busy }) {
  const today = ymd();
  const [st, setSt] = useState('all');
  const [when, setWhen] = useState('up');
  const [arena, setArena] = useState('all');
  const list = data.bookings.filter((b) => (st === 'all' || b.status === st)
    && (arena === 'all' || b.arenaId === Number(arena))
    && (when === 'all' || (when === 'up' ? b.date >= today : b.date < today)))
    .sort((a, b) => (when === 'up' ? `${a.date}${String(a.hour).padStart(2, '0')}`.localeCompare(`${b.date}${String(b.hour).padStart(2, '0')}`) : 0));
  const sum = list.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.total, 0);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="bp-filters">
        <Seg options={[['up', 'Gələcək'], ['past', 'Keçmiş'], ['all', 'Hamısı']]} value={when} onChange={setWhen} />
        <select className="select" value={st} onChange={(e) => setSt(e.target.value)} aria-label="Status"><option value="all">Bütün statuslar</option><option value="pending">Gözləyir</option><option value="confirmed">Təsdiqlənib</option><option value="cancelled">Ləğv edilib</option></select>
        {data.arenas.length > 1 && <select className="select" value={arena} onChange={(e) => setArena(e.target.value)} aria-label="Obyekt"><option value="all">Bütün obyektlər</option>{data.arenas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>}
        <span className="small muted" style={{ marginLeft: 'auto' }}>{list.length} rezervasiya · <b className="neon">{num(sum)} ₼</b></span>
      </div>
      {list.length ? (
        <div className="table-wrap">
          <table className="table bp-table">
            <thead><tr><th>Müştəri</th><th>Obyekt</th><th>Tarix</th><th>Saat</th><th style={{ textAlign: 'right' }}>Məbləğ</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <Avatar user={b.user} size={34} />
                      <div style={{ minWidth: 0 }}>
                        <b className="small">{b.user?.name || '—'}</b>
                        {b.note ? <span className="tiny muted clamp-1" style={{ maxWidth: 200 }}>“{b.note}”</span> : <Link href={`/mesajlar?to=${b.userId}`} className="tiny dim hover-neon row" style={{ gap: 4 }}><MessageCircle style={{ width: 12 }} />Yaz</Link>}
                      </div>
                    </div>
                  </td>
                  <td className="small">{b.arenaName}</td>
                  <td className="small">{niceDate(b.date)}</td>
                  <td className="small mono">{hourLabel(b.hour)}–{hourLabel(b.hour + b.hours)}</td>
                  <td style={{ textAlign: 'right' }} className="mono"><b>{money(b.total)}</b></td>
                  <td><StatusBadge status={b.status} /></td>
                  <td><BookingActions b={b} run={run} busy={busy} compact /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="card"><Empty icon="📅" title="Rezervasiya tapılmadı" text="Filtrləri dəyiş və ya obyektini önə çıxararaq daha çox müştəri qazan." /></div>}
    </div>
  );
}

function ArenasTab({ data, run, busy, onEdit, onNew }) {
  const { user, setUser } = useApp();
  const [del, setDel] = useState(null);
  const promote = (a) => run(`p${a.id}`, () => api(`/arenas/${a.id}/promote`, { method: 'POST' }), {
    ok: `${a.name} önə çıxarıldı ⚡`, onOk: (r) => user && setUser({ ...user, coins: r.coins }),
  });
  const remove = () => run('del', () => api(`/arenas/${del.id}`, { method: 'DELETE' }), { ok: 'Obyekt silindi', onOk: () => setDel(null) });
  return (
    <>
      <div className="bp-arenas">
        {data.arenas.map((a, i) => (
          <motion.div key={a.id} className="bp-ar" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}>
            <div className="bp-ar-img">
              <img src={a.cover} alt="" />
              <div className="bp-ar-badges">
                {a.featured && <span className="badge b-solid"><Zap />Önə çıxıb</span>}
                {!a.approved && <span className="badge b-amber">Moderasiyada</span>}
                {a.video && <span className="badge">🎬 Video</span>}
              </div>
            </div>
            <div className="bp-ar-b">
              <div className="row between" style={{ gap: 10 }}>
                <b className="clamp-1" style={{ fontSize: 17 }}>{a.name}</b>
                <span className="row tiny" style={{ gap: 4, flex: 'none' }}><Star style={{ width: 13, color: 'var(--gold)', fill: 'var(--gold)' }} />{a.rating || '—'} <span className="dim">({a.reviewsCount || 0})</span></span>
              </div>
              <div className="row-wrap tiny muted" style={{ gap: 12 }}>
                <span className="row" style={{ gap: 4 }}><MapPin style={{ width: 13 }} />{a.areaName}</span>
                <span className="row" style={{ gap: 4 }}><Clock style={{ width: 13 }} />{a.hoursLabel}</span>
                <span>{a.catEmoji} {a.catNames.join(', ')}</span>
              </div>
              <div className="row between" style={{ marginTop: 4 }}>
                <span><b className="f-head neon" style={{ fontSize: 20 }}>{a.price} ₼</b><span className="tiny muted"> / saat</span></span>
                <span className="tiny muted">{data.bookings.filter((b) => b.arenaId === a.id && b.status !== 'cancelled').length} rezervasiya</span>
              </div>
              <div className="bp-ar-act">
                <button className="btn btn-dark btn-sm" onClick={() => onEdit(a)}><Pencil />Redaktə</button>
                <Link href={`/arenalar/${a.id}`} className="btn btn-ghost btn-sm"><Eye />Bax</Link>
                {!a.featured && <button className="btn btn-ghost btn-sm" disabled={busy === `p${a.id}`} onClick={() => promote(a)} title={`${ARENA_PROMO_COST} coin`}><Zap />Önə çıxar · {ARENA_PROMO_COST}🪙</button>}
                <button className="icon-btn bp-del" onClick={() => setDel(a)} aria-label="Sil"><Trash2 /></button>
              </div>
            </div>
          </motion.div>
        ))}
        <button className="bp-new" onClick={onNew}>
          <span><Plus /></span>
          <b>Yeni obyekt əlavə et</b>
          <span className="small muted">Şəkil, video, qiymət və iş saatları ilə</span>
        </button>
      </div>
      <Modal open={!!del} onClose={() => setDel(null)} title="Obyekti sil" subtitle={del?.name}>
        <p className="muted">Obyektlə birlikdə bütün rezervasiyalar və rəylər də silinəcək. Bu əməliyyat geri qaytarılmır.</p>
        <div className="row" style={{ gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn btn-dark" onClick={() => setDel(null)}>İmtina</button>
          <button className="btn btn-danger" disabled={busy === 'del'} onClick={remove}><Trash2 />Sil</button>
        </div>
      </Modal>
    </>
  );
}

function ReviewsTab({ reviews }) {
  if (!reviews.length) return <div className="card"><Empty icon="⭐" title="Hələ rəy yoxdur" text="Müştərilər rezervasiyadan sonra obyektini qiymətləndirə bilər." /></div>;
  const avg = Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="card card-pad row" style={{ gap: 18 }}>
        <b className="f-head" style={{ fontSize: 44, lineHeight: 1 }}>{avg}</b>
        <div><Stars value={avg} size={18} /><span className="small muted" style={{ display: 'block' }}>{reviews.length} rəy əsasında</span></div>
      </div>
      {reviews.map((r) => (
        <div key={r.id} className="cab-row">
          <Avatar user={r.user} size={44} />
          <div className="grow">
            <div className="row between wrap-m" style={{ gap: 8 }}>
              <span><b>{r.user?.name}</b> <span className="tiny muted">· {r.arenaName}</span></span>
              <Stars value={r.rating} size={14} />
            </div>
            <p className="small" style={{ color: '#cdd5d1' }}>{r.text}</p>
            <span className="tiny dim" suppressHydrationWarning>{timeAgo(r.createdAt)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BusinessPanel({ data, tab: initialTab, ownerName }) {
  const [run, busy] = useRun();
  const [tab, setTab] = useState(TAB_IDS.includes(initialTab) ? initialTab : 'icmal');
  const [form, setForm] = useState(null); // null | 'new' | arena
  useEffect(() => { if (TAB_IDS.includes(initialTab)) setTab(initialTab); }, [initialTab]);
  const go = (t) => { setTab(t); window.history.replaceState(null, '', t === 'icmal' ? '/business/panel' : `/business/panel?tab=${t}`); };
  const pending = data.bookings.filter((b) => b.status === 'pending').length;

  return (
    <>
      <section className="bp-hero">
        <video className="bp-bg" src="/media/v/v-stadium.mp4" autoPlay muted loop playsInline />
        <div className="bp-shade" />
        <div className="wrap bp-hero-in">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
            <span className="eyebrow">MEYD10 Business</span>
            <h1 className="bp-title">Salam, {ownerName.split(' ')[0]} <span className="wave">👋</span></h1>
            <p className="muted">{data.arenas.length} obyekt · {pending ? <><b className="neon">{pending} rezervasiya</b> təsdiq gözləyir</> : 'bütün rezervasiyalar cavablanıb'} · balans <b>{num(data.coins)} 🪙</b></p>
          </motion.div>
          <motion.div className="row" style={{ gap: 10 }} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
            <button className="btn btn-primary" onClick={() => setForm('new')}><Plus />Yeni obyekt</button>
            <Link href="/business" className="btn btn-ghost"><Sparkles />Business haqqında</Link>
          </motion.div>
        </div>
      </section>

      <section className="cab-sec">
        <div className="wrap stack" style={{ gap: 22 }}>
          <Tabs value={tab} onChange={go} tabs={[
            { id: 'icmal', label: 'İcmal' },
            { id: 'rezervasiyalar', label: 'Rezervasiyalar', count: pending },
            { id: 'obyektler', label: 'Obyektlər', count: data.arenas.length },
            { id: 'reyler', label: 'Rəylər', count: data.reviews.length },
          ]} />
          {!data.arenas.length && tab !== 'obyektler' ? (
            <div className="card">
              <Empty icon="🏟️" title="Hələ obyektin yoxdur" text="İlk obyektini əlavə et — şəkillər, video tur, qiymət və iş saatları ilə. Dərhal saytda görünəcək.">
                <button className="btn btn-primary" onClick={() => setForm('new')}><Building2 />Obyekt əlavə et</button>
              </Empty>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                {tab === 'icmal' && <Overview data={data} run={run} busy={busy} go={go} />}
                {tab === 'rezervasiyalar' && <BookingsTab data={data} run={run} busy={busy} />}
                {tab === 'obyektler' && <ArenasTab data={data} run={run} busy={busy} onEdit={setForm} onNew={() => setForm('new')} />}
                {tab === 'reyler' && <ReviewsTab reviews={data.reviews} />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {form && <ArenaForm key={form === 'new' ? 'new' : form.id} open onClose={() => setForm(null)} arena={form === 'new' ? null : form} onSaved={() => go('obyektler')} />}
    </>
  );
}
