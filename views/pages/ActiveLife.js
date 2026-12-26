'use client';
// Aktiv Həyat: fəaliyyət kateqoriyaları, partnyor elanları və məşqçilər.
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageCircle, Star, MapPin, ArrowUpRight, Plus } from 'lucide-react';
import { Avatar } from '../ui';
import { Reveal, Stagger, Item, Tilt } from '../motion';
import ReqibtapExplorer from './Reqibtap';
import { ACTIVE_CATS } from '@/lib/constants';

const EASE = [0.22, 1, 0.36, 1];

export default function ActiveLife({ listings, coaches, initial, counts }) {
  return (
    <>
      <section className="section-sm" style={{ paddingBottom: 0 }}>
        <div className="wrap">
          <Stagger className="al-cats">
            {ACTIVE_CATS.map((c, i) => (
              <Item key={c.id}>
                <Link href={c.id === 'mesqci' ? '#mesqciler' : `/aktiv-heyat?cat=${c.id}#elanlar`} className={`al-cat ${initial.cat === c.id ? 'on' : ''}`} data-cursor="SEÇ" scroll={c.id === 'mesqci'}>
                  <img src={c.img} alt="" />
                  <span className="al-n mono">0{i + 1}</span>
                  <div className="al-b">
                    <span className="al-e">{c.emoji}</span>
                    <b>{c.name}</b>
                    <span className="tiny">{c.id === 'mesqci' ? `${coaches.length} məşqçi` : `${counts[c.id] || 0} aktiv elan`}</span>
                  </div>
                  <span className="al-go"><ArrowUpRight /></span>
                </Link>
              </Item>
            ))}
          </Stagger>
        </div>
      </section>

      <div id="elanlar" style={{ scrollMarginTop: 80 }}>
        <ReqibtapExplorer listings={listings} initial={initial} groupCats="active" />
      </div>

      <section className="section-sm al-coaches" id="mesqciler" style={{ scrollMarginTop: 80 }}>
        <div className="wrap">
          <div className="sec-head">
            <div>
              <Reveal><span className="eyebrow">Peşəkar dəstək</span></Reveal>
              <Reveal delay={0.1}><h2>Məşqçilər</h2></Reveal>
            </div>
            <Reveal delay={0.2} className="sec-head-r">
              <p className="lead">Fərdi və qrup məşqləri üçün sertifikatlı məşqçilər. Birbaşa yaz, vaxtı razılaşdır.</p>
            </Reveal>
          </div>
          <Stagger className="co-grid">
            {coaches.map((c) => (
              <Item key={c.id}>
                <Tilt className="co-card" max={6}>
                  <div className="co-top">
                    <Avatar user={c} size={92} ring />
                    <span className="co-price"><b className="f-head">{c.coach.price} ₼</b>/saat</span>
                  </div>
                  <b className="co-name">{c.name}</b>
                  <span className="co-spec">{c.coach.specialty}</span>
                  <div className="row-wrap" style={{ justifyContent: 'center', gap: 14 }}>
                    <span className="tiny muted row" style={{ gap: 4 }}><Star style={{ width: 13, color: 'var(--gold)', fill: 'var(--gold)' }} />{c.stats?.rating} xal</span>
                    <span className="tiny muted row" style={{ gap: 4 }}><MapPin style={{ width: 13 }} />{c.areaName}</span>
                  </div>
                  <p className="small muted clamp-2 grow" style={{ textAlign: 'center' }}>{c.bio}</p>
                  <div className="row" style={{ gap: 8, width: '100%' }}>
                    <Link href={`/profil/${c.id}`} className="btn btn-dark btn-sm grow">Profil</Link>
                    <Link href={`/mesajlar?to=${c.id}`} className="btn btn-primary btn-sm grow"><MessageCircle />Yaz</Link>
                  </div>
                </Tilt>
              </Item>
            ))}
            <Item className="co-join-wrap">
              <Link href="/qeydiyyat" className="co-join">
                <motion.span className="co-plus" whileHover={{ rotate: 90 }} transition={{ duration: 0.4, ease: EASE }}><Plus /></motion.span>
                <div className="grow">
                  <b className="co-name">Məşqçisən?</b>
                  <p className="small muted">Profil yarat, xidmətini təqdim et və MEYD10 icmasından müştəri qazan.</p>
                </div>
                <span className="btn btn-primary">Qoşul <ArrowUpRight /></span>
              </Link>
            </Item>
          </Stagger>
        </div>
      </section>
    </>
  );
}
