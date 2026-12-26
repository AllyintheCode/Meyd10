'use client';
// Daxili səhifələr üçün kinematik başlıq: parallax şəkil/video fon, maskalı başlıq, breadcrumbs.
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { SplitWords, useReady } from '../motion';

const EASE = [0.22, 1, 0.36, 1];

export default function PageHero({ eyebrow, title, accent, text, img, video, crumbs = [], children, size = 'md', align = 'left' }) {
  const ref = useRef(null);
  const ready = useReady();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.2]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className={`phero phero-${size} ${align === 'center' ? 'phero-c' : ''}`}>
      <motion.div className="phero-bg" style={{ y, scale }}>
        {video ? (
          <video src={video} poster={img} autoPlay muted loop playsInline preload="metadata" />
        ) : img ? (
          <img src={img} alt="" decoding="async" />
        ) : null}
      </motion.div>
      <div className="phero-shade" />
      <div className="phero-grid" aria-hidden />
      <motion.div className="wrap phero-in" style={{ opacity: fade }}>
        {crumbs.length > 0 && (
          <motion.nav className="crumbs" aria-label="Breadcrumb" initial={{ opacity: 0, y: 12 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease: EASE }}>
            <Link href="/">Ana səhifə</Link>
            {crumbs.map(([href, label]) => (
              <span key={label} className="row" style={{ gap: 6 }}>
                <ChevronRight />
                {href ? <Link href={href}>{label}</Link> : <span className="on">{label}</span>}
              </span>
            ))}
          </motion.nav>
        )}
        {eyebrow && (
          <motion.span className="eyebrow" initial={{ opacity: 0, x: -16 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.7, ease: EASE, delay: 0.05 }}>
            {eyebrow}
          </motion.span>
        )}
        <h1 className="phero-t">
          <SplitWords text={title} start={ready} delay={0.1} />
          {accent && <> <SplitWords text={accent} className="neon glow-text" start={ready} delay={0.25} /></>}
        </h1>
        {text && (
          <motion.p className="lead phero-p" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}>
            {text}
          </motion.p>
        )}
        {children && (
          <motion.div className="phero-x" initial={{ opacity: 0, y: 24 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}>
            {children}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
