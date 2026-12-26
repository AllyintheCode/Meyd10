'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Users, Megaphone, CalendarCheck, Wallet, Crown, Flag, Mail, Trophy, Search, Plus, Pencil, Trash2, Eye, Check, X, Coins,
  Play, RotateCcw, Download, AlertTriangle, Upload, ExternalLink,
} from 'lucide-react';
import { useApp, useRun } from '../providers';
import { api, upload } from '../lib/api';
import { Avatar, PremiumBadge, Empty, Seg, StatusBadge, Modal, Field, Stars } from '../ui';
import { ChartCard, ColumnChart, BarList, StatTile, weekDelta, dayLabel } from '../panel/Charts';
import ArenaForm from '../panel/ArenaForm';
import { CATEGORIES, ACTIVE_CATS, AREAS } from '@/lib/constants';
import { niceDate, shortDate, dateTime, timeAgo, hourLabel, money, num } from '@/lib/util';

const ALL = [...CATEGORIES, ...ACTIVE_CATS];
const low = (s) => String(s || '').toLocaleLowerCase('az');
const azn = (v) => `${num(v)} ₼`;

// ───────────────────────── Ümumi parçalar ─────────────────────────
export function Head({ title, sub, children }) {
  return (
    <div className="adm-head">
      <div>
        <h1 className="adm-title">{title}</h1>
        {sub && <p className="small muted">{sub}</p>}
      </div>
      {children && <div className="row-wrap" style={{ gap: 10 }}>{children}</div>}
    </div>
  );
}

function SearchBox({ value, onChange, placeholder = 'Axtar...' }) {
  return (
    <div className="input-icon adm-search"><Search /><input className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} /></div>
  );
}

export function Toggle({ on, onClick, disabled, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!on} aria-label={label} title={label} className={`sw ${on ? 'on' : ''}`} onClick={onClick} disabled={disabled}>
      <i />
    </button>
  );
}

export function Confirm({ open, onClose, title, text, onOk, busy, okLabel = 'Sil', danger = true }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="muted">{text}</p>
      <div className="row" style={{ gap: 10, marginTop: 22, justifyContent: 'flex-end' }}>
        <button className="btn btn-dark" onClick={onClose}>İmtina</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} disabled={busy} onClick={onOk}>{danger ? <Trash2 /> : <Check />}{okLabel}</button>
      </div>
    </Modal>
  );
}

function Count({ n, of, label }) {
  return <span className="small muted">{n === of ? `${num(n)} ${label}` : `${num(n)} / ${num(of)} ${label}`}</span>;
}

// ───────────────────────── İcmal ─────────────────────────
export function Dashboard({ data }) {
  const k = data.kpi;
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useApp();
  // allowed: baza hələ demo məlumatdadır. toDemo=false (DEMO_MODE=0): sıfırlama demo-nu silib təmiz baza yaradır.
  const canReset = !!data.reset?.allowed;
  const toDemo = data.reset?.toDemo !== false;
  const doReset = async () => {
    setBusy(true);
    try {
      await api('/admin/reset', { method: 'POST' });
      toast(toDemo ? 'Demo məlumatlar bərpa olundu. Yenidən daxil olun.' : 'Demo məlumatlar silindi — sayt real istifadəyə hazırdır. Yenidən daxil olun.');
      window.location.href = '/giris?next=/admin';
    } catch (e) { toast(e.message, 'err'); setBusy(false); }
  };
  const rev14 = data.revenue.reduce((s, d) => s + d.value, 0);
  const su14 = data.signups.reduce((s, d) => s + d.value, 0);

  return (
    <div className="stack" style={{ gap: 22 }}>
      <Head title="İcmal" sub="Platformanın canlı vəziyyəti — bütün rəqəmlər real məlumatlardan hesablanır.">
        <a href="/api/admin/export" className="btn btn-ghost btn-sm"><Download />Eksport</a>
      </Head>
      <div className="adm-kpis">
        <StatTile label="İstifadəçilər" value={num(k.users)} sub={`+${k.newUsers7} son 7 gündə`} spark={data.signups.map((d) => d.value)} icon={<Users />} />
        <StatTile label="Gəlir (təsdiqlənmiş)" value={azn(k.revenue)} delta={weekDelta(data.revenue)} sub=" həftəlik" spark={data.revenue.map((d) => d.value)} icon={<Wallet />} />
        <StatTile label="Aktiv elanlar" value={num(k.listings)} sub={`${num(k.messages)} mesaj göndərilib`} icon={<Megaphone />} />
        <StatTile label="Rezervasiyalar" value={num(k.bookings)} sub={`${k.tournaments} aktiv turnir`} icon={<CalendarCheck />} />
      </div>
      <div className="adm-kpis">
        <StatTile label="Premium üzvlər" value={num(k.premium)} sub={k.users ? `${Math.round((k.premium / k.users) * 100)}% istifadəçi` : ''} icon={<Crown />} />
        <Link href="/admin/sikayetler" className="adm-klink"><StatTile label="Açıq şikayətlər" value={num(k.reports)} sub={k.reports ? 'Baxılmalıdır →' : 'Hamısı həll olunub'} icon={<Flag />} accent={k.reports > 0} /></Link>
        <Link href="/admin/mesajlar" className="adm-klink"><StatTile label="Yeni əlaqə mesajları" value={num(k.contacts)} sub={k.contacts ? 'Cavab gözləyir →' : 'Hamısı cavablanıb'} icon={<Mail />} accent={k.contacts > 0} /></Link>
        <Link href="/admin/turnirler" className="adm-klink"><StatTile label="Turnirlər" value={num(k.tournaments)} sub="qeydiyyat / canlı" icon={<Trophy />} /></Link>
      </div>

      <div className="bp-charts">
        <ChartCard title="Qeydiyyatlar" sub={`Son 14 gün · ${su14} yeni istifadəçi`} rows={data.signups.map((d) => [dayLabel(d.date), String(d.value)])}>
          <ColumnChart data={data.signups} format={(v) => String(v)} name="Qeydiyyat" />
        </ChartCard>
        <ChartCard title="Gəlir" sub={`Son 14 gün · ${azn(rev14)} təsdiqlənmiş rezervasiya`} rows={data.revenue.map((d) => [dayLabel(d.date), money(d.value)])}>
          <ColumnChart data={data.revenue} format={(v) => money(v)} name="Gəlir" />
        </ChartCard>
      </div>

      <div className="bp-charts">
        <ChartCard title="Kateqoriya üzrə gəlir" sub="Bütün dövr · ləğv olunmayan rezervasiyalar" rows={data.byCat.map((c) => [c.label, azn(c.value)])}>
          <BarList items={data.byCat} format={azn} />
        </ChartCard>
        <div className="card card-pad">
          <h3 className="vz-title" style={{ marginBottom: 14 }}>Son aktivlik</h3>
          <div className="adm-feed" data-lenis-prevent>
            {data.activity.map((a, i) => (
              <div key={i} className="adm-fi">
                <span className="adm-fe">{a.icon}</span>
                <span className="grow small clamp-1">{a.text}</span>
                <span className="tiny dim" suppressHydrationWarning>{timeAgo(a.t)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {canReset && (toDemo ? (
        <>
          <div className="adm-danger">
            <AlertTriangle />
            <div className="grow">
              <b>Demo məlumatları sıfırla</b>
              <span className="small muted">Bütün dəyişikliklər silinəcək və ilkin demo məlumatlar yenidən yaradılacaq. Bütün sessiyalar bağlanacaq.</span>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => setReset(true)}><RotateCcw />Sıfırla</button>
          </div>
          <Confirm open={reset} onClose={() => setReset(false)} title="Məlumatları sıfırla?" text="Bu əməliyyat bütün istifadəçi dəyişikliklərini silir və demo məlumatları bərpa edir. Davam edilsin?" onOk={doReset} busy={busy} okLabel="Sıfırla" />
        </>
      ) : (
        <>
          <div className="adm-danger">
            <AlertTriangle />
            <div className="grow">
              <b>Demo məlumatları sil və real rejimə keç</b>
              <span className="small muted">Demo istifadəçilər, elanlar, arenalar, turnirlər və mesajlar silinəcək — yalnız admin hesabı qalacaq (şifrə: ADMIN_PASSWORD). Bundan sonra bu düymə görünməyəcək.</span>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => setReset(true)}><RotateCcw />Real rejimə keç</button>
          </div>
          <Confirm open={reset} onClose={() => setReset(false)} title="Real rejimə keçilsin?" text="Bütün demo məlumatlar birdəfəlik silinəcək və sayt boş, real istifadəyə hazır vəziyyətə gələcək. Bu əməliyyat geri qaytarılmır." onOk={doReset} busy={busy} okLabel="Sil və keç" />
        </>
      ))}
    </div>
  );
}

// ───────────────────────── İstifadəçilər ─────────────────────────
export function UsersAdmin({ users, meId }) {
  const [run, busy] = useRun();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [coin, setCoin] = useState(null);
  const [amount, setAmount] = useState(100);
  const [del, setDel] = useState(null);
  const list = users.filter((u) => (role === 'all' || (role === 'banned' ? u.banned : u.role === role)) && (!q || low(u.name).includes(low(q)) || low(u.email).includes(low(q))));
  const patch = (u, body, ok) => run(`u${u.id}`, () => api(`/admin/users/${u.id}`, { method: 'PATCH', body }), { ok });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="İstifadəçilər" sub="Rolları idarə et, coin hədiyyə et, premium ver və ya hesabı blokla." />
      <div className="adm-bar">
        <SearchBox value={q} onChange={setQ} placeholder="Ad və ya e-mail..." />
        <Seg options={[['all', 'Hamısı'], ['user', 'Oyunçu'], ['business', 'Biznes'], ['admin', 'Admin'], ['banned', 'Bloklu']]} value={role} onChange={setRole} />
        <Count n={list.length} of={users.length} label="istifadəçi" />
      </div>
      <div className="table-wrap">
        <table className="table adm-table">
          <thead><tr><th>İstifadəçi</th><th>Rol</th><th>Premium</th><th style={{ textAlign: 'right' }}>Coin</th><th className="hide-m">Aktivlik</th><th className="hide-m">Qeydiyyat</th><th>Aktiv</th><th /></tr></thead>
          <tbody>
            {list.map((u) => {
              const self = u.id === meId;
              return (
                <tr key={u.id} className={u.banned ? 'adm-off' : ''}>
                  <td>
                    <div className="row" style={{ gap: 10 }}>
                      <Avatar user={u} size={36} />
                      <div style={{ minWidth: 0 }}>
                        <b className="small row" style={{ gap: 6 }}>{u.name}{self && <span className="badge b-neon">Sən</span>}</b>
                        <span className="tiny muted">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <select className="select adm-sel" value={u.role} disabled={self || !!busy} onChange={(e) => patch(u, { role: e.target.value }, 'Rol dəyişdirildi')} aria-label="Rol">
                      <option value="user">Oyunçu</option><option value="business">Biznes</option><option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <select className="select adm-sel" value={u.premium || ''} disabled={!!busy} onChange={(e) => patch(u, { premium: e.target.value || null }, e.target.value ? 'Premium aktivləşdirildi (30 gün)' : 'Premium ləğv edildi')} aria-label="Premium">
                      <option value="">—</option><option value="pro">Pro</option><option value="elite">Elite</option>
                    </select>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="adm-coin" onClick={() => { setCoin(u); setAmount(100); }} title="Coin əlavə et / çıx"><b className="mono">{num(u.coins)}</b><Coins /></button>
                  </td>
                  <td className="hide-m tiny muted">{u.listings} elan · {u.bookings} rez.</td>
                  <td className="hide-m tiny muted">{shortDate(u.createdAt)}</td>
                  <td><Toggle on={!u.banned} disabled={self || !!busy} label={u.banned ? 'Blokdan çıxar' : 'Blokla'} onClick={() => patch(u, { banned: !u.banned }, u.banned ? 'Hesab aktivləşdirildi' : 'Hesab bloklandı')} /></td>
                  <td>
                    <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                      <Link href={`/profil/${u.id}`} className="icon-btn adm-ib" aria-label="Profilə bax" target="_blank"><Eye /></Link>
                      {!self && <button className="icon-btn adm-ib danger" onClick={() => setDel(u)} aria-label="Sil"><Trash2 /></button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <Empty icon="🔎" title="Heç kim tapılmadı" text="Axtarışı və ya filtri dəyiş." />}
      </div>

      <Modal open={!!coin} onClose={() => setCoin(null)} title="Coin balansı" subtitle={coin ? `${coin.name} · hazırkı balans ${num(coin.coins)} 🪙` : ''}>
        <form className="stack" style={{ gap: 14 }} onSubmit={(e) => { e.preventDefault(); run('coin', () => api(`/admin/users/${coin.id}`, { method: 'PATCH', body: { coinsDelta: Number(amount) } }), { ok: `${Number(amount) > 0 ? '+' : ''}${amount} coin tətbiq olundu`, onOk: () => setCoin(null) }); }}>
          <div className="row-wrap" style={{ gap: 6 }}>{[-500, -100, 50, 100, 500, 1000].map((v) => <button type="button" key={v} className={`chip chip-sm ${Number(amount) === v ? 'on' : ''}`} onClick={() => setAmount(v)}>{v > 0 ? `+${v}` : v}</button>)}</div>
          <Field label="Miqdar (mənfi — çıxılır)"><input className="input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min={-100000} max={100000} /></Field>
          <p className="tiny muted">İstifadəçiyə bildiriş göndəriləcək. Balans 0-dan aşağı düşmür.</p>
          <div className="row" style={{ gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-dark" onClick={() => setCoin(null)}>İmtina</button>
            <button className="btn btn-primary" disabled={busy === 'coin' || !Number(amount)}><Coins />Tətbiq et</button>
          </div>
        </form>
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} title="İstifadəçini sil?" text={`${del?.name} hesabı, elanları, rezervasiyaları və mesajları birdəfəlik silinəcək.`} busy={busy === 'del'}
        onOk={() => run('del', () => api(`/admin/users/${del.id}`, { method: 'DELETE' }), { ok: 'İstifadəçi silindi', onOk: () => setDel(null) })} />
    </div>
  );
}

// ───────────────────────── Elanlar ─────────────────────────
export function ListingsAdmin({ listings }) {
  const [run, busy] = useRun();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('live');
  const [cat, setCat] = useState('all');
  const [del, setDel] = useState(null);
  const list = listings.filter((l) => (st === 'all' || (st === 'live' ? ['open', 'full'].includes(l.status) : st === 'featured' ? l.featured : ['closed', 'finished'].includes(l.status)))
    && (cat === 'all' || l.cat === cat) && (!q || low(l.title).includes(low(q)) || low(l.owner?.name).includes(low(q))));
  const patch = (l, body, ok) => run(`l${l.id}`, () => api(`/listings/${l.id}`, { method: 'PATCH', body }), { ok });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="Elanlar" sub="RəqibTap və Aktiv Həyat elanlarını moderasiya et, önə çıxar və ya bağla." />
      <div className="adm-bar">
        <SearchBox value={q} onChange={setQ} placeholder="Başlıq və ya müəllif..." />
        <Seg options={[['live', 'Aktiv'], ['featured', 'Önə çıxan'], ['past', 'Bağlı / bitmiş'], ['all', 'Hamısı']]} value={st} onChange={setSt} />
        <select className="select adm-filter" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kateqoriya"><option value="all">Bütün kateqoriyalar</option>{ALL.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</select>
        <Count n={list.length} of={listings.length} label="elan" />
      </div>
      <div className="table-wrap">
        <table className="table adm-table">
          <thead><tr><th>Elan</th><th className="hide-m">Tarix</th><th>Doluluq</th><th>Status</th><th>Önə çıxar</th><th /></tr></thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.id}>
                <td>
                  <div className="row" style={{ gap: 12 }}>
                    <span className="adm-emo">{l.catEmoji}</span>
                    <div style={{ minWidth: 0 }}>
                      <Link href={`/reqibtap/${l.id}`} target="_blank" className="hover-neon"><b className="small clamp-1" style={{ maxWidth: 340 }}>{l.title}</b></Link>
                      <span className="tiny muted">{l.owner?.name} · {l.catName} · {l.areaName}</span>
                    </div>
                  </div>
                </td>
                <td className="hide-m small">{niceDate(l.date)} · {l.time}</td>
                <td className="small mono">{l.count}/{l.slots}{l.pendingCount > 0 && <span className="tiny neon"> +{l.pendingCount}</span>}</td>
                <td>
                  {l.status === 'finished' ? <StatusBadge status="finished" /> : (
                    <select className="select adm-sel" value={l.status === 'full' ? 'open' : l.status} disabled={!!busy} onChange={(e) => patch(l, { status: e.target.value }, e.target.value === 'open' ? 'Elan açıldı' : 'Elan bağlandı')} aria-label="Status">
                      <option value="open">{l.status === 'full' ? 'Dolub' : 'Açıq'}</option><option value="closed">Bağlı</option>
                    </select>
                  )}
                </td>
                <td><Toggle on={l.featured} disabled={!!busy} label="Önə çıxar" onClick={() => patch(l, { featured: !l.featured }, l.featured ? 'Önə çıxarma ləğv edildi' : 'Elan önə çıxarıldı ⚡')} /></td>
                <td><div className="row" style={{ justifyContent: 'flex-end' }}><button className="icon-btn adm-ib danger" onClick={() => setDel(l)} aria-label="Sil"><Trash2 /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty icon="📣" title="Elan tapılmadı" text="Filtrləri dəyiş." />}
      </div>
      <Confirm open={!!del} onClose={() => setDel(null)} title="Elanı sil?" text={`"${del?.title}" elanı və bütün müraciətləri silinəcək.`} busy={busy === 'del'}
        onOk={() => run('del', () => api(`/listings/${del.id}`, { method: 'DELETE' }), { ok: 'Elan silindi', onOk: () => setDel(null) })} />
    </div>
  );
}

// ───────────────────────── Arenalar ─────────────────────────
export function ArenasAdmin({ arenas, owners }) {
  const [run, busy] = useRun();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('all');
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const list = arenas.filter((a) => (st === 'all' || (st === 'pending' ? !a.approved : st === 'featured' ? a.featured : a.approved))
    && (!q || low(a.name).includes(low(q)) || low(a.ownerName).includes(low(q))));
  const patch = (a, body, ok) => run(`a${a.id}`, () => api(`/arenas/${a.id}`, { method: 'PATCH', body }), { ok });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="Arenalar" sub="Obyektləri təsdiqlə, önə çıxar, redaktə et və ya yenisini əlavə et.">
        <button className="btn btn-primary btn-sm" onClick={() => setForm('new')}><Plus />Yeni arena</button>
      </Head>
      <div className="adm-bar">
        <SearchBox value={q} onChange={setQ} placeholder="Ad və ya sahib..." />
        <Seg options={[['all', 'Hamısı'], ['approved', 'Təsdiqli'], ['pending', 'Gözləyən'], ['featured', 'Önə çıxan']]} value={st} onChange={setSt} />
        <Count n={list.length} of={arenas.length} label="arena" />
      </div>
      <div className="table-wrap">
        <table className="table adm-table">
          <thead><tr><th>Arena</th><th className="hide-m">Sahibi</th><th style={{ textAlign: 'right' }}>Qiymət</th><th className="hide-m">Reytinq</th><th>Təsdiq</th><th>Önə çıxar</th><th /></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td>
                  <div className="row" style={{ gap: 12 }}>
                    <img src={a.cover} alt="" className="adm-thumb" />
                    <div style={{ minWidth: 0 }}>
                      <b className="small clamp-1">{a.name}</b>
                      <span className="tiny muted">{a.catEmoji} {a.catNames.join(', ')} · {a.areaName} · {a.hoursLabel}</span>
                    </div>
                  </div>
                </td>
                <td className="hide-m small">{a.ownerName}</td>
                <td style={{ textAlign: 'right' }} className="mono small"><b>{a.price} ₼</b></td>
                <td className="hide-m"><span className="row tiny" style={{ gap: 6 }}><Stars value={a.rating} size={12} /><b>{Number(a.rating || 0).toFixed(1)}</b><span className="dim">({a.reviewsCount || 0})</span></span></td>
                <td><Toggle on={a.approved} disabled={!!busy} label="Təsdiq" onClick={() => patch(a, { approved: !a.approved }, a.approved ? 'Arena gizlədildi' : 'Arena təsdiqləndi ✅')} /></td>
                <td><Toggle on={a.featured} disabled={!!busy} label="Önə çıxar" onClick={() => patch(a, { featured: !a.featured }, a.featured ? 'Önə çıxarma ləğv edildi' : 'Arena önə çıxarıldı ⚡')} /></td>
                <td>
                  <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                    <Link href={`/arenalar/${a.id}`} target="_blank" className="icon-btn adm-ib" aria-label="Bax"><Eye /></Link>
                    <button className="icon-btn adm-ib" onClick={() => setForm(a)} aria-label="Redaktə"><Pencil /></button>
                    <button className="icon-btn adm-ib danger" onClick={() => setDel(a)} aria-label="Sil"><Trash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty icon="🏟️" title="Arena tapılmadı" text="Filtrləri dəyiş." />}
      </div>
      {form && <ArenaForm key={form === 'new' ? 'new' : form.id} open onClose={() => setForm(null)} arena={form === 'new' ? null : form} owners={owners} />}
      <Confirm open={!!del} onClose={() => setDel(null)} title="Arenanı sil?" text={`"${del?.name}" ilə bağlı bütün rezervasiya və rəylər də silinəcək.`} busy={busy === 'del'}
        onOk={() => run('del', () => api(`/arenas/${del.id}`, { method: 'DELETE' }), { ok: 'Arena silindi', onOk: () => setDel(null) })} />
    </div>
  );
}

// ───────────────────────── Rezervasiyalar ─────────────────────────
export function BookingsAdmin({ bookings }) {
  const [run, busy] = useRun();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('all');
  const list = bookings.filter((b) => (st === 'all' || b.status === st) && (!q || low(b.user?.name).includes(low(q)) || low(b.arenaName).includes(low(q))));
  const sum = list.filter((b) => b.status === 'confirmed').reduce((s, b) => s + b.total, 0);
  const set = (b, status) => run(`b${b.id}`, () => api(`/bookings/${b.id}`, { method: 'PATCH', body: { status } }), { ok: status === 'confirmed' ? 'Təsdiqləndi' : 'Ləğv edildi' });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="Rezervasiyalar" sub="Bütün arenaların rezervasiyaları — təsdiqlə və ya ləğv et." />
      <div className="adm-bar">
        <SearchBox value={q} onChange={setQ} placeholder="Müştəri və ya arena..." />
        <Seg options={[['all', 'Hamısı'], ['pending', 'Gözləyir'], ['confirmed', 'Təsdiqli'], ['cancelled', 'Ləğv']]} value={st} onChange={setSt} />
        <span className="small muted">{list.length} rezervasiya · təsdiqli: <b className="neon">{azn(sum)}</b></span>
      </div>
      <div className="table-wrap">
        <table className="table adm-table">
          <thead><tr><th>#</th><th>Müştəri</th><th>Arena</th><th>Tarix</th><th className="hide-m">Saat</th><th style={{ textAlign: 'right' }}>Məbləğ</th><th>Status</th><th /></tr></thead>
          <tbody>
            {list.map((b) => (
              <tr key={b.id}>
                <td className="tiny dim mono">{b.id}</td>
                <td><div className="row" style={{ gap: 8 }}><Avatar user={b.user} size={30} /><span className="small">{b.user?.name || '—'}</span></div></td>
                <td className="small">{b.arenaName}</td>
                <td className="small">{niceDate(b.date)}</td>
                <td className="hide-m small mono">{hourLabel(b.hour)}–{hourLabel(b.hour + b.hours)}</td>
                <td style={{ textAlign: 'right' }} className="mono small"><b>{money(b.total)}</b></td>
                <td><StatusBadge status={b.status} /></td>
                <td>
                  {b.status !== 'cancelled' && (
                    <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                      {b.status === 'pending' && <button className="icon-btn adm-ib ok" disabled={!!busy} onClick={() => set(b, 'confirmed')} aria-label="Təsdiqlə"><Check /></button>}
                      <button className="icon-btn adm-ib danger" disabled={!!busy} onClick={() => set(b, 'cancelled')} aria-label="Ləğv et"><X /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty icon="📅" title="Rezervasiya tapılmadı" text="Filtrləri dəyiş." />}
      </div>
    </div>
  );
}

// ───────────────────────── Turnirlər ─────────────────────────
const T_IMAGES = ['t-futbol', 't-basket', 't-boks', 't-eafc', 't-bilyard', 't-nerd', 'trophy', 'w-stadium', 'w-arena', 'w-gaming'].map((n) => `/media/img/${n}.webp`);

function TournamentForm({ t, onClose }) {
  const [run, busy] = useRun();
  const { toast } = useApp();
  const fileRef = useRef(null);
  const [pct, setPct] = useState(null);
  const [f, setF] = useState(() => (t ? {
    name: t.name, cat: t.cat, mode: t.mode, size: t.size, startDate: t.startDate, endDate: t.endDate, prize: t.prize, entryFee: t.entryFee,
    image: t.image, area: t.area, venue: t.venue || '', description: t.description || '', rules: (t.rules || []).join('\n'),
  } : { name: '', cat: 'futbol', mode: 'team', size: 8, startDate: '', endDate: '', prize: '', entryFee: 0, image: T_IMAGES[0], area: 'nesimi', venue: '', description: '', rules: '' }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try { setPct(0); const r = await upload(file, setPct); setF((p) => ({ ...p, image: r.url })); } catch (err) { toast(err.message, 'err'); } finally { setPct(null); }
  };
  const save = (e) => {
    e.preventDefault();
    const body = { ...f, size: Number(f.size), entryFee: Number(f.entryFee) };
    run('save', () => api(t ? `/tournaments/${t.id}` : '/tournaments', { method: t ? 'PATCH' : 'POST', body }), { ok: t ? 'Turnir yeniləndi' : 'Turnir yaradıldı 🏆', onOk: onClose });
  };
  const locked = t && t.status !== 'upcoming';
  return (
    <Modal open onClose={onClose} wide title={t ? 'Turniri redaktə et' : 'Yeni turnir'} subtitle={t ? t.name : 'Yaradılan turnir dərhal /turnirler səhifəsində görünəcək'}>
      <form className="stack" style={{ gap: 16 }} onSubmit={save}>
        <Field label="Turnirin adı"><input className="input" value={f.name} onChange={set('name')} maxLength={90} placeholder="Məs: MEYD10 Winter Cup" required /></Field>
        <div className="af-g3">
          <Field label="Kateqoriya"><select className="select" value={f.cat} onChange={set('cat')}>{ALL.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</select></Field>
          <Field label="Format"><select className="select" value={f.mode} onChange={set('mode')} disabled={locked}><option value="team">Komanda</option><option value="solo">Fərdi</option></select></Field>
          <Field label="İştirakçı sayı"><select className="select" value={f.size} onChange={set('size')} disabled={locked}>{[4, 8, 16, 32].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
          <Field label="Giriş haqqı (₼)"><input className="input" type="number" min={0} max={1000} value={f.entryFee} onChange={set('entryFee')} /></Field>
        </div>
        <div className="af-g3">
          <Field label="Başlayır"><input className="input" type="date" value={f.startDate} onChange={set('startDate')} required /></Field>
          <Field label="Bitir"><input className="input" type="date" value={f.endDate} min={f.startDate} onChange={set('endDate')} /></Field>
          <Field label="Ərazi"><select className="select" value={f.area} onChange={set('area')}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
          <Field label="Mükafat"><input className="input" value={f.prize} onChange={set('prize')} maxLength={60} placeholder="1 500 ₼ + kubok" /></Field>
        </div>
        <Field label="Məkan"><input className="input" value={f.venue} onChange={set('venue')} maxLength={90} placeholder="Məs: Baku Arena Futbol" /></Field>
        <Field label="Təsvir"><textarea className="textarea" value={f.description} onChange={set('description')} maxLength={1500} /></Field>
        <Field label="Qaydalar" hint="Hər sətir — bir qayda (12-yə qədər)"><textarea className="textarea" value={f.rules} onChange={set('rules')} placeholder={'Matç 2×20 dəqiqə\nHər komandada 5 əsas + 2 ehtiyat'} /></Field>
        <Field label="Örtük şəkli">
          <div className="adm-timgs">
            {[...new Set([f.image, ...T_IMAGES])].filter(Boolean).map((src) => (
              <button type="button" key={src} className={f.image === src ? 'on' : ''} onClick={() => setF({ ...f, image: src })}><img src={src} alt="" />{f.image === src && <Check />}</button>
            ))}
            <button type="button" className="adm-tup" onClick={() => fileRef.current?.click()} disabled={pct !== null}><Upload />{pct !== null ? `${pct}%` : 'Yüklə'}</button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        </Field>
        <div className="row" style={{ gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-dark" onClick={onClose}>İmtina</button>
          <button className="btn btn-primary" disabled={busy === 'save' || pct !== null}>{busy === 'save' ? <span className="spinner" /> : <Check />}{t ? 'Yadda saxla' : 'Turnir yarat'}</button>
        </div>
      </form>
    </Modal>
  );
}

export function TournamentsAdmin({ tournaments }) {
  const [run, busy] = useRun();
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [st, setSt] = useState('all');
  const list = tournaments.filter((t) => st === 'all' || t.status === st);
  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="Turnirlər" sub="Turnir yarat, qeydiyyatı bağla və püşkatmanı başlat. Matç nəticələri turnir səhifəsində daxil edilir.">
        <button className="btn btn-primary btn-sm" onClick={() => setForm('new')}><Plus />Yeni turnir</button>
      </Head>
      <div className="adm-bar">
        <Seg options={[['all', 'Hamısı'], ['upcoming', 'Qeydiyyat'], ['active', 'Canlı'], ['finished', 'Bitmiş']]} value={st} onChange={setSt} />
        <Count n={list.length} of={tournaments.length} label="turnir" />
      </div>
      <div className="adm-tgrid">
        {list.map((t) => (
          <div key={t.id} className="adm-t">
            <div className="adm-t-img"><img src={t.image} alt="" /><StatusBadge status={t.status} /></div>
            <div className="adm-t-b">
              <b className="clamp-1">{t.catEmoji} {t.name}</b>
              <span className="tiny muted">{niceDate(t.startDate)} · {t.areaName} · {t.mode === 'team' ? 'Komanda' : 'Fərdi'}</span>
              <div className="adm-t-prog">
                <div className="bar"><i style={{ width: `${(t.count / t.size) * 100}%` }} /></div>
                <span className="tiny mono">{t.count}/{t.size}</span>
              </div>
              {t.winner && <span className="small">🏆 Çempion: <b className="neon">{t.winner.name}</b></span>}
              <div className="row-wrap" style={{ gap: 6, marginTop: 'auto' }}>
                <Link href={`/turnirler/${t.id}`} target="_blank" className="icon-btn adm-ib" aria-label={t.status === 'active' ? 'Nəticələri daxil et' : 'Turnirə bax'} title={t.status === 'active' ? 'Nəticələri daxil et' : 'Bax'}><ExternalLink /></Link>
                <button className="btn btn-dark btn-sm" onClick={() => setForm(t)}><Pencil />Redaktə</button>
                {t.status === 'upcoming' && <button className="btn btn-primary btn-sm" disabled={!!busy || t.count < 2} title={t.count < 2 ? 'Ən azı 2 iştirakçı lazımdır' : ''} onClick={() => run(`s${t.id}`, () => api(`/tournaments/${t.id}/start`, { method: 'POST' }), { ok: 'Turnir başladı! Püşkatma hazırdır 🎲' })}><Play />Başlat</button>}
                <button className="icon-btn adm-ib danger" onClick={() => setDel(t)} aria-label="Sil"><Trash2 /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!list.length && <div className="card"><Empty icon="🏆" title="Turnir yoxdur" text="Yeni turnir yarat." /></div>}
      {form && <TournamentForm key={form === 'new' ? 'new' : form.id} t={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      <Confirm open={!!del} onClose={() => setDel(null)} title="Turniri sil?" text={`"${del?.name}" silinəcək və iştirakçılara bildiriş göndəriləcək.`} busy={busy === 'del'}
        onOk={() => run('del', () => api(`/tournaments/${del.id}`, { method: 'DELETE' }), { ok: 'Turnir silindi', onOk: () => setDel(null) })} />
    </div>
  );
}

// ───────────────────────── Şikayətlər ─────────────────────────
const T_LABEL = { user: 'İstifadəçi', listing: 'Elan', arena: 'Arena' };
export function ReportsAdmin({ reports }) {
  const [run, busy] = useRun();
  const [st, setSt] = useState('open');
  const list = reports.filter((r) => st === 'all' || r.status === st);
  const set = (r, status) => run(`r${r.id}`, () => api(`/admin/reports/${r.id}`, { method: 'PATCH', body: { status } }), { ok: status === 'resolved' ? 'Həll olundu ✅' : status === 'rejected' ? 'Şikayət rədd edildi' : 'Yenidən açıldı' });
  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="Şikayətlər" sub="İstifadəçi, elan və arena şikayətlərini araşdır. Şikayətçiyə nəticə barədə bildiriş gedir." />
      <div className="adm-bar">
        <Seg options={[['open', `Açıq (${reports.filter((r) => r.status === 'open').length})`], ['resolved', 'Həll olunub'], ['rejected', 'Rədd edilib'], ['all', 'Hamısı']]} value={st} onChange={setSt} />
      </div>
      {list.length ? (
        <div className="stack" style={{ gap: 10 }}>
          {list.map((r) => (
            <div key={r.id} className={`adm-rep ${r.status}`}>
              <span className="adm-rep-ic"><Flag /></span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row-wrap" style={{ gap: 8 }}>
                  <span className="badge">{T_LABEL[r.targetType]}</span>
                  {r.href ? <Link href={r.href} target="_blank" className="hover-neon"><b>{r.target}</b></Link> : <b>{r.target}</b>}
                  <StatusBadge status={r.status === 'rejected' ? 'rejected' : r.status === 'resolved' ? 'resolved' : 'pending'} />
                </div>
                <p className="small" style={{ margin: '8px 0', color: '#cdd5d1' }}>“{r.reason}”</p>
                <span className="tiny muted">Şikayətçi: {r.reporter?.name || '—'} · <span suppressHydrationWarning>{timeAgo(r.createdAt)}</span></span>
              </div>
              <div className="adm-rep-act">
                {r.status === 'open' ? (
                  <>
                    <button className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => set(r, 'resolved')}><Check />Həll olundu</button>
                    <button className="btn btn-dark btn-sm" disabled={!!busy} onClick={() => set(r, 'rejected')}><X />Rədd et</button>
                  </>
                ) : <button className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => set(r, 'open')}><RotateCcw />Yenidən aç</button>}
              </div>
            </div>
          ))}
        </div>
      ) : <div className="card"><Empty icon="✅" title="Şikayət yoxdur" text={st === 'open' ? 'Hazırda baxılmalı şikayət yoxdur.' : 'Bu statusda şikayət yoxdur.'} /></div>}
    </div>
  );
}

// ───────────────────────── Əlaqə mesajları ─────────────────────────
export function ContactsAdmin({ contacts }) {
  const [run, busy] = useRun();
  const [st, setSt] = useState('new');
  const [del, setDel] = useState(null);
  const list = contacts.filter((c) => st === 'all' || (st === 'new' ? !c.handled : c.handled));
  return (
    <div className="stack" style={{ gap: 18 }}>
      <Head title="Əlaqə mesajları" sub="/elaqe formundan gələn mesajlar." />
      <div className="adm-bar">
        <Seg options={[['new', `Yeni (${contacts.filter((c) => !c.handled).length})`], ['done', 'Cavablanıb'], ['all', 'Hamısı']]} value={st} onChange={setSt} />
      </div>
      {list.length ? (
        <div className="adm-contacts">
          {list.map((c) => (
            <div key={c.id} className={`adm-ct ${c.handled ? 'done' : ''}`}>
              <div className="row between" style={{ gap: 10 }}>
                <div className="row" style={{ gap: 10, minWidth: 0 }}>
                  <Avatar user={{ name: c.name }} size={38} />
                  <div style={{ minWidth: 0 }}><b className="small clamp-1">{c.name}</b><span className="tiny muted clamp-1">{c.email}</span></div>
                </div>
                <span className="badge">{c.subject}</span>
              </div>
              <p className="small" style={{ color: '#cdd5d1', whiteSpace: 'pre-wrap' }}>{c.message}</p>
              <div className="row between" style={{ marginTop: 'auto', gap: 8 }}>
                <span className="tiny dim">{dateTime(c.createdAt)}</span>
                <div className="row" style={{ gap: 6 }}>
                  <a href={`mailto:${c.email}?subject=${encodeURIComponent(`Re: ${c.subject} — MEYD10`)}`} className="btn btn-ghost btn-sm"><Mail />Cavabla</a>
                  <button className={`btn btn-sm ${c.handled ? 'btn-dark' : 'btn-primary'}`} disabled={!!busy} onClick={() => run(`c${c.id}`, () => api(`/admin/contacts/${c.id}`, { method: 'PATCH', body: { handled: !c.handled } }), { ok: c.handled ? 'Yeni kimi işarələndi' : 'Cavablanmış kimi işarələndi' })}>
                    {c.handled ? <RotateCcw /> : <Check />}{c.handled ? 'Geri al' : 'Cavablandı'}
                  </button>
                  <button className="icon-btn adm-ib danger" onClick={() => setDel(c)} aria-label="Sil"><Trash2 /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : <div className="card"><Empty icon="📭" title="Mesaj yoxdur" text="Yeni əlaqə mesajı gələndə burada görünəcək." /></div>}
      <Confirm open={!!del} onClose={() => setDel(null)} title="Mesajı sil?" text={`${del?.name} tərəfindən göndərilən mesaj silinəcək.`} busy={busy === 'del'}
        onOk={() => run('del', () => api(`/admin/contacts/${del.id}`, { method: 'DELETE' }), { ok: 'Mesaj silindi', onOk: () => setDel(null) })} />
    </div>
  );
}
