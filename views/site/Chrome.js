'use client';
// Saytın "atmosfer" qatı: smooth scroll, xüsusi kursor, preloader, scroll progress.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';

export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); window.__lenis = null; };
  }, []);
  useEffect(() => { window.__lenis?.scrollTo(0, { immediate: true }); }, [pathname]);
  return null;
}

export function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    let mx = -100, my = -100, rx = -100, ry = -100, id;
    const move = (e) => { mx = e.clientX; my = e.clientY; };
    const over = (e) => {
      const el = e.target.closest?.('a, button, [data-cursor], input, select, textarea, label');
      const r = ring.current;
      if (!r) return;
      const mode = el?.getAttribute?.('data-cursor');
      r.classList.toggle('view', !!mode);
      r.classList.toggle('hover', !!el && !mode);
      if (label.current) label.current.textContent = mode || '';
    };
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px,${my}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      id = requestAnimationFrame(loop);
    };
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', over, { passive: true });
    id = requestAnimationFrame(loop);
    document.documentElement.classList.add('has-cursor');
    return () => {
      window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over);
      cancelAnimationFrame(id); document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden><span ref={label} /></div>
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div className="scroll-prog" style={{ scaleX }} />;
}

const ready = () => {
  window.__m10ready = true;
  window.dispatchEvent(new Event('m10:ready'));
};

export function Preloader() {
  const [show, setShow] = useState(true);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (sessionStorage.getItem('m10pl')) { setShow(false); ready(); return; }
    sessionStorage.setItem('m10pl', '1');
    window.__lenis?.stop();
    const start = performance.now();
    const dur = 1500;
    let id;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) id = requestAnimationFrame(tick);
      else setTimeout(() => { setShow(false); window.__lenis?.start(); setTimeout(ready, 350); }, 250);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="preloader" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
          <div className="pl-in">
            <div className="pl-logo">
              <motion.span initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>MEYD</motion.span>
              <motion.b initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 16 }}>10</motion.b>
            </div>
            <div className="pl-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
            <div className="pl-meta"><span>Rəqabət. Aktivlik. Həyat.</span><span className="mono">{String(n).padStart(3, '0')}%</span></div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
