'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useSpring, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

/** Preloader bitənə qədər gözləyir (window 'm10:ready' hadisəsi). */
export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.__m10ready) { setReady(true); return; }
    const on = () => setReady(true);
    window.addEventListener('m10:ready', on);
    const t = setTimeout(on, 2600);
    return () => { window.removeEventListener('m10:ready', on); clearTimeout(t); };
  }, []);
  return ready;
}

export function Reveal({ children, delay = 0, y = 40, x = 0, className = '', as = 'div', once = true, amount = 0.2, style }) {
  const M = motion[as] || motion.div;
  return (
    <M className={className} style={style} initial={{ opacity: 0, y, x }} whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, amount }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </M>
  );
}

export function Stagger({ children, className = '', delay = 0, gap = 0.08, amount = 0.15, as = 'div', style }) {
  const M = motion[as] || motion.div;
  return (
    <M className={className} style={style} initial="hidden" whileInView="show" viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}>
      {children}
    </M>
  );
}

export const itemV = {
  hidden: { opacity: 0, y: 40, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: EASE } },
};

export function Item({ children, className = '', as = 'div', style, ...rest }) {
  const M = motion[as] || motion.div;
  return <M className={className} style={style} variants={itemV} {...rest}>{children}</M>;
}

/** Sözləri alt-alta maskadan çıxaran başlıq animasiyası. */
export function SplitWords({ text, className = '', delay = 0, start = true, as = 'span', stagger = 0.06 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const go = start && inView;
  const [done, setDone] = useState(false);
  const Tag = as;
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className={`sw-mask${done ? ' is-done' : ''}`} aria-hidden>
            <motion.span className="sw-word" initial={{ y: '110%' }} animate={go ? { y: '0%' } : { y: '110%' }}
              transition={{ duration: 1, ease: EASE, delay: delay + i * stagger }}
              onAnimationComplete={i === words.length - 1 && go ? () => setDone(true) : undefined}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Tək blokun maskadan qalxması (uşaq elementlərlə). Bitəndən sonra maska açılır ki, parıltı kəsilməsin. */
export function MaskReveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [done, setDone] = useState(false);
  return (
    <span ref={ref} className={`sw-mask${done ? ' is-done' : ''} ${className}`}>
      <motion.span className="sw-word" initial={{ y: '110%' }} animate={inView ? { y: '0%' } : { y: '110%' }}
        transition={{ duration: 1, ease: EASE, delay }}
        onAnimationComplete={inView ? () => setDone(true) : undefined}>
        {children}
      </motion.span>
    </span>
  );
}

export function CountUp({ to = 0, duration = 2, suffix = '', prefix = '', decimals = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, Number(to) || 0, { duration, ease: EASE, onUpdate: (x) => setV(x) });
    return () => c.stop();
  }, [inView, to, duration]);
  const shown = decimals ? v.toFixed(decimals) : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return <span ref={ref} className={`mono ${className}`}>{prefix}{shown}{suffix}</span>;
}

/** Siçana doğru "maqnit" kimi çəkilən element. */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });
  const reduce = useReducedMotion();
  const onMove = (e) => {
    if (reduce) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.span ref={ref} className={`magnetic ${className}`} style={{ x: sx, y: sy, display: 'inline-flex' }} onMouseMove={onMove} onMouseLeave={reset}>
      {children}
    </motion.span>
  );
}

/** Siçanı izləyən neon işıq effekti olan kart. */
export function SpotCard({ children, className = '', as = 'div', ...rest }) {
  const Tag = as;
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return <Tag className={`spot ${className}`} onMouseMove={onMove} {...rest}>{children}</Tag>;
}

/** 3D əyilmə (tilt) effekti. */
export function Tilt({ children, className = '', max = 8, style }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 });
  const sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * max * 2);
    rx.set(-py * max * 2);
  };
  return (
    <motion.div className={className} style={{ ...style, rotateX: srx, rotateY: sry, transformPerspective: 1000 }}
      onMouseMove={onMove} onMouseLeave={() => { rx.set(0); ry.set(0); }}>
      {children}
    </motion.div>
  );
}

export function Marquee({ children, speed = 40, reverse = false, className = '' }) {
  return (
    <div className={`marquee ${className}`}>
      <div className="marquee-track" style={{ animationDuration: `${speed}s`, animationDirection: reverse ? 'reverse' : 'normal' }}>
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden>{children}</div>
      </div>
    </div>
  );
}

export function Parallax({ children, offset = 80, className = '', style }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return <motion.div ref={ref} className={className} style={{ ...style, y }}>{children}</motion.div>;
}
