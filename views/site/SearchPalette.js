'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, CornerDownLeft } from 'lucide-react';
import { api } from '../lib/api';
import { Avatar } from '../ui';

const GROUPS = [['listings', 'Elanlar'], ['arenas', 'Arenalar'], ['tournaments', 'Turnirlər'], ['users', 'Oyunçular']];
const QUICK = [
  { title: 'Rəqib tap', sub: 'Bütün açıq elanlar', href: '/reqibtap', emoji: '⚔️' },
  { title: 'Elan yarat', sub: 'Rəqib, komanda və ya partnyor axtar', href: '/reqibtap/yeni', emoji: '➕' },
  { title: 'Arena rezerv et', sub: 'Meydança, kort, klub', href: '/arenalar', emoji: '📍' },
  { title: 'Turnirlər', sub: 'Qeydiyyat açıq olan yarışlar', href: '/turnirler', emoji: '🏆' },
  { title: 'Reytinq cədvəli', sub: 'Ən güclü oyunçular', href: '/reytinq', emoji: '📊' },
];

export default function SearchPalette({ open, onClose }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [idx, setIdx] = useState(0);
  const [mounted, setMounted] = useState(false);
  const input = useRef(null);
  const router = useRouter();
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (open) {
      setTimeout(() => input.current?.focus(), 60);
      window.__lenis?.stop();
    } else {
      setQ(''); setRes(null); window.__lenis?.start();
    }
  }, [open]);

  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    setLoading(true);
    const t = setTimeout(() => {
      api('/search?q=' + encodeURIComponent(q.trim())).then(setRes).catch(() => setRes(null)).finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  const flat = useMemo(() => {
    if (!res) return QUICK.map((x) => ({ ...x, group: 'Sürətli keçid' }));
    return GROUPS.flatMap(([k, g]) => (res[k] || []).map((x) => ({ ...x, group: g })));
  }, [res]);

  useEffect(() => setIdx(0), [flat]);

  const go = (item) => { onClose(); router.push(item.href); };
  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(flat.length - 1, i + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter' && flat[idx]) go(flat[idx]);
  };

  if (!mounted) return null;
  let lastGroup = null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="modal-back palette-back" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="palette" initial={{ opacity: 0, y: -20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ type: 'spring', stiffness: 380, damping: 32 }}>
            <div className="palette-in">
              <Search />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Elan, arena, turnir və ya oyunçu axtar..." />
              {loading ? <span className="spinner" /> : <span className="kbd">ESC</span>}
            </div>
            <div className="palette-list">
              {res && flat.length === 0 && <p className="muted" style={{ padding: 30, textAlign: 'center' }}>“{q}” üzrə nəticə tapılmadı</p>}
              {flat.map((it, i) => {
                const head = it.group !== lastGroup ? it.group : null;
                lastGroup = it.group;
                return (
                  <div key={`${it.group}-${it.href}`}>
                    {head && <div className="palette-group">{head}</div>}
                    <button className={`palette-item ${i === idx ? 'on' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => go(it)}>
                      {it.avatar !== undefined ? <Avatar user={{ name: it.title, avatar: it.avatar }} size={34} />
                        : it.img ? <img src={it.img} alt="" className="pi-img" /> : <span className="pi-emoji">{it.emoji}</span>}
                      <span className="grow"><b>{it.title}</b><span className="tiny dim">{it.sub}</span></span>
                      {i === idx && <CornerDownLeft className="pi-enter" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="palette-foot tiny dim"><span><span className="kbd">↑</span> <span className="kbd">↓</span> seç</span><span><span className="kbd">Enter</span> aç</span><span><span className="kbd">Ctrl</span>+<span className="kbd">K</span> axtarış</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
