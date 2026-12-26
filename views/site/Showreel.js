'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Play } from 'lucide-react';
import VideoPlayer from './VideoPlayer';

export const REEL = [
  { src: '/media/v/hero-1.mp4', title: 'Futbol', sub: 'Meydançada bir-bir', emoji: '⚽' },
  { src: '/media/v/v-futbol.mp4', title: 'Qol anı', sub: 'Həvəskar liqa', emoji: '🥅' },
  { src: '/media/v/hero-2.mp4', title: 'Basketbol', sub: 'Tək məşq, böyük hədəf', emoji: '🏀' },
  { src: '/media/v/hero-3.mp4', title: 'Boks', sub: 'Qaranlıq rinqdə məşq', emoji: '🥊' },
  { src: '/media/v/v-tennis.mp4', title: 'Tennis', sub: 'Kortda havadan', emoji: '🎾' },
  { src: '/media/v/hero-4.mp4', title: 'E-idman', sub: 'Qələbə sevinci', emoji: '🎮' },
  { src: '/media/v/v-bilyard.mp4', title: 'Bilyard', sub: 'Dəqiqlik oyunu', emoji: '🎱' },
  { src: '/media/v/v-run.mp4', title: 'Qaçış', sub: 'Aktiv həyat', emoji: '🏃' },
  { src: '/media/v/v-stadium.mp4', title: 'Stadion', sub: 'Böyük səhnə səni gözləyir', emoji: '🏟️' },
];

export default function Showreel({ open, onClose, start = 0 }) {
  const [i, setI] = useState(start);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => { if (open) setI(start); }, [open, start]);
  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    document.body.style.overflow = 'hidden';
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => { window.__lenis?.start(); document.body.style.overflow = ''; window.removeEventListener('keydown', k); };
  }, [open, onClose]);
  if (!mounted) return null;
  const cur = REEL[i];
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="reel" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="reel-in" initial={{ scale: 0.94, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
            <div className="reel-head">
              <div>
                <span className="eyebrow" style={{ marginBottom: 6 }}>MEYD10 Showreel</span>
                <h3>{cur.emoji} {cur.title} <span className="muted" style={{ fontWeight: 500 }}>— {cur.sub}</span></h3>
              </div>
              <button className="icon-btn" onClick={onClose} aria-label="Bağla"><X /></button>
            </div>
            <div className="reel-body">
              <VideoPlayer key={cur.src} src={cur.src} autoPlay onEnded={() => setI((x) => (x + 1) % REEL.length)} className="reel-player" />
              <div className="reel-list">
                {REEL.map((r, j) => (
                  <button key={r.src} className={`reel-item ${j === i ? 'on' : ''}`} onClick={() => setI(j)}>
                    <span className="ri-n mono">{String(j + 1).padStart(2, '0')}</span>
                    <span className="grow"><b>{r.emoji} {r.title}</b><span className="tiny dim">{r.sub}</span></span>
                    {j === i ? <span className="eq"><i /><i /><i /></span> : <Play className="ri-p" />}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
