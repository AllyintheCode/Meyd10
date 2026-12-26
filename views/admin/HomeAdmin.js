'use client';
// Admin → Ana səhifə: showreel və bölmələri aç/bağla, kateqoriya plitələrini redaktə et, gizlət, ölçüsünü seç və sırala.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Reorder, motion, useDragControls } from 'framer-motion';
import {
  ExternalLink, GripVertical, ArrowUp, ArrowDown, Pencil, RotateCcw, Check, Upload, Film, X, EyeOff, Clapperboard, LayoutGrid,
  Lock, Plus, ArrowUpRight, AlertTriangle, Rows3,
} from 'lucide-react';
import { useApp, useRun } from '../providers';
import { api, upload } from '../lib/api';
import { Modal, Field, Seg } from '../ui';
import { Head, Toggle, Confirm } from './Sections';
import { REEL } from '../site/Showreel';
import { HOME_SECTIONS, TILE_SIZES } from '@/lib/constants';

const SIZE_CLASS = { big: 'b-big', tall: 'b-tall', wide: 'b-wide', normal: '' };
const SIZE = Object.fromEntries(TILE_SIZES.map((s) => [s.id, s]));
const FIELDS = ['name', 'emoji', 'img', 'video', 'size', 'visible'];
const sameCat = (a, b) => !!a && !!b && FIELDS.every((k) => a[k] === b[k]);
const sameOrder = (a, b) => a.map((c) => c.id).join() === b.map((c) => c.id).join();

const EMOJIS = ['⚽', '🏀', '🎾', '🎱', '🏓', '🀄', '🁢', '🎲', '🎮', '🖥️', '🥊', '🏐', '🏈', '⚾', '🏒', '🏸', '🥋', '🤼', '🏊', '🚴', '🏃', '🏋️', '🎯', '♟️', '🃏', '🏆', '🔥', '⚡'];
const IMG_LIB = [
  ...['futbol', 'basket', 'tennis', 'bilyard', 'stol', 'okey', 'domino', 'nerd', 'ps', 'pc', 'doyus', 'diger'].map((k) => `/media/img/cat-${k}.webp`),
  ...['arena', 'stadium', 'lights', 'gaming', 'boxing', 'tennis', 'run-night', 'hero'].map((k) => `/media/img/w-${k}.webp`),
  ...['futbol', 'basket', 'tennis', 'pingpong', 'bilyard', 'gaming', 'nerd', 'fight', 'gym'].flatMap((k) => [1, 2, 3].map((n) => `/media/img/ar-${k}-${n}.webp`)),
];
const VID_LIB = ['v-futbol', 'v-basket', 'v-tennis', 'v-bilyard', 'v-gaming', 'v-boks', 'v-gym', 'v-run', 'v-stadium', 'hero-1', 'hero-2', 'hero-3', 'hero-4', 'hero-5']
  .map((v) => `/media/v/${v}.mp4`);
const vidLabel = (src) => (src.startsWith('/api/') ? 'Yüklənmiş video' : src.split('/').pop().replace(/\.\w+$/, '').replace(/^v-/, ''));

// CSS Grid "row dense" auto-yerləşdirməsinin eyni alqoritmi: hər plitə yuxarı-soldan ilk sığdığı yerə düşür.
// Önizləmədə boş qalan xanaları göstərmək üçün istifadə olunur.
function packGrid(items, cols) {
  const grid = [];
  const free = (r, c) => !grid[r]?.[c];
  items.forEach(({ w, h }) => {
    const cw = Math.min(w, cols);
    for (let r = 0; ; r++) {
      for (let c = 0; c + cw <= cols; c++) {
        let fits = true;
        for (let dr = 0; dr < h && fits; dr++) for (let dc = 0; dc < cw && fits; dc++) if (!free(r + dr, c + dc)) fits = false;
        if (fits) {
          for (let dr = 0; dr < h; dr++) for (let dc = 0; dc < cw; dc++) (grid[r + dr] = grid[r + dr] || [])[c + dc] = true;
          return;
        }
      }
    }
  });
  const holes = [];
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < cols; c++) if (free(r, c)) holes.push({ r, c });
  return { rows: grid.length, holes };
}

// ───────────────────────── Showreel kartı ─────────────────────────
function ReelCard({ on, disabled, onToggle }) {
  const vref = useRef(null);
  useEffect(() => {
    const v = vref.current;
    if (!v) return;
    if (on) v.play().catch(() => {}); else v.pause();
  }, [on]);
  return (
    <div className={`card hm-reel ${on ? '' : 'off'}`}>
      <div className="hm-reel-media">
        <video ref={vref} src="/media/v/v-stadium.mp4" poster="/media/img/w-stadium.webp" muted loop playsInline preload="metadata" />
        <span className={`badge ${on ? 'b-solid' : 'b-glass'} hm-reel-badge`}>{on ? <><span className="live-dot" />Aktiv</> : <><EyeOff />Bağlı</>}</span>
      </div>
      <div className="hm-reel-b">
        <div className="hm-cardhead">
          <div>
            <h3 className="hm-h"><Clapperboard />Showreel</h3>
            <p className="small muted">Hero-dakı «Showreel-ə bax» düyməsi və «Meydana gəl» video bölməsi. Bağlı olduqda hər ikisi ana səhifədən gizlənir.</p>
          </div>
          <Toggle on={on} disabled={disabled} label={on ? 'Showreel-i bağla' : 'Showreel-i aç'} onClick={onToggle} />
        </div>
        <div className="hm-clips">
          {REEL.map((r) => <span key={r.src} className="hm-clip">{r.emoji} {r.title}</span>)}
        </div>
        <span className="tiny dim">{REEL.length} klip · növbə ilə avtomatik oynayır</span>
      </div>
    </div>
  );
}

// ───────────────────────── Canlı bento önizləməsi ─────────────────────────
function BentoPreview({ cats, cols }) {
  const shown = cats.filter((c) => c.visible);
  const key = shown.map((c) => `${c.id}:${c.size}`).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { rows, holes } = useMemo(() => packGrid([...shown.map((c) => ({ w: SIZE[c.size].cols, h: SIZE[c.size].rows })), { w: 1, h: 1 }], cols), [key, cols]);
  return (
    <>
      <div className={`hm-bento ${cols === 2 ? 'mob' : ''}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {holes.map((h) => <div key={`h-${h.r}-${h.c}`} className="hm-hole" style={{ gridRow: h.r + 1, gridColumn: h.c + 1 }} aria-hidden />)}
        {shown.map((c) => (
          <motion.div layout key={c.id} className={`hm-bi ${SIZE_CLASS[c.size]}`} transition={{ type: 'spring', stiffness: 420, damping: 36 }}>
            <img src={c.img} alt="" loading="lazy" />
            <span>{c.emoji}</span>
            <b>{c.name}</b>
          </motion.div>
        ))}
        <motion.div layout className="hm-bi hm-bcta" title="«Öz oyununu yarat» plitəsi" transition={{ type: 'spring', stiffness: 420, damping: 36 }}><Plus /></motion.div>
      </div>
      <p className={`hm-pinfo ${holes.length ? 'warn' : ''}`}>
        {holes.length ? <AlertTriangle /> : <Check />}
        {rows} sıra · {holes.length ? `${holes.length} boş xana — ölçüləri dəyişərək doldura bilərsən` : 'boş xana yoxdur'}
      </p>
    </>
  );
}

// ───────────────────────── Kateqoriya sətri ─────────────────────────
function CatRow({ c, i, n, count, changed, disabled, onDragStart, onDragEnd, onMove, onSize, onToggle, onEdit }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={c} dragListener={false} dragControls={controls} onDragStart={onDragStart} onDragEnd={onDragEnd}
      className={`hm-row ${c.visible ? '' : 'off'}`} whileDrag={{ scale: 1.015, boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.75)', zIndex: 3 }}>
      <button type="button" className="hm-grip" disabled={disabled} title="Sürüşdürərək sırala" aria-label={`${c.name} — sürüşdürərək sırala`}
        onPointerDown={(e) => { if (!disabled) { e.preventDefault(); controls.start(e); } }}><GripVertical /></button>
      <span className="hm-ord mono">{String(i + 1).padStart(2, '0')}</span>
      <span className="hm-thumb"><img src={c.img} alt="" loading="lazy" /><i>{c.emoji}</i></span>
      <div className="hm-rname">
        <b className="small clamp-1">{c.name}</b>
        <span className="tiny dim clamp-1">{count} aktiv elan{c.video ? ' · video' : ''}{c.visible ? '' : ' · gizli'}{changed ? ' · dəyişdirilib' : ''}</span>
      </div>
      <div className="hm-ractions">
        <select name={`size-${c.id}`} className="select hm-size" value={c.size} disabled={disabled} onChange={(e) => onSize(e.target.value)} aria-label={`${c.name} — plitə ölçüsü`}>
          {TILE_SIZES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <span className="hm-move">
          <button type="button" className="icon-btn adm-ib" disabled={disabled || i === 0} onClick={() => onMove(-1)} aria-label={`${c.name} — yuxarı`}><ArrowUp /></button>
          <button type="button" className="icon-btn adm-ib" disabled={disabled || i === n - 1} onClick={() => onMove(1)} aria-label={`${c.name} — aşağı`}><ArrowDown /></button>
        </span>
        <Toggle on={c.visible} disabled={disabled} label={c.visible ? `${c.name} — gizlət` : `${c.name} — göstər`} onClick={onToggle} />
        <button type="button" className="icon-btn adm-ib" onClick={onEdit} title="Redaktə et" aria-label={`${c.name} — redaktə et`}><Pencil /></button>
      </div>
    </Reorder.Item>
  );
}

// ───────────────────────── Redaktə formu ─────────────────────────
function CatForm({ cat, def, count, busy, onClose, onSave }) {
  const { toast } = useApp();
  const [f, setF] = useState(cat);
  const [pct, setPct] = useState(null);
  const imgRef = useRef(null);
  const vidRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const doUpload = async (file, kind) => {
    if (!file) return;
    try {
      setPct(0);
      const r = await upload(file, setPct);
      if (r.type !== kind) throw new Error(kind === 'video' ? 'Video faylı seçin (MP4, WEBM, MOV)' : 'Şəkil faylı seçin (JPG, PNG, WEBP)');
      setF((p) => ({ ...p, [kind === 'video' ? 'video' : 'img']: r.url }));
      toast(kind === 'video' ? 'Video yükləndi' : 'Şəkil yükləndi');
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setPct(null);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    onSave({ ...f, name: f.name.trim(), emoji: f.emoji.trim() || def.emoji });
  };
  const imgs = [...new Set([f.img, cat.img, def.img, ...IMG_LIB])].filter(Boolean);
  const vids = [...new Set([f.video, cat.video, def.video, ...VID_LIB])].filter(Boolean);

  return (
    <Modal open onClose={onClose} wide title="Kateqoriyanı redaktə et" subtitle={`${def.emoji} ${def.name} · ana səhifədəki plitə`}>
      <form className="hm-form" onSubmit={submit}>
        <div className="stack" style={{ gap: 16, minWidth: 0 }}>
          <div className="hm-f2">
            <Field label="Ad"><input name="name" className="input" value={f.name} onChange={set('name')} minLength={2} maxLength={40} required /></Field>
            <Field label="Emoji"><input name="emoji" className="input hm-emoji-in" value={f.emoji} onChange={set('emoji')} maxLength={16} aria-label="Emoji" /></Field>
          </div>
          <div className="hm-emojis" role="group" aria-label="Emoji seç">
            {EMOJIS.map((e) => <button type="button" key={e} className={f.emoji === e ? 'on' : ''} onClick={() => setF({ ...f, emoji: e })} aria-label={`Emoji ${e}`}>{e}</button>)}
          </div>

          <Field label="Plitə ölçüsü">
            <div className="hm-sizes">
              {TILE_SIZES.map((s) => (
                <button type="button" key={s.id} className={f.size === s.id ? 'on' : ''} onClick={() => setF({ ...f, size: s.id })} aria-pressed={f.size === s.id}>
                  <span className="hm-sz-ico">{[0, 1, 2, 3].map((k) => <i key={k} className={k % 2 < s.cols && Math.floor(k / 2) < s.rows ? 'on' : ''} />)}</span>
                  {s.name}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Şəkil" hint="Kitabxanadan seç və ya öz şəklini yüklə (JPG, PNG, WEBP · 8 MB-a qədər)">
            <div className="adm-timgs hm-lib" data-lenis-prevent>
              <button type="button" className="adm-tup" onClick={() => imgRef.current?.click()} disabled={pct !== null}><Upload />{pct !== null ? `${pct}%` : 'Yüklə'}</button>
              {imgs.map((src) => (
                <button type="button" key={src} className={f.img === src ? 'on' : ''} onClick={() => setF({ ...f, img: src })} aria-label="Bu şəkli seç">
                  <img src={src} alt="" loading="lazy" />{f.img === src && <Check />}
                </button>
              ))}
            </div>
            <input ref={imgRef} name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => { doUpload(e.target.files?.[0], 'image'); e.target.value = ''; }} />
          </Field>

          <Field label="Hover video" hint="Kursor plitənin üzərinə gələndə oynayır (MP4 / WEBM · 80 MB-a qədər)">
            <div className="row-wrap" style={{ gap: 6 }}>
              <button type="button" className={`chip chip-sm ${!f.video ? 'on' : ''}`} onClick={() => setF({ ...f, video: '' })}><X style={{ width: 14 }} />Videosuz</button>
              {vids.map((v) => <button type="button" key={v} className={`chip chip-sm ${f.video === v ? 'on' : ''}`} onClick={() => setF({ ...f, video: v })}>{vidLabel(v)}</button>)}
              <button type="button" className="chip chip-sm" onClick={() => vidRef.current?.click()} disabled={pct !== null}><Film style={{ width: 14 }} />{pct !== null ? `${pct}%` : 'Video yüklə'}</button>
            </div>
            <input ref={vidRef} name="video" type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => { doUpload(e.target.files?.[0], 'video'); e.target.value = ''; }} />
          </Field>

          <div className="hm-vis">
            <Toggle on={f.visible} label="Ana səhifədə göstər" onClick={() => setF({ ...f, visible: !f.visible })} />
            <div><b className="small">Ana səhifədə göstər</b><span className="tiny dim">Söndürülsə plitə gizlənir — kateqoriya RəqibTap-da və elanlarda qalır</span></div>
          </div>
        </div>

        <div className="hm-fprev">
          <span className="tiny upper dim">Önizləmə</span>
          <div className={`hm-tile sz-${f.size} ${SIZE_CLASS[f.size]} ${f.visible ? '' : 'off'}`}>
            <div className="cat-tile">
              <div className="media-cover shade" style={{ position: 'absolute', inset: 0 }}>
                <img src={f.img} alt="" />
                {f.video && <video key={f.video} className="ct-video" src={f.video} muted loop playsInline autoPlay />}
              </div>
              <span className="ct-emoji">{f.emoji || def.emoji}</span>
              <div className="ct-body"><h3>{f.name || def.name}</h3><span className="ct-count"><span className="live-dot" />{count} aktiv elan</span></div>
              <span className="ct-go"><ArrowUpRight /></span>
            </div>
          </div>
          {!f.visible && <span className="hm-note"><EyeOff />Bu plitə ana səhifədə gizli olacaq</span>}
        </div>

        <div className="hm-ffoot">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF({ ...def })} disabled={sameCat(f, def)}><RotateCcw />Standarta qaytar</button>
          <div className="row" style={{ gap: 10 }}>
            <button type="button" className="btn btn-dark" onClick={onClose}>İmtina</button>
            <button className="btn btn-primary" disabled={busy || pct !== null || sameCat(f, cat)}>{busy ? <span className="spinner" /> : <Check />}Yadda saxla</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

// ───────────────────────── Səhifə ─────────────────────────
export default function HomeAdmin({ config, defaults, counts }) {
  const [run, busy] = useRun();
  const [sections, setSections] = useState(config.sections);
  const [cats, setCats] = useState(config.categories);
  const [edit, setEdit] = useState(null);
  const [reset, setReset] = useState(false);
  const [mode, setMode] = useState('desk');
  const [saved, setSaved] = useState(false);
  const catsRef = useRef(cats);
  const dragFrom = useRef(null);

  useEffect(() => {
    setSections(config.sections);
    setCats(config.categories);
    catsRef.current = config.categories;
  }, [config]);

  const def = useMemo(() => Object.fromEntries(defaults.map((d) => [d.id, d])), [defaults]);
  const visible = cats.filter((c) => c.visible).length;
  const changed = cats.filter((c) => !sameCat(c, def[c.id])).length;
  const reordered = !sameOrder(cats, defaults);
  const locked = !!busy;

  const applyCats = (list) => { catsRef.current = list; setCats(list); };

  // Optimistik yeniləmə: dərhal göstər, server rədd etsə əvvəlki vəziyyətə qayıt.
  const saveCats = async (next, prev, ok) => {
    applyCats(next);
    const r = await run('cats', () => api('/admin/home/categories', { method: 'PUT', body: { categories: next } }), { ok, refresh: false });
    if (r?.home) { applyCats(r.home.categories); setSaved(true); } else applyCats(prev);
    return r;
  };
  const patchCat = (id, patch, ok) => saveCats(cats.map((c) => (c.id === id ? { ...c, ...patch } : c)), cats, ok);
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= cats.length) return;
    const next = [...cats];
    [next[i], next[j]] = [next[j], next[i]];
    saveCats(next, cats);
  };
  const onDragStart = () => { dragFrom.current = catsRef.current; };
  const onDragEnd = () => {
    const before = dragFrom.current;
    dragFrom.current = null;
    if (before && !sameOrder(before, catsRef.current)) saveCats(catsRef.current, before);
  };

  const toggleSection = async (id) => {
    const prev = sections;
    const val = !sections[id];
    const name = HOME_SECTIONS.find((s) => s.id === id)?.name || id;
    setSections({ ...sections, [id]: val });
    const r = await run(`s-${id}`, () => api('/admin/home/sections', { method: 'PATCH', body: { sections: { [id]: val } } }),
      { ok: val ? `«${name}» ana səhifədə göstərilir` : `«${name}» ana səhifədən gizlədildi`, refresh: false });
    if (r?.home) { setSections(r.home.sections); setSaved(true); } else setSections(prev);
  };

  const doReset = async () => {
    const r = await run('reset', () => api('/admin/home/categories', { method: 'DELETE' }),
      { ok: 'Kateqoriyalar standart vəziyyətə qaytarıldı', refresh: false, onOk: () => setReset(false) });
    if (r?.home) { applyCats(r.home.categories); setSaved(true); }
  };

  const status = busy
    ? <><span className="spinner" />Saxlanılır…</>
    : saved ? <><Check />Yadda saxlanıldı</> : 'Dəyişikliklər avtomatik saxlanılır';

  return (
    <div className="stack" style={{ gap: 20 }}>
      <Head title="Ana səhifə" sub="Showreel-i və bölmələri aç-bağla, kateqoriya plitələrini redaktə et, gizlət və sırala. Dəyişikliklər saytda dərhal görünür.">
        <a href="/" target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><ExternalLink />Ana səhifəyə bax</a>
      </Head>

      <div className="hm-top">
        <ReelCard on={sections.showreel} disabled={locked} onToggle={() => toggleSection('showreel')} />
        <div className={`card card-pad hm-sum ${sections.categories ? '' : 'off'}`}>
          <div className="hm-cardhead">
            <div>
              <h3 className="hm-h"><LayoutGrid />Kateqoriyalar bölməsi</h3>
              <p className="small muted">«Hansı meydanda oynayırsan?» plitələri. Bağlı olduqda bölmə ana səhifədən tam gizlənir.</p>
            </div>
            <Toggle on={sections.categories} disabled={locked} label={sections.categories ? 'Kateqoriyalar bölməsini bağla' : 'Kateqoriyalar bölməsini aç'} onClick={() => toggleSection('categories')} />
          </div>
          <div className="hm-kpis">
            <div><b className="neon">{visible}</b><span>görünür</span></div>
            <div><b>{cats.length - visible}</b><span>gizli</span></div>
            <div><b>{changed}</b><span>dəyişdirilib</span></div>
          </div>
          {!sections.categories
            ? <p className="hm-note"><EyeOff />Bölmə bağlıdır — ana səhifədə göstərilmir.</p>
            : visible === 0 && <p className="hm-note"><AlertTriangle />Heç bir plitə görünmür — bölmə ana səhifədə göstərilməyəcək.</p>}
        </div>
      </div>

      <section className="card card-pad">
        <div className="hm-cats-head">
          <div>
            <h3 className="hm-h"><LayoutGrid />Kateqoriya plitələri</h3>
            <p className="small muted">Tutacaqdan sürüşdürərək və ya oxlarla sırala, ölçünü seç, açarla gizlət, qələmlə ad, emoji, şəkil və videonu dəyiş. Bu ayarlar yalnız ana səhifədəki plitələrə aiddir — RəqibTap filtrləri və elanlar dəyişmir.</p>
          </div>
          <div className="row-wrap" style={{ gap: 12 }}>
            <span className="hm-status tiny" aria-live="polite">{status}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setReset(true)} disabled={locked || (!changed && !reordered)}><RotateCcw />Standarta qaytar</button>
          </div>
        </div>
        <div className="hm-cats-grid">
          <Reorder.Group axis="y" values={cats} onReorder={applyCats} className="hm-list">
            {cats.map((c, i) => (
              <CatRow key={c.id} c={c} i={i} n={cats.length} count={counts[c.id] || 0} changed={!sameCat(c, def[c.id])} disabled={locked}
                onDragStart={onDragStart} onDragEnd={onDragEnd} onMove={(d) => move(i, d)} onEdit={() => setEdit(c)}
                onSize={(size) => patchCat(c.id, { size }, `«${c.name}» ölçüsü: ${SIZE[size].name}`)}
                onToggle={() => patchCat(c.id, { visible: !c.visible }, c.visible ? `«${c.name}» ana səhifədən gizlədildi` : `«${c.name}» ana səhifədə göstərilir`)} />
            ))}
          </Reorder.Group>
          <div className="hm-prev">
            <div className="hm-prev-head">
              <span className="tiny upper dim">Canlı önizləmə</span>
              <Seg options={[['desk', 'Kompüter'], ['mob', 'Mobil']]} value={mode} onChange={setMode} />
            </div>
            <div className={sections.categories && visible ? '' : 'hm-dim'}>
              <BentoPreview cats={cats} cols={mode === 'mob' ? 2 : 4} />
            </div>
          </div>
        </div>
      </section>

      <section className="card card-pad">
        <h3 className="hm-h"><Rows3 />Bölmələr</h3>
        <p className="small muted" style={{ marginBottom: 16 }}>Ana səhifədəki blokların sırası və görünməsi. Hero (giriş ekranı) həmişə göstərilir.</p>
        <div className="hm-secs">
          <div className="hm-sec lock">
            <span className="hm-sec-n mono">00</span>
            <div className="hm-sec-t"><b className="small">Hero</b><span className="tiny dim">Video montaj, axtarış paneli və canlı elanlar</span></div>
            <Lock className="hm-lock" aria-label="Həmişə göstərilir" />
          </div>
          {HOME_SECTIONS.map((s, i) => (
            <div key={s.id} className={`hm-sec ${sections[s.id] ? '' : 'off'}`}>
              <span className="hm-sec-n mono">{String(i + 1).padStart(2, '0')}</span>
              <div className="hm-sec-t"><b className="small">{s.name}</b><span className="tiny dim">{s.desc}</span></div>
              <Toggle on={sections[s.id]} disabled={locked} label={sections[s.id] ? `${s.name} — bağla` : `${s.name} — aç`} onClick={() => toggleSection(s.id)} />
            </div>
          ))}
        </div>
      </section>

      {edit && (
        <CatForm key={edit.id} cat={edit} def={def[edit.id]} count={counts[edit.id] || 0} busy={busy === 'cats'} onClose={() => setEdit(null)}
          onSave={async (f) => { const r = await saveCats(cats.map((c) => (c.id === f.id ? f : c)), cats, `«${f.name}» yeniləndi ✅`); if (r) setEdit(null); }} />
      )}
      <Confirm open={reset} onClose={() => setReset(false)} title="Kateqoriyaları standarta qaytar?" busy={busy === 'reset'} okLabel="Standarta qaytar" danger={false}
        text="Bütün ad, emoji, şəkil, video, ölçü, sıra və gizlətmə dəyişiklikləri silinəcək. Bölmələrin açıq/bağlı vəziyyəti dəyişməyəcək." onOk={doReset} />
    </div>
  );
}
