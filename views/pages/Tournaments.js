'use client';
// Turnirlər siyahısı: öndə gələn turnir (geri sayım), canlı turnir, status tabları, kartlar.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, CalendarDays, MapPin, Users, ArrowRight, UserPlus, GitBranch, Medal } from 'lucide-react';
import { TournamentCard } from '../cards';
import { Countdown, Tabs, Empty } from '../ui';
import { Reveal, Stagger, Item, Magnetic } from '../motion';
import { shortDate } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];

export default function TournamentList({ tournaments }) {
  const [tab, setTab] = useState('all');
  const next = useMemo(() => tournaments.filter((t) => t.status === 'upcoming').sort((a, b) => a.startDate.localeCompare(b.startDate))[0], [tournaments]);
  const live = tournaments.find((t) => t.status === 'active');
  const list = tab === 'all' ? tournaments : tournaments.filter((t) => t.status === tab);
  const count = (s) => tournaments.filter((t) => t.status === s).length;
  const steps = [
    [UserPlus, 'Qeydiyyatdan keç', 'Fərdi və ya komanda ilə yer tut. Yerlər məhduddur.'],
    [GitBranch, 'Püşkatma', 'Qeydiyyat bağlananda cədvəl avtomatik qurulur.'],
    [Medal, 'Qalib gəl', 'Çempion pul mükafatı, kubok, +1000 coin və +100 reytinq qazanır.'],
  ];

  return (
    <>
      {next && (
        <section className="section-sm" style={{ paddingBottom: 0 }}>
          <div className="wrap">
            <Reveal className="tn-feat">
              <img src={next.image} alt="" className="tn-feat-bg" />
              <div className="tn-feat-in">
                <div>
                  <div className="row-wrap"><span className="badge b-solid">Növbəti turnir</span><span className="badge b-glass">{next.catEmoji} {next.catName}</span></div>
                  <h2 className="tn-feat-t">{next.name}</h2>
                  <div className="row-wrap muted" style={{ gap: 18 }}>
                    <span className="row" style={{ gap: 6 }}><CalendarDays style={{ width: 16 }} />{shortDate(next.startDate)}</span>
                    <span className="row" style={{ gap: 6 }}><MapPin style={{ width: 16 }} />{next.venue}</span>
                    <span className="row" style={{ gap: 6 }}><Users style={{ width: 16 }} />{next.count}/{next.size} {next.mode === 'team' ? 'komanda' : 'oyunçu'}</span>
                  </div>
                  <div className="tn-prize"><Trophy /><div><span className="tiny upper">Mükafat fondu</span><b className="f-head">{next.prize}</b></div></div>
                </div>
                <div className="tn-feat-r">
                  <Countdown to={`${next.startDate}T10:00:00`} />
                  <Magnetic><Link href={`/turnirler/${next.id}`} className="btn btn-primary btn-lg btn-block">Qeydiyyatdan keç <ArrowRight /></Link></Magnetic>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {live && (
        <section className="section-sm" style={{ paddingBottom: 0 }}>
          <div className="wrap">
            <Reveal>
              <Link href={`/turnirler/${live.id}`} className="tn-live">
                <span className="tn-live-dot"><span className="live-dot" />CANLI</span>
                <img src={live.image} alt="" />
                <div className="grow">
                  <b>{live.name}</b>
                  <span className="small muted">{live.venue} · {live.count} {live.mode === 'team' ? 'komanda' : 'oyunçu'} · {live.prize}</span>
                </div>
                <span className="link-arrow small">Canlı cədvəl <ArrowRight /></span>
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      <section className="section-sm">
        <div className="wrap">
          <Tabs value={tab} onChange={setTab} tabs={[
            { id: 'all', label: 'Hamısı', count: tournaments.length },
            { id: 'upcoming', label: 'Qeydiyyat açıq', count: count('upcoming') },
            { id: 'active', label: 'Canlı', count: count('active') },
            { id: 'finished', label: 'Bitib', count: count('finished') },
          ]} />
          <div style={{ marginTop: 30 }}>
            {list.length === 0 ? <Empty icon="🏆" title="Bu kateqoriyada turnir yoxdur" /> : (
              <motion.div layout className="grid g3 resp-3">
                <AnimatePresence mode="popLayout">
                  {list.map((t, i) => (
                    <motion.div key={t.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.5, ease: EASE, delay: i * 0.05 }}>
                      <TournamentCard t={t} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      <section className="section-sm" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Stagger className="tn-steps">
            {steps.map(([I, t, d], i) => (
              <Item key={t} className="tn-step">
                <span className="tn-step-n f-head">0{i + 1}</span>
                <span className="ld-fi"><I /></span>
                <b>{t}</b>
                <p className="small muted">{d}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}


