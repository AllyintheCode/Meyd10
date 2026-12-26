'use client';
// Arena (obyekt) yaratma / redaktə formu — Business panel və Admin paneldə istifadə olunur.
import { useRef, useState } from 'react';
import { Reorder } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Film, Check, Star } from 'lucide-react';
import { Modal, Field } from '../ui';
import { api, upload } from '../lib/api';
import { useApp, useRun } from '../providers';
import { CATEGORIES, ACTIVE_CATS, AREAS, SERVICES } from '@/lib/constants';

const STOCK_IMG = ['futbol', 'basket', 'tennis', 'pingpong', 'bilyard', 'gaming', 'nerd', 'fight', 'gym']
  .flatMap((k) => [1, 2, 3].map((n) => `/media/img/ar-${k}-${n}.webp`));
const STOCK_VID = ['v-futbol', 'v-basket', 'v-tennis', 'v-bilyard', 'v-gaming', 'v-boks', 'v-gym', 'v-stadium'].map((v) => `/media/v/${v}.mp4`);
const H = (h) => `${String(h % 24).padStart(2, '0')}:00${h >= 24 ? ' (+1)' : ''}`;

const blank = { name: '', cats: [], area: 'nesimi', address: '', price: 40, open: 9, close: 23, phone: '', description: '', services: [], images: [], video: '' };

export default function ArenaForm({ open, onClose, arena, owners, onSaved }) {
  const { toast } = useApp();
  const [run, busy] = useRun();
  const [f, setF] = useState(() => (arena ? {
    name: arena.name, cats: arena.cats, area: arena.area, address: arena.address || '', price: arena.price, open: arena.open, close: arena.close,
    phone: arena.phone || '', description: arena.description || '', services: arena.services || [], images: arena.images || [], video: arena.video || '', ownerId: arena.ownerId,
  } : { ...blank, ownerId: owners?.[0]?.id }));
  const [pct, setPct] = useState(null);
  const [lib, setLib] = useState(false);
  const imgRef = useRef(null);
  const vidRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (k, v, max = 99) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v].slice(0, max) });

  const doUpload = async (files, kind) => {
    const list = [...(files || [])];
    if (!list.length) return;
    try {
      for (const file of list) {
        if (kind === 'image' && !file.type.startsWith('image/')) { toast('Yalnız şəkil faylları', 'err'); continue; }
        if (kind === 'video' && !file.type.startsWith('video/')) { toast('Yalnız video faylı', 'err'); continue; }
        setPct(0);
        const r = await upload(file, setPct);
        if (kind === 'image') setF((p) => ({ ...p, images: [...p.images, r.url].slice(0, 10) }));
        else setF((p) => ({ ...p, video: r.url }));
      }
      toast(kind === 'image' ? 'Şəkil yükləndi' : 'Video yükləndi');
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      setPct(null);
    }
  };

  const save = (e) => {
    e.preventDefault();
    if (!f.cats.length) return toast('Ən azı bir fəaliyyət növü seçin', 'err');
    if (!f.images.length) return toast('Ən azı bir şəkil əlavə edin', 'err');
    const body = { ...f, price: Number(f.price), open: Number(f.open), close: Number(f.close) };
    run('save', () => api(arena ? `/arenas/${arena.id}` : '/arenas', { method: arena ? 'PATCH' : 'POST', body }), {
      ok: arena ? 'Obyekt yeniləndi' : 'Obyekt əlavə olundu 🎉',
      onOk: (r) => { onSaved?.(r.arena); onClose(); },
    });
  };

  return (
    <Modal open={open} onClose={onClose} wide title={arena ? 'Obyekti redaktə et' : 'Yeni obyekt'} subtitle={arena ? arena.name : 'Arena, klub, zal və ya kafe əlavə et — dərhal saytda görünəcək'}>
      <form className="stack af" style={{ gap: 18 }} onSubmit={save}>
        <div className="resp-2" style={{ gap: 14 }}>
          <Field label="Obyektin adı"><input className="input" value={f.name} onChange={set('name')} placeholder="Məs: Baku Arena Futbol" maxLength={80} required /></Field>
          {owners ? (
            <Field label="Sahibi"><select className="select" value={f.ownerId} onChange={(e) => setF({ ...f, ownerId: Number(e.target.value) })}>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
          ) : (
            <Field label="Telefon"><input className="input" value={f.phone} onChange={set('phone')} placeholder="+994 12 000 00 00" maxLength={30} /></Field>
          )}
        </div>

        <Field label={`Fəaliyyət növləri (${f.cats.length}/4)`}>
          <div className="row-wrap" style={{ gap: 6 }}>
            {[...CATEGORIES, ...ACTIVE_CATS].map((c) => (
              <button type="button" key={c.id} className={`chip chip-sm ${f.cats.includes(c.id) ? 'on' : ''}`} onClick={() => toggle('cats', c.id, 4)}>{c.emoji} {c.name}</button>
            ))}
          </div>
        </Field>

        <div className="af-g3">
          <Field label="Ərazi"><select className="select" value={f.area} onChange={set('area')}>{AREAS.filter((a) => a.lat).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
          <Field label="Qiymət (₼ / saat)"><input className="input" type="number" min={1} max={1000} value={f.price} onChange={set('price')} required /></Field>
          <Field label="Açılır"><select className="select" value={f.open} onChange={set('open')}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{H(h)}</option>)}</select></Field>
          <Field label="Bağlanır"><select className="select" value={f.close} onChange={set('close')}>{Array.from({ length: 30 }, (_, i) => i + 1).filter((h) => h > Number(f.open)).map((h) => <option key={h} value={h}>{H(h)}</option>)}</select></Field>
        </div>
        <Field label="Ünvan"><input className="input" value={f.address} onChange={set('address')} placeholder="Küçə, bina, nişangah" maxLength={140} /></Field>
        {owners && <Field label="Telefon"><input className="input" value={f.phone} onChange={set('phone')} placeholder="+994 12 000 00 00" maxLength={30} /></Field>}
        <Field label="Təsvir" hint={`${f.description.length}/1200`}>
          <textarea className="textarea" value={f.description} onChange={set('description')} maxLength={1200} placeholder="Meydançanın ölçüsü, örtüyü, xüsusiyyətləri..." />
        </Field>
        <Field label="Xidmətlər">
          <div className="row-wrap" style={{ gap: 6 }}>
            {SERVICES.map((s) => <button type="button" key={s} className={`chip chip-sm ${f.services.includes(s) ? 'on' : ''}`} onClick={() => toggle('services', s)}>{f.services.includes(s) && <Check style={{ width: 14 }} />}{s}</button>)}
          </div>
        </Field>

        <Field label={`Şəkillər (${f.images.length}/10)`} hint="İlk şəkil örtük kimi göstərilir — sıranı sürükləyərək dəyiş">
          <Reorder.Group axis="x" values={f.images} onReorder={(images) => setF({ ...f, images })} className="af-imgs">
            {f.images.map((src, i) => (
              <Reorder.Item key={src} value={src} className="af-img">
                <img src={src} alt="" draggable={false} />
                {i === 0 && <span className="af-cover"><Star />Örtük</span>}
                <button type="button" className="af-x" onClick={() => setF({ ...f, images: f.images.filter((x) => x !== src) })} aria-label="Şəkli sil"><X /></button>
              </Reorder.Item>
            ))}
            {f.images.length < 10 && (
              <div className="af-add">
                <button type="button" onClick={() => imgRef.current?.click()} disabled={pct !== null}><Upload />{pct !== null ? `${pct}%` : 'Yüklə'}</button>
                <button type="button" onClick={() => setLib((l) => !l)}><ImageIcon />Kitabxana</button>
              </div>
            )}
          </Reorder.Group>
          <input ref={imgRef} type="file" accept="image/*" multiple hidden onChange={(e) => { doUpload(e.target.files, 'image'); e.target.value = ''; }} />
          {lib && (
            <div className="af-lib" data-lenis-prevent>
              {STOCK_IMG.map((src) => (
                <button type="button" key={src} className={f.images.includes(src) ? 'on' : ''} onClick={() => setF({ ...f, images: f.images.includes(src) ? f.images.filter((x) => x !== src) : [...f.images, src].slice(0, 10) })}>
                  <img src={src} alt="" loading="lazy" />{f.images.includes(src) && <Check />}
                </button>
              ))}
            </div>
          )}
        </Field>

        <Field label="Video tur" hint="MP4 / WEBM, 80 MB-a qədər, və ya hazır videolardan seç">
          <div className="af-vid">
            {f.video ? (
              <div className="af-vprev">
                <video src={f.video} muted loop autoPlay playsInline />
                <button type="button" className="af-x" onClick={() => setF({ ...f, video: '' })} aria-label="Videonu sil"><X /></button>
              </div>
            ) : (
              <button type="button" className="af-vup" onClick={() => vidRef.current?.click()} disabled={pct !== null}><Film />{pct !== null ? `Yüklənir ${pct}%` : 'Video yüklə'}</button>
            )}
            <div className="af-vstock">
              {STOCK_VID.map((v) => (
                <button type="button" key={v} className={`chip chip-sm ${f.video === v ? 'on' : ''}`} onClick={() => setF({ ...f, video: v })}>{v.split('/').pop().replace('.mp4', '').replace('v-', '')}</button>
              ))}
            </div>
          </div>
          <input ref={vidRef} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => { doUpload(e.target.files, 'video'); e.target.value = ''; }} />
        </Field>

        <div className="row" style={{ gap: 10, justifyContent: 'flex-end', paddingTop: 6 }}>
          <button type="button" className="btn btn-dark" onClick={onClose}>İmtina</button>
          <button className="btn btn-primary" disabled={busy === 'save' || pct !== null}>{busy === 'save' ? <span className="spinner" /> : <Check />}{arena ? 'Yadda saxla' : 'Obyekti əlavə et'}</button>
        </div>
      </form>
    </Modal>
  );
}
