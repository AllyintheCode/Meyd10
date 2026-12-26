'use client';
import Link from 'next/link';
import { MapPin, Gauge, Wallet, ArrowUpRight, Play, Clock, Users, Trophy, Zap, CalendarDays } from 'lucide-react';
import { Avatar, PremiumBadge, StatusBadge } from './ui';
import { SpotCard } from './motion';
import { niceDate, shortDate } from '@/lib/util';
import { typeName } from '@/lib/constants';

export function ListingCard({ l }) {
  const left = Math.max(0, l.slots - l.count);
  const pct = Math.min(100, (l.count / l.slots) * 100);
  return (
    <SpotCard as={Link} href={`/reqibtap/${l.id}`} className="lcard card card-hover zoom-hover" data-cursor="BAX">
      <div className="lc-media media-cover shade">
        <img src={l.image} alt="" loading="lazy" decoding="async" />
        <div className="lc-top">
          <span className="badge b-glass">{l.catEmoji} {l.catName}</span>
          {l.boosted && <span className="badge b-solid"><Zap />Önə çıxan</span>}
        </div>
        <div className="lc-when">
          <b suppressHydrationWarning>{niceDate(l.date)}</b>
          <span>{l.time}</span>
        </div>
      </div>
      <div className="lc-body">
        <span className="lc-type">{typeName(l.type)}</span>
        <h4 className="clamp-2">{l.title}</h4>
        <div className="lc-meta">
          <span><MapPin />{l.areaName}</span>
          <span><Gauge />{l.level}</span>
          <span><Wallet />{l.price ? `${l.price} ₼` : 'Pulsuz'}</span>
        </div>
        <div className="lc-slots">
          <div className="row between tiny"><span><b>{l.count}</b>/{l.slots} oyunçu</span><span className={left <= 1 ? 'neon' : 'dim'}>{l.status === 'full' ? 'Dolub' : `${left} yer qalıb`}</span></div>
          <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        </div>
        <div className="lc-foot">
          <Avatar user={l.owner} size={30} />
          <span className="grow small row" style={{ gap: 6 }}><span className="clamp-2">{l.owner?.name}</span><PremiumBadge plan={l.owner?.premium} /></span>
          {l.myApplication && <StatusBadge status={l.myApplication.status} />}
          <span className="lc-go"><ArrowUpRight /></span>
        </div>
      </div>
    </SpotCard>
  );
}

export function ArenaCard({ a, big = false }) {
  return (
    <SpotCard as={Link} href={`/arenalar/${a.id}`} className={`acard card card-hover zoom-hover ${big ? 'big' : ''}`} data-cursor="BAX">
      <div className="ac-media media-cover shade">
        <img src={a.cover} alt={a.name} loading="lazy" decoding="async" />
        <div className="lc-top">
          {a.featured && <span className="badge b-solid"><Zap />Tövsiyə olunur</span>}
          {a.video && <span className="badge b-glass"><Play />Video tur</span>}
        </div>
        <div className="ac-price"><b>{a.price} ₼</b><span>/saat</span></div>
      </div>
      <div className="ac-body">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <h4>{a.name}</h4>
          <span className="ac-rate">★ {a.rating || '—'}<small>({a.reviewsCount})</small></span>
        </div>
        <div className="muted small row" style={{ gap: 6 }}><MapPin style={{ width: 15, height: 15 }} />{a.areaName} · {a.address}</div>
        <div className="row-wrap">{a.catNames.map((c) => <span key={c} className="badge">{c}</span>)}</div>
        <div className="row between ac-foot">
          <span className="tiny dim row" style={{ gap: 6 }}><Clock style={{ width: 14, height: 14 }} />{a.hoursLabel}</span>
          <span className="link-arrow small">Rezerv et <ArrowUpRight /></span>
        </div>
      </div>
    </SpotCard>
  );
}

export function TournamentCard({ t }) {
  const pct = Math.min(100, (t.count / t.size) * 100);
  return (
    <SpotCard as={Link} href={`/turnirler/${t.id}`} className="tcard card card-hover zoom-hover" data-cursor="BAX">
      <div className="tc-media media-cover shade">
        <img src={t.image} alt="" loading="lazy" decoding="async" />
        <div className="lc-top"><StatusBadge status={t.status} /><span className="badge b-glass">{t.catEmoji} {t.catName}</span></div>
      </div>
      <div className="tc-body">
        <h4>{t.name}</h4>
        <div className="lc-meta">
          <span><CalendarDays />{shortDate(t.startDate)}</span>
          <span><Users />{t.mode === 'team' ? 'Komanda' : 'Fərdi'}</span>
          <span><Trophy />{t.prize}</span>
        </div>
        {t.status === 'finished' && t.winner ? (
          <div className="tc-winner">🏆 Çempion: <b>{t.winner.name}</b></div>
        ) : (
          <div className="lc-slots">
            <div className="row between tiny"><span><b>{t.count}</b>/{t.size} iştirakçı</span><span className="dim">{t.entryFee ? `${t.entryFee} ₼ giriş` : 'Pulsuz giriş'}</span></div>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
          </div>
        )}
      </div>
    </SpotCard>
  );
}
