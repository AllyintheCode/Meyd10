'use client';
// Reytinq: idman növünə görə filtr, podium (top 3), tam cədvəl, istifadəçinin öz yeri.
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Crown, TrendingUp } from 'lucide-react';
import { Avatar, PremiumBadge, Empty } from '../ui';
import { Reveal, CountUp } from '../motion';
import { useApp } from '../providers';
import { CATEGORIES, ACTIVE_CATS } from '@/lib/constants';

const EASE = [0.22, 1, 0.36, 1];

export default function Rating({ leaders, cat }) {
  const { user } = useApp();
  const top = leaders.slice(0, 3);
  const rest = leaders.slice(3);
  const podium = [top[1], top[0], top[2]].filter(Boolean);
  const meIdx = user ? leaders.findIndex((l) => l.id === user.id) : -1;
  const cats = [{ id: 'all', name: 'Ümumi', emoji: '🏆' }, ...CATEGORIES, ...ACTIVE_CATS.filter((c) => c.id !== 'mesqci')];

  return (
    <section className="section-sm" style={{ paddingTop: 30 }}>
      <div className="wrap">
        <div className="scroll-x rt-chips">
          {cats.map((c) => (
            <Link key={c.id} href={c.id === 'all' ? '/reytinq' : `/reytinq?cat=${c.id}`} scroll={false} className={`ar-cat ${cat === c.id ? 'on' : ''}`}><span>{c.emoji}</span>{c.name}</Link>
          ))}
        </div>

        {leaders.length === 0 ? (
          <div style={{ marginTop: 40 }}><Empty icon="🏅" title="Bu kateqoriyada hələ reytinq yoxdur" text="İlk oyununu oyna və liderlər cədvəlinə düş!" /></div>
        ) : (
          <>
            <div className="rk-podium">
              {podium.map((u) => {
                const place = top.indexOf(u) + 1;
                return (
                  <motion.div key={u.id} className={`rk-p rk-${place}`} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: place === 1 ? 0.35 : place === 2 ? 0.15 : 0.25 }}>
                    <Link href={`/profil/${u.id}`} className="rk-user">
                      {place === 1 && <Crown className="rk-crown" />}
                      <Avatar user={u} size={place === 1 ? 110 : 86} ring />
                      <b>{u.name}</b>
                      <span className="row" style={{ gap: 6 }}><PremiumBadge plan={u.premium} /><span className="tiny muted">{u.level}</span></span>
                    </Link>
                    <div className="rk-bar">
                      <span className="rk-place f-head">{place}</span>
                      <b className="f-head"><CountUp to={u.stats.rating} /></b>
                      <span className="tiny">xal · {u.winRate}% qələbə</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {meIdx >= 0 && (
              <motion.div className="rk-me" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                <TrendingUp /><span>Sənin yerin: <b className="neon">#{meIdx + 1}</b> · {leaders[meIdx].stats.rating} xal</span>
                <Link href="/reqibtap" className="btn btn-xs btn-primary" style={{ marginLeft: 'auto' }}>Yuxarı qalx</Link>
              </motion.div>
            )}

            <Reveal className="table-wrap" amount={0.01} y={30} style={{ marginTop: 24 }}>
              <table className="table rk-table">
                <thead>
                  <tr><th>#</th><th>Oyunçu</th><th className="hide-m">Səviyyə</th><th className="hide-m">Oyun</th><th>Qələbə</th><th className="hide-m">Qələbə %</th><th style={{ textAlign: 'right' }}>Reytinq</th></tr>
                </thead>
                <tbody>
                  {rest.map((u) => (
                    <tr key={u.id} className={user?.id === u.id ? 'me' : ''}>
                      <td className="mono dim">{u.rank}</td>
                      <td>
                        <Link href={`/profil/${u.id}`} className="row" style={{ gap: 12 }}>
                          <Avatar user={u} size={36} />
                          <span><b className="hover-neon">{u.name}</b> <PremiumBadge plan={u.premium} /><span className="tiny dim" style={{ display: 'block' }}>{u.areaName}</span></span>
                        </Link>
                      </td>
                      <td className="hide-m muted small">{u.level}</td>
                      <td className="hide-m">{u.stats.played}</td>
                      <td>{u.stats.wins}</td>
                      <td className="hide-m">
                        <div className="row" style={{ gap: 8 }}><div className="bar" style={{ width: 70 }}><i style={{ width: `${u.winRate}%` }} /></div><span className="tiny muted">{u.winRate}%</span></div>
                      </td>
                      <td style={{ textAlign: 'right' }}><b className="f-head neon">{u.stats.rating}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </>
        )}
      </div>
    </section>
  );
}
