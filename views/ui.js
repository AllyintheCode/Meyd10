'use client';
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { initials } from '@/lib/util';

export function Avatar({ user, size = 40, ring = false, className = '' }) {
  const name = user?.name || '?';
  return (
    <span className={`av ${ring ? 'ring' : ''} ${className}`} style={{ '--s': `${size}px` }} title={name}>
      {user?.avatar ? <img src={user.avatar} alt={name} loading="lazy" decoding="async" /> : initials(name)}
    </span>
  );
}

export function PremiumBadge({ plan }) {
  if (!plan) return null;
  return <span className={`badge ${plan === 'elite' ? 'b-elite' : 'b-pro'}`}>{plan === 'elite' ? 'ELITE' : 'PRO'}</span>;
}

export function UserName({ user, link = true }) {
  if (!user) return null;
  const inner = (
    <span className="row" style={{ gap: 6, display: 'inline-flex' }}>
      <b>{user.name}</b>
      <PremiumBadge plan={user.premium} />
    </span>
  );
  return link ? <a href={`/profil/${user.id}`} className="hover-neon">{inner}</a> : inner;
}

export function Stars({ value = 0, size = 14 }) {
  const full = Math.round(value);
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} ulduz`}>
      {'★★★★★'.slice(0, full)}<span style={{ opacity: 0.25 }}>{'★★★★★'.slice(full)}</span>
    </span>
  );
}

export function Empty({ icon = '🏟️', title, text, children }) {
  return (
    <div className="empty">
      <div className="big">{icon}</div>
      {title && <h4>{title}</h4>}
      {text && <p className="small">{text}</p>}
      {children && <div style={{ marginTop: 18 }}>{children}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, wide = false }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      window.__lenis?.start();
    };
  }, [open, onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="modal-back" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
          <motion.div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true"
            initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}>
            <button className="icon-btn modal-x" onClick={onClose} aria-label="Bağla"><X /></button>
            {title && <h3>{title}</h3>}
            {subtitle && <p className="muted small" style={{ marginBottom: 20 }}>{subtitle}</p>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Tabs({ tabs, value, onChange, className = '' }) {
  const id = useId();
  return (
    <div className={`tabs ${className}`} role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={`tab ${value === t.id ? 'on' : ''}`} onClick={() => onChange(t.id)}>
          {t.icon}{t.label}{t.count ? <span className="count">{t.count}</span> : null}
          {value === t.id && <motion.span layoutId={`tl-${id}`} className="tab-line" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
        </button>
      ))}
    </div>
  );
}

export function Seg({ options, value, onChange }) {
  const id = useId();
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <button key={v} type="button" className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {value === v && <motion.span layoutId={`seg-${id}`} className="seg-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          {label}
        </button>
      ))}
    </div>
  );
}

export function Countdown({ to, compact = false }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const target = new Date(to).getTime();
  const diff = now ? Math.max(0, target - now) : 0;
  const parts = [
    [Math.floor(diff / 86400000), 'gün'],
    [Math.floor((diff / 3600000) % 24), 'saat'],
    [Math.floor((diff / 60000) % 60), 'dəq'],
    [Math.floor((diff / 1000) % 60), 'san'],
  ];
  return (
    <div className={`countdown ${compact ? 'compact' : ''}`}>
      {parts.map(([v, l]) => (
        <div key={l} className="cd-cell">
          <b className="mono">{now ? String(v).padStart(2, '0') : '--'}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      {label && <label>{label}</label>}
      {children}
      {hint && <span className="tiny dim">{hint}</span>}
    </div>
  );
}

export function Spinner() {
  return <span className="spinner" aria-hidden />;
}

export function StatusBadge({ status }) {
  const map = {
    open: ['b-neon', 'Açıq'], full: ['b-amber', 'Dolub'], closed: ['', 'Bağlı'], finished: ['b-violet', 'Bitib'],
    pending: ['b-amber', 'Gözləyir'], accepted: ['b-neon', 'Qəbul olunub'], rejected: ['b-red', 'Rədd edilib'],
    confirmed: ['b-neon', 'Təsdiqlənib'], cancelled: ['b-red', 'Ləğv edilib'],
    upcoming: ['b-blue', 'Qeydiyyat açıqdır'], active: ['b-solid', 'Canlı'],
    resolved: ['b-neon', 'Həll olunub'],
  };
  const [cls, label] = map[status] || ['', status];
  return <span className={`badge ${cls}`}>{status === 'active' && <span className="live-dot" style={{ background: '#000', boxShadow: 'none' }} />}{label}</span>;
}
