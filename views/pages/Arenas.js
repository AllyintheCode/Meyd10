'use client';
// Arenalar kataloqu: kateqoriya, ərazi, qiymət sıralaması, axtarış, grid / xəritə.
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, LayoutGrid, Map as MapIcon } from 'lucide-react';
import { ArenaCard } from '../cards';
import { Empty } from '../ui';
import MapView from '../site/MapView';
import { AREAS, catById } from '@/lib/constants';

const EASE = [0.22, 1, 0.36, 1];
const DEF = { q: '', cat: 'all', area: 'all', sort: 'top', view: 'grid' };
const SORTS = [['top', 'Ən yüksək reytinq'], ['cheap', 'Ən ucuz'], ['exp', 'Ən bahalı']];

export default function ArenaExplorer({ arenas, initial = {} }) {
  const [f, setF] = useState(() => ({ ...DEF, ...Object.fromEntries(Object.entries(initial).filter(([k, v]) => k in DEF && v)) }));
  const [active, setActive] = useState(null);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));

  useEffect(() => {
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => { if (v && v !== DEF[k]) p.set(k, v); });
    window.history.replaceState(null, '', p.toString() ? `?${p}` : window.location.pathname);
  }, [f]);

  const cats = useMemo(() => [...new Set(arenas.flatMap((a) => a.cats))].map(catById), [arenas]);
  const list = useMemo(() => {
    const s = f.q.trim().toLocaleLowerCase('az');
    const out = arenas.filter((a) => (f.cat === 'all' || a.cats.includes(f.cat)) && (f.area === 'all' || a.area === f.area) &&
      (!s || `${a.name} ${a.address} ${a.areaName} ${a.catNames.join(' ')}`.toLocaleLowerCase('az').includes(s)));
    if (f.sort === 'cheap') return [...out].sort((a, b) => a.price - b.price);
    if (f.sort === 'exp') return [...out].sort((a, b) => b.price - a.price);
    return [...out].sort((a, b) => (b.featured - a.featured) || (b.rating - a.rating));
  }, [arenas, f]);
  const points = list.map((a) => ({ id: a.id, lat: a.lat, lng: a.lng, title: a.name, sub: `${a.areaName} · ${a.price} ₼/saat · ★ ${a.rating || '—'}`, href: `/arenalar/${a.id}`, img: a.cover, emoji: a.catEmoji }));

  return (
    <section className="section-sm ex-sec">
      <div className="wrap">
        <div className="ar-cats scroll-x">
          <button className={`ar-cat ${f.cat === 'all' ? 'on' : ''}`} onClick={() => set('cat', 'all')}><span>🏟️</span>Bütün arenalar</button>
          {cats.map((c) => <button key={c.id} className={`ar-cat ${f.cat === c.id ? 'on' : ''}`} onClick={() => set('cat', c.id)}><span>{c.emoji}</span>{c.name}</button>)}
        </div>
        <div className="ex-bar" style={{ marginTop: 20 }}>
          <div className="input-icon grow">
            <Search />
            <input className="input" value={f.q} onChange={(e) => set('q', e.target.value)} placeholder="Arena adı, ünvan və ya idman növü..." />
          </div>
          <select className="select ex-sort" style={{ width: 180 }} value={f.area} onChange={(e) => set('area', e.target.value)} aria-label="Ərazi">
            <option value="all">Bütün ərazilər</option>
            {AREAS.filter((a) => a.lat).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select className="select ex-sort" style={{ width: 190 }} value={f.sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sıralama">
            {SORTS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
          <div className="ex-view">
            <button className={f.view === 'grid' ? 'on' : ''} onClick={() => set('view', 'grid')} aria-label="Grid"><LayoutGrid /></button>
            <button className={f.view === 'map' ? 'on' : ''} onClick={() => set('view', 'map')} aria-label="Xəritə"><MapIcon /></button>
          </div>
        </div>
        <p className="muted small" style={{ margin: '4px 0 24px' }}><b className="neon">{list.length}</b> məkan tapıldı</p>

        {list.length === 0 ? (
          <Empty icon="🏟️" title="Bu filtrlərə uyğun arena yoxdur" text="Başqa kateqoriya və ya ərazi seç." />
        ) : f.view === 'map' ? (
          <div className="ar-mapwrap">
            <MapView points={points} activeId={active} onSelect={setActive} height={620} />
            <div className="ar-mapcards scroll-x">
              {list.map((a) => (
                <div key={a.id} className={`ar-mc ${active === a.id ? 'on' : ''}`} onMouseEnter={() => setActive(a.id)}><ArenaCard a={a} /></div>
              ))}
            </div>
          </div>
        ) : (
          <motion.div layout className="ar-grid">
            <AnimatePresence mode="popLayout">
              {list.map((a, i) => (
                <motion.div key={a.id} layout className={i === 0 && f.sort === 'top' && a.featured ? 'ar-wide' : ''}
                  initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.55, ease: EASE, delay: Math.min(i, 6) * 0.05 }}>
                  <ArenaCard a={a} big={i === 0 && f.sort === 'top' && a.featured} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
