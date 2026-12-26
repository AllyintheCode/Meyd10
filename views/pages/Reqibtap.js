'use client';
// RəqibTap — elan axtarışı: filtrlər (URL ilə sinxron), sıralama, grid və xəritə görünüşü.
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, LayoutGrid, Map as MapIcon, SlidersHorizontal, X, Plus, MapPin, Clock, RotateCcw } from 'lucide-react';
import { ListingCard } from '../cards';
import { Empty, Seg } from '../ui';
import MapView from '../site/MapView';
import { CATEGORIES, ACTIVE_CATS, AREAS, LEVELS, LISTING_TYPES, catById } from '@/lib/constants';
import { ymd, addDays, parseYmd, niceDate } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const WHEN = [['all', 'İstənilən'], ['today', 'Bu gün'], ['tomorrow', 'Sabah'], ['weekend', 'Həftəsonu'], ['week', '7 gün']];
const SORTS = [['soon', 'Ən yaxın'], ['new', 'Ən yeni'], ['popular', 'Populyar']];
const DEF = { q: '', cat: 'all', area: 'all', type: 'all', level: 'all', price: 'all', when: 'all', sort: 'soon', view: 'grid' };

function matchWhen(date, when) {
  if (when === 'all') return true;
  const today = ymd();
  if (when === 'today') return date === today;
  if (when === 'tomorrow') return date === ymd(addDays(new Date(), 1));
  const lim = ymd(addDays(new Date(), 7));
  if (when === 'week') return date >= today && date <= lim;
  if (when === 'weekend') { const d = parseYmd(date).getDay(); return date <= lim && (d === 0 || d === 6); }
  return true;
}

export default function ReqibtapExplorer({ listings, initial = {}, groupCats = 'all' }) {
  const [f, setF] = useState(() => ({ ...DEF, ...Object.fromEntries(Object.entries(initial).filter(([k, v]) => k in DEF && v)) }));
  const [drawer, setDrawer] = useState(false);
  const [active, setActive] = useState(null);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const reset = () => setF((o) => ({ ...DEF, view: o.view }));

  useEffect(() => {
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => { if (v && v !== DEF[k]) p.set(k, v); });
    const qs = p.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [f]);

  const cats = groupCats === 'active' ? ACTIVE_CATS : groupCats === 'compete' ? CATEGORIES : [...CATEGORIES, ...ACTIVE_CATS];

  const list = useMemo(() => {
    const s = f.q.trim().toLocaleLowerCase('az');
    let out = listings.filter((l) =>
      (f.cat === 'all' || l.cat === f.cat) && (f.area === 'all' || l.area === f.area) && (f.type === 'all' || l.type === f.type) &&
      (f.level === 'all' || l.level === f.level) && (f.price === 'all' || (f.price === 'free' ? !l.price : l.price > 0)) &&
      matchWhen(l.date, f.when) && (!s || `${l.title} ${l.description} ${l.address} ${l.catName}`.toLocaleLowerCase('az').includes(s)));
    if (f.sort === 'new') out = [...out].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (f.sort === 'popular') out = [...out].sort((a, b) => (b.count + b.pendingCount) - (a.count + a.pendingCount));
    return out;
  }, [listings, f]);

  const activeFilters = ['cat', 'area', 'type', 'level', 'price', 'when'].filter((k) => f[k] !== 'all');
  const label = (k) => ({
    cat: catById(f.cat).name, area: AREAS.find((a) => a.id === f.area)?.name, type: LISTING_TYPES.find((t) => t.id === f.type)?.name,
    level: f.level, price: f.price === 'free' ? 'Pulsuz' : 'Ödənişli', when: WHEN.find((w) => w[0] === f.when)?.[1],
  }[k]);
  const points = list.map((l) => ({ id: l.id, lat: l.lat, lng: l.lng, title: l.title, sub: `${niceDate(l.date)} · ${l.time} · ${l.areaName}`, href: `/reqibtap/${l.id}`, img: l.image, emoji: l.catEmoji }));

  const filters = (
    <div className="ex-filters">
      <div className="ex-fh row between">
        <b className="f-head">Filtrlər</b>
        {activeFilters.length > 0 && <button className="tiny neon row" style={{ gap: 6 }} onClick={reset}><RotateCcw style={{ width: 13 }} />Sıfırla</button>}
        <button className="icon-btn ex-x" onClick={() => setDrawer(false)} aria-label="Bağla"><X /></button>
      </div>
      <div className="ex-block">
        <span className="label">Fəaliyyət</span>
        <div className="ex-cats">
          <button className={`ex-cat ${f.cat === 'all' ? 'on' : ''}`} onClick={() => set('cat', 'all')}><span>✨</span>Hamısı</button>
          {cats.map((c) => (
            <button key={c.id} className={`ex-cat ${f.cat === c.id ? 'on' : ''}`} onClick={() => set('cat', c.id)}><span>{c.emoji}</span>{c.name}</button>
          ))}
        </div>
      </div>
      <div className="ex-block">
        <span className="label">Vaxt</span>
        <div className="row-wrap">{WHEN.map(([v, n]) => <button key={v} className={`chip chip-sm ${f.when === v ? 'on' : ''}`} onClick={() => set('when', v)}>{n}</button>)}</div>
      </div>
      <div className="ex-block">
        <span className="label">Ərazi</span>
        <select className="select" value={f.area} onChange={(e) => set('area', e.target.value)}>
          <option value="all">Bütün Bakı</option>
          {AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>
      <div className="ex-block">
        <span className="label">Elan növü</span>
        <select className="select" value={f.type} onChange={(e) => set('type', e.target.value)}>
          <option value="all">Hamısı</option>
          {LISTING_TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div className="ex-block">
        <span className="label">Səviyyə</span>
        <div className="row-wrap">
          <button className={`chip chip-sm ${f.level === 'all' ? 'on' : ''}`} onClick={() => set('level', 'all')}>Hamısı</button>
          {LEVELS.map((l) => <button key={l} className={`chip chip-sm ${f.level === l ? 'on' : ''}`} onClick={() => set('level', l)}>{l}</button>)}
        </div>
      </div>
      <div className="ex-block">
        <span className="label">Qiymət</span>
        <Seg options={[['all', 'Hamısı'], ['free', 'Pulsuz'], ['paid', 'Ödənişli']]} value={f.price} onChange={(v) => set('price', v)} />
      </div>
      <button className="btn btn-primary btn-block ex-apply" onClick={() => setDrawer(false)}>{list.length} nəticəni göstər</button>
    </div>
  );

  return (
    <section className="section-sm ex-sec">
      <div className="wrap ex-grid">
        <aside className={`ex-side ${drawer ? 'open' : ''}`} data-lenis-prevent>{filters}</aside>
        {drawer && <div className="ex-dim" onClick={() => setDrawer(false)} />}

        <div className="ex-main">
          <div className="ex-bar">
            <div className="input-icon grow">
              <Search />
              <input className="input" value={f.q} onChange={(e) => set('q', e.target.value)} placeholder="Axtar: futbol, nərd, Nəsimi..." />
            </div>
            <button className="btn btn-dark ex-fbtn" onClick={() => setDrawer(true)}><SlidersHorizontal />Filtr{activeFilters.length ? ` (${activeFilters.length})` : ''}</button>
            <select className="select ex-sort" value={f.sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sıralama">
              {SORTS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
            <div className="ex-view">
              <button className={f.view === 'grid' ? 'on' : ''} onClick={() => set('view', 'grid')} aria-label="Grid"><LayoutGrid /></button>
              <button className={f.view === 'map' ? 'on' : ''} onClick={() => set('view', 'map')} aria-label="Xəritə"><MapIcon /></button>
            </div>
          </div>

          <div className="ex-meta row between">
            <span className="muted small"><b className="neon">{list.length}</b> aktiv elan tapıldı</span>
            <div className="row-wrap">
              <AnimatePresence>
                {activeFilters.map((k) => (
                  <motion.button key={k} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                    className="badge b-neon ex-pill" onClick={() => set(k, 'all')}>{label(k)}<X /></motion.button>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {list.length === 0 ? (
            <Empty icon="🔍" title="Uyğun elan tapılmadı" text="Filtrləri dəyiş və ya öz elanını yarat — rəqiblər səni tapsın.">
              <div className="row-wrap" style={{ justifyContent: 'center' }}>
                <button className="btn btn-ghost btn-sm" onClick={reset}><RotateCcw />Filtrləri sıfırla</button>
                <Link href={`/reqibtap/yeni${f.cat !== 'all' ? `?cat=${f.cat}` : ''}`} className="btn btn-primary btn-sm"><Plus />Elan yarat</Link>
              </div>
            </Empty>
          ) : f.view === 'map' ? (
            <div className="ex-map">
              <div className="ex-mlist" data-lenis-prevent>
                {list.map((l) => (
                  <div key={l.id} role="button" tabIndex={0} className={`ex-mrow ${active === l.id ? 'on' : ''}`} onClick={() => setActive(l.id)} onKeyDown={(e) => e.key === 'Enter' && setActive(l.id)}>
                    <img src={l.image} alt="" />
                    <div className="grow">
                      <b className="clamp-2">{l.title}</b>
                      <span className="tiny dim row" style={{ gap: 8 }}>
                        <span className="row" style={{ gap: 4 }}><Clock style={{ width: 12 }} />{niceDate(l.date)} {l.time}</span>
                        <span className="row" style={{ gap: 4 }}><MapPin style={{ width: 12 }} />{l.areaName}</span>
                      </span>
                    </div>
                    <Link href={`/reqibtap/${l.id}`} className="btn btn-xs btn-dark" onClick={(e) => e.stopPropagation()}>Aç</Link>
                  </div>
                ))}
              </div>
              <MapView points={points} activeId={active} onSelect={setActive} height={640} />
            </div>
          ) : (
            <motion.div layout className="ex-cards">
              <AnimatePresence mode="popLayout">
                {list.map((l, i) => (
                  <motion.div key={l.id} layout initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.5, ease: EASE, delay: Math.min(i, 8) * 0.04 }}>
                    <ListingCard l={l} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
