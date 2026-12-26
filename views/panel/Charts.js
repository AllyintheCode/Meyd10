'use client';
// Panel qrafikləri: tək seriyalı sütun qrafiki, sıralanmış üfüqi barlar, stat-tile və meter.
// Qaydalar: bar ≤24px, 4px yumru uc / düz baza, 1px tor xətləri, hover tooltip, cədvəl görünüşü.
import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Table2, BarChart3, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { MONTHS_SHORT, parseYmd } from '@/lib/util';

const SERIES = '#22b00b'; // tünd səth üçün validasiya olunmuş yaşıl (L 0.48–0.70, ≥3:1)
const SERIES_HOVER = '#39ff14'; // brend neonu — yalnız hover/vurğu üçün
const EASE = [0.22, 1, 0.36, 1];

export const dayLabel = (ymdStr) => { const d = parseYmd(ymdStr); return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`; };
const compact = (v) => (v >= 10000 ? `${Math.round(v / 1000)}K` : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));

function niceScale(max, count = 4) {
  if (max <= 0) return { top: count, step: 1 };
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  return { top: Math.ceil(max / step) * step, step };
}

function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Başlıq + qrafik/cədvəl keçidi. rows: [[label, formattedValue]] */
export function ChartCard({ title, sub, rows, children, className = '' }) {
  const [table, setTable] = useState(false);
  return (
    <div className={`card card-pad vz-card ${className}`}>
      <div className="vz-head">
        <div>
          <h3 className="vz-title">{title}</h3>
          {sub && <span className="small muted">{sub}</span>}
        </div>
        {rows && (
          <button className="vz-toggle" onClick={() => setTable((t) => !t)} aria-pressed={table} aria-label={table ? 'Qrafik görünüşü' : 'Cədvəl görünüşü'} title={table ? 'Qrafik' : 'Cədvəl'}>
            {table ? <BarChart3 /> : <Table2 />}
          </button>
        )}
      </div>
      {table && rows ? (
        <div className="vz-table" data-lenis-prevent>
          <table className="table">
            <tbody>{rows.map(([k, v]) => <tr key={k}><td className="muted">{k}</td><td style={{ textAlign: 'right' }} className="mono"><b>{v}</b></td></tr>)}</tbody>
          </table>
        </div>
      ) : children}
    </div>
  );
}

/** Zamana görə tək seriya — sütunlar. data: [{date:'YYYY-MM-DD', value}] */
export function ColumnChart({ data, format = compact, height = 240, name = 'Dəyər' }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState(null);
  const clip = useId().replace(/:/g, '');
  const pad = { t: 26, r: 6, b: 28, l: 40 };
  const max = Math.max(0, ...data.map((d) => d.value));
  const { top, step } = niceScale(max);
  const ticks = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  const iw = Math.max(0, w - pad.l - pad.r);
  const ih = height - pad.t - pad.b;
  const band = data.length ? iw / data.length : 0;
  const bw = Math.max(4, Math.min(24, band * 0.62));
  const base = pad.t + ih;
  const y = (v) => base - (v / top) * ih;
  const every = Math.max(1, Math.ceil(46 / Math.max(band, 1)));
  const maxIdx = data.findIndex((d) => d.value === max && max > 0);

  const barPath = (x, v) => {
    const yy = y(v);
    const h = base - yy;
    if (h <= 0) return '';
    const r = Math.min(4, h, bw / 2);
    return `M${x},${base} V${yy + r} Q${x},${yy} ${x + r},${yy} H${x + bw - r} Q${x + bw},${yy} ${x + bw},${yy + r} V${base} Z`;
  };

  const hv = hover !== null ? data[hover] : null;
  const hx = hover !== null ? pad.l + band * hover + band / 2 : 0;

  return (
    <div className="vz-plot" ref={ref} style={{ height }} onPointerLeave={() => setHover(null)}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={`${name}: ${data.length} günlük sütun qrafiki`}>
          <defs><clipPath id={clip}><rect x={pad.l} y={0} width={iw} height={base} /></clipPath></defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="vz-grid" />
              <text x={pad.l - 8} y={y(t)} className="vz-ax" textAnchor="end" dominantBaseline="central">{compact(t)}</text>
            </g>
          ))}
          <g clipPath={`url(#${clip})`}>
            {data.map((d, i) => {
              const x = pad.l + band * i + (band - bw) / 2;
              const p = barPath(x, d.value);
              return p ? (
                <motion.path key={d.date} d={p} fill={hover === i ? SERIES_HOVER : SERIES}
                  initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: 1, transformBox: 'fill-box' }}
                  transition={{ duration: 0.7, ease: EASE, delay: i * 0.03 }} />
              ) : null;
            })}
          </g>
          {maxIdx >= 0 && hover === null && (
            <text x={pad.l + band * maxIdx + band / 2} y={y(max) - 8} textAnchor="middle" className="vz-val">{format(max)}</text>
          )}
          {data.map((d, i) => (i % every === (data.length - 1) % every ? (
            <text key={d.date} x={pad.l + band * i + band / 2} y={height - 8} textAnchor="middle" className="vz-ax">{dayLabel(d.date)}</text>
          ) : null))}
          {data.map((d, i) => (
            <rect key={d.date} x={pad.l + band * i} y={pad.t - 10} width={band} height={ih + 10} fill="transparent" tabIndex={0}
              className="vz-hit" aria-label={`${dayLabel(d.date)}: ${format(d.value)}`}
              onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
          ))}
        </svg>
      )}
      {hv && (
        <div className="vz-tip" style={{ left: Math.min(Math.max(hx, 60), w - 60), top: Math.max(0, y(hv.value) - 12) }}>
          <b>{format(hv.value)}</b>
          <span><i style={{ background: SERIES_HOVER }} />{name} · {dayLabel(hv.date)}</span>
        </div>
      )}
    </div>
  );
}

/** Sıralanmış üfüqi barlar (hissə–bütöv, bir rəng). items: [{label, value}] */
export function BarList({ items, format = compact, empty = 'Məlumat yoxdur' }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const [hover, setHover] = useState(null);
  if (!items.length) return <p className="small muted">{empty}</p>;
  return (
    <div className="vz-bars" role="list">
      {items.map((it, i) => (
        <div key={it.label} className="vz-brow" role="listitem" tabIndex={0} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
          aria-label={`${it.label}: ${format(it.value)}`}>
          <span className="vz-blabel clamp-1">{it.label}</span>
          <div className="vz-btrack">
            <motion.i style={{ background: hover === i ? SERIES_HOVER : SERIES }} initial={{ width: 0 }} whileInView={{ width: `${(it.value / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: i * 0.05 }} />
          </div>
          <b className="vz-bval">{format(it.value)}</b>
        </div>
      ))}
    </div>
  );
}

function Spark({ data }) {
  const w = 96, h = 30;
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) => [(i / Math.max(1, data.length - 1)) * (w - 4) + 2, h - 3 - (v / max) * (h - 6)]);
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h} className="vz-spark" aria-hidden>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--dim)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {last && <circle cx={last[0]} cy={last[1]} r="4" fill={SERIES_HOVER} stroke="var(--s1)" strokeWidth="2" />}
    </svg>
  );
}

/** KPI: label · value · (delta) · (sparkline). delta: faiz dəyişməsi, upGood: artım yaxşıdırmı */
export function StatTile({ label, value, sub, delta, upGood = true, spark, icon, accent = false }) {
  const dir = delta === undefined || delta === null ? null : delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
  const good = dir === 'flat' ? null : (dir === 'up') === upGood;
  return (
    <div className={`vz-stat ${accent ? 'accent' : ''}`}>
      <div className="row between" style={{ gap: 10 }}>
        <span className="small muted">{label}</span>
        {icon && <span className="vz-stat-ic">{icon}</span>}
      </div>
      <b className="vz-stat-v">{value}</b>
      <div className="row between" style={{ gap: 10, minHeight: 30 }}>
        <span className="tiny muted">
          {dir && (
            <span className={`vz-delta ${good === null ? '' : good ? 'good' : 'bad'}`}>
              {dir === 'up' ? <ArrowUpRight /> : dir === 'down' ? <ArrowDownRight /> : <Minus />}
              {delta > 0 ? '+' : ''}{delta}%
            </span>
          )}
          {sub}
        </span>
        {spark && <Spark data={spark} />}
      </div>
    </div>
  );
}

/** Tək nisbət limitə qarşı. */
export function Meter({ value, label, sub }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="vz-meter">
      <div className="row between"><span className="small muted">{label}</span><b className="vz-meter-v">{v}%</b></div>
      <div className="vz-mtrack" role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <motion.i initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 1.1, ease: EASE }} />
      </div>
      {sub && <span className="tiny muted">{sub}</span>}
    </div>
  );
}

/** Son 7 gün vs əvvəlki 7 gün, faizlə. */
export function weekDelta(series) {
  const vals = series.map((d) => d.value);
  const cur = vals.slice(-7).reduce((s, v) => s + v, 0);
  const prev = vals.slice(-14, -7).reduce((s, v) => s + v, 0);
  if (!prev) return cur ? 100 : 0;
  return Math.round(((cur - prev) / prev) * 100);
}
