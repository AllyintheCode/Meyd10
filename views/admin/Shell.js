'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, LayoutTemplate, Users, Megaphone, Building2, CalendarCheck, Trophy, Flag, Mail, ExternalLink, LogOut, Menu, X, Shield,
} from 'lucide-react';
import { api } from '../lib/api';
import { Avatar } from '../ui';
import { Logo } from '../site/Header';

export const ADMIN_NAV = [
  ['', 'İcmal', LayoutDashboard],
  ['ana-sehife', 'Ana səhifə', LayoutTemplate],
  ['istifadeciler', 'İstifadəçilər', Users],
  ['elanlar', 'Elanlar', Megaphone],
  ['arenalar', 'Arenalar', Building2],
  ['rezervasiyalar', 'Rezervasiyalar', CalendarCheck],
  ['turnirler', 'Turnirlər', Trophy],
  ['sikayetler', 'Şikayətlər', Flag, 'reports'],
  ['mesajlar', 'Əlaqə mesajları', Mail, 'contacts'],
];

export default function AdminShell({ me, counts, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  const section = path.replace(/^\/admin\/?/, '').split('/')[0];
  const current = ADMIN_NAV.find(([id]) => id === section) || ADMIN_NAV[0];

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  const nav = (
    <nav className="ad-nav" aria-label="Admin bölmələri">
      {ADMIN_NAV.map(([id, label, I, countKey]) => {
        const on = id === section;
        const n = countKey ? counts[countKey] : 0;
        return (
          <Link key={id || 'home'} href={id ? `/admin/${id}` : '/admin'} className={`ad-link ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined}>
            {on && <motion.span layoutId="ad-pill" className="ad-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            <I />
            <span className="grow">{label}</span>
            {n > 0 && <span className="ad-cnt">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );

  const foot = (
    <div className="ad-foot">
      <Link href="/" className="ad-link"><ExternalLink /><span className="grow">Sayta keç</span></Link>
      <div className="ad-me">
        <Avatar user={me} size={38} />
        <div className="grow" style={{ minWidth: 0 }}>
          <b className="small clamp-1">{me.name}</b>
          <span className="tiny neon row" style={{ gap: 4 }}><Shield style={{ width: 12 }} />Administrator</span>
        </div>
        <button className="icon-btn" onClick={logout} aria-label="Çıxış" title="Çıxış"><LogOut /></button>
      </div>
    </div>
  );

  return (
    <div className="ad">
      <aside className="ad-side">
        <div className="ad-brand"><Logo /><span className="ad-tag">Admin</span></div>
        {nav}
        {foot}
      </aside>

      <header className="ad-top">
        <button className="icon-btn ad-burger" onClick={() => setOpen(true)} aria-label="Menyu"><Menu /></button>
        <div className="ad-crumb"><span className="dim">Admin</span><span className="dim">/</span><b>{current[1]}</b></div>
        <div className="row" style={{ gap: 10 }}>
          <a href="/api/admin/export" className="btn btn-ghost btn-sm hide-m">JSON eksport</a>
          <Link href="/" className="btn btn-dark btn-sm"><ExternalLink />Sayt</Link>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="ad-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="ad-drawer" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 360, damping: 36 }}>
              <div className="ad-brand"><Logo /><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Bağla"><X /></button></div>
              {nav}
              {foot}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="ad-main">
        <motion.div key={path} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
