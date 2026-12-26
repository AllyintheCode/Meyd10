'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Bell, MessageCircle, Search, Menu, X, LogOut, User, LayoutDashboard, Shield, Crown, Building2, Trophy, Coins, ChevronDown } from 'lucide-react';
import { useApp } from '../providers';
import { api } from '../lib/api';
import { Avatar, PremiumBadge } from '../ui';
import { timeAgo, num } from '@/lib/util';
import SearchPalette from './SearchPalette';

const NAV = [
  ['/reqibtap', 'RəqibTap'],
  ['/arenalar', 'Arenalar'],
  ['/turnirler', 'Turnirlər'],
  ['/aktiv-heyat', 'Aktiv Həyat'],
  ['/business', 'Business'],
  ['/elaqe', 'Əlaqə'],
];

export function Logo({ className = '' }) {
  return (
    <Link href="/" className={`logo ${className}`} aria-label="MEYD10 — Ana səhifə">
      <span className="logo-m">MEYD</span>
      <span className="logo-10">10</span>
    </Link>
  );
}

function useOutside(ref, cb) {
  useEffect(() => {
    const on = (e) => { if (ref.current && !ref.current.contains(e.target)) cb(); };
    document.addEventListener('mousedown', on);
    return () => document.removeEventListener('mousedown', on);
  }, [ref, cb]);
}

const NOTIF_ICON = { application: '📨', message: '💬', booking: '📍', coin: '🪙', result: '🏆', tournament: '🏆', premium: '⚡', review: '⭐', report: '🚩', listing: '📣' };

function Notifications({ data, onRead }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();
  useOutside(ref, () => setOpen(false));
  const go = async (n) => {
    setOpen(false);
    if (!n.read) await onRead(n.id);
    if (n.link) router.push(n.link);
  };
  return (
    <div className="dd" ref={ref}>
      <button className="icon-btn" aria-label="Bildirişlər" onClick={() => setOpen((o) => !o)}>
        <Bell />
        {data.unread > 0 && <span className="dot-count">{data.unread > 9 ? '9+' : data.unread}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="dd-panel notif-panel" data-lenis-prevent initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2 }}>
            <div className="row between" style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
              <b>Bildirişlər</b>
              {data.unread > 0 && <button className="tiny neon" onClick={() => onRead()}>Hamısını oxu</button>}
            </div>
            <div className="notif-list">
              {data.items.length === 0 && <p className="muted small" style={{ padding: 24, textAlign: 'center' }}>Hələ bildiriş yoxdur</p>}
              {data.items.slice(0, 12).map((n) => (
                <button key={n.id} className={`notif ${n.read ? '' : 'unread'}`} onClick={() => go(n)}>
                  <span className="ni">{NOTIF_ICON[n.type] || '🔔'}</span>
                  <span className="grow">
                    <span className="nt">{n.text}</span>
                    <span className="tiny dim" suppressHydrationWarning>{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              ))}
            </div>
            <Link href="/kabinet?tab=bildirisler" className="dd-foot" onClick={() => setOpen(false)}>Bütün bildirişlər →</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function UserMenu({ user, coins }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };
  const links = [
    ['/kabinet', 'Şəxsi kabinet', <LayoutDashboard key="i" />],
    [`/profil/${user.id}`, 'Profilim', <User key="i" />],
    ['/mesajlar', 'Mesajlar', <MessageCircle key="i" />],
    ['/kabinet?tab=coin', `Coin: ${num(coins)}`, <Coins key="i" />],
    ['/reytinq', 'Reytinq', <Trophy key="i" />],
    ['/premium', user.premium ? 'Premium üzvlüyüm' : 'Premium-a keç', <Crown key="i" />],
  ];
  if (user.role === 'business' || user.role === 'admin') links.push(['/business/panel', 'Business panel', <Building2 key="i" />]);
  if (user.role === 'admin') links.push(['/admin', 'Admin panel', <Shield key="i" />]);
  return (
    <div className="dd" ref={ref}>
      <button className="user-btn" onClick={() => setOpen((o) => !o)} aria-label="Hesab menyusu">
        <Avatar user={user} size={36} />
        <ChevronDown className="hide-m" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="dd-panel user-panel" initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2 }}>
            <div className="row" style={{ padding: 16, borderBottom: '1px solid var(--line)' }}>
              <Avatar user={user} size={44} />
              <div className="grow">
                <div className="row" style={{ gap: 6 }}><b className="clamp-2">{user.name}</b><PremiumBadge plan={user.premium} /></div>
                <span className="tiny dim">{user.email}</span>
              </div>
            </div>
            <div style={{ padding: 8 }}>
              {links.map(([href, label, icon]) => (
                <Link key={href} href={href} className="dd-link" onClick={() => setOpen(false)}>{icon}{label}</Link>
              ))}
              <button className="dd-link danger" onClick={logout}><LogOut />Çıxış</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Header() {
  const { user } = useApp();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [hover, setHover] = useState(null);
  const [notif, setNotif] = useState({ items: [], unread: 0, unreadMessages: 0, coins: user?.coins || 0 });
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() || 0;
    setScrolled(y > 30);
    setHidden(y > 300 && y > prev && !mobile);
  });

  useEffect(() => { setMobile(false); }, [pathname]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = () => api('/notifications').then((d) => alive && setNotif(d)).catch(() => {});
    load();
    const t = setInterval(load, 20000);
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    window.addEventListener('m10:refresh-notif', onFocus);
    return () => { alive = false; clearInterval(t); window.removeEventListener('focus', onFocus); window.removeEventListener('m10:refresh-notif', onFocus); };
  }, [user]);

  useEffect(() => {
    const on = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const readNotif = async (id) => {
    await api('/notifications/read', { method: 'POST', body: id ? { id } : {} }).catch(() => {});
    setNotif((n) => ({ ...n, unread: id ? Math.max(0, n.unread - 1) : 0, items: n.items.map((x) => (!id || x.id === id ? { ...x, read: true } : x)) }));
  };

  const isActive = (href) => pathname === href || pathname.startsWith(href + '/');

  return (
    <>
      <motion.header className={`hdr ${scrolled ? 'scrolled' : ''} ${mobile ? 'menu-open' : ''}`}
        animate={{ y: hidden ? '-110%' : '0%' }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <div className="wrap hdr-in">
          <Logo />
          <nav className="hdr-nav hide-m" onMouseLeave={() => setHover(null)}>
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className={`hdr-link ${isActive(href) ? 'on' : ''}`} onMouseEnter={() => setHover(href)}>
                {(hover === href || (!hover && isActive(href))) && (
                  <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <div className="hdr-actions">
            <button className="icon-btn search-btn" onClick={() => setSearch(true)} aria-label="Axtarış">
              <Search />
            </button>
            {user ? (
              <>
                <Link href="/mesajlar" className="icon-btn hide-m" aria-label="Mesajlar">
                  <MessageCircle />
                  {notif.unreadMessages > 0 && <span className="dot-count">{notif.unreadMessages}</span>}
                </Link>
                <Notifications data={notif} onRead={readNotif} />
                <Link href="/kabinet?tab=coin" className="coin-pill hide-m" title="MEYD10 Coin">
                  <span className="coin-ico">◎</span>{num(notif.coins ?? user.coins)}
                </Link>
                <UserMenu user={user} coins={notif.coins ?? user.coins} />
              </>
            ) : (
              <>
                <Link href="/giris" className="btn btn-ghost btn-sm hide-m">Daxil ol</Link>
                <Link href="/qeydiyyat" className="btn btn-primary btn-sm">Qoşul</Link>
              </>
            )}
            <button className="icon-btn burger" onClick={() => setMobile((m) => !m)} aria-label="Menyu">
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobile && (
          <motion.div className="mnav" data-lenis-prevent initial={{ clipPath: 'circle(0% at 100% 0%)' }} animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }} transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}>
            <div className="wrap">
              <nav className="mnav-links">
                {[['/', 'Ana səhifə'], ...NAV, ['/reytinq', 'Reytinq'], ['/premium', 'Premium']].map(([href, label], i) => (
                  <motion.div key={href} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                    <Link href={href} className={pathname === href ? 'on' : ''}><span className="mn-i">0{i + 1}</span>{label}</Link>
                  </motion.div>
                ))}
              </nav>
              {!user && (
                <div className="row" style={{ marginTop: 32 }}>
                  <Link href="/giris" className="btn btn-ghost grow">Daxil ol</Link>
                  <Link href="/qeydiyyat" className="btn btn-primary grow">Qoşul</Link>
                </div>
              )}
              {user && (
                <div className="row" style={{ marginTop: 32 }}>
                  <Link href="/kabinet" className="btn btn-primary grow">Kabinet</Link>
                  <Link href="/mesajlar" className="btn btn-ghost grow">Mesajlar</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <SearchPalette open={search} onClose={() => setSearch(false)} />
    </>
  );
}
