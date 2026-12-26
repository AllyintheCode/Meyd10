'use client';
// Xüsusi idarəetməli video pleyer: play/pause, sürükləmə ilə seek, buffer, səs, sürət, tam ekran, klaviatura.
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, RotateCcw, Gauge } from 'lucide-react';

const fmt = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

const VideoPlayer = forwardRef(function VideoPlayer({ src, poster, autoPlay = false, loop = false, onEnded, title, className = '' }, ref) {
  const box = useRef(null);
  const v = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [buf, setBuf] = useState(0);
  const [muted, setMuted] = useState(true);
  const [vol, setVol] = useState(0.8);
  const [rate, setRate] = useState(1);
  const [fs, setFs] = useState(false);
  const [idle, setIdle] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const idleT = useRef(null);
  const dragging = useRef(false);

  useImperativeHandle(ref, () => ({ play: () => v.current?.play(), pause: () => v.current?.pause(), el: v.current }));

  const toggle = useCallback(() => {
    const el = v.current;
    if (!el) return;
    if (el.paused || el.ended) el.play().catch(() => {}); else el.pause();
  }, []);

  const poke = useCallback(() => {
    setIdle(false);
    clearTimeout(idleT.current);
    idleT.current = setTimeout(() => setIdle(true), 2600);
  }, []);

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    setEnded(false); setT(0); setBuf(0);
    if (autoPlay) el.play().catch(() => {});
  }, [src, autoPlay]);

  useEffect(() => {
    const on = () => setFs(document.fullscreenElement === box.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  useEffect(() => () => clearTimeout(idleT.current), []);

  const seekTo = (clientX) => {
    const bar = box.current.querySelector('.vp-track');
    const r = bar.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    if (v.current && dur) { v.current.currentTime = p * dur; setT(p * dur); }
  };
  const onDown = (e) => {
    dragging.current = true;
    seekTo(e.clientX);
    const mv = (ev) => dragging.current && seekTo(ev.clientX);
    const up = () => { dragging.current = false; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  };

  const onKey = (e) => {
    const el = v.current;
    if (!el) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); }
    if (k === 'arrowright') { el.currentTime = Math.min(dur, el.currentTime + 5); }
    if (k === 'arrowleft') { el.currentTime = Math.max(0, el.currentTime - 5); }
    if (k === 'm') setMute(!muted);
    if (k === 'f') toggleFs();
    poke();
  };

  const setMute = (m) => { setMuted(m); if (v.current) v.current.muted = m; };
  const setVolume = (x) => { setVol(x); if (v.current) { v.current.volume = x; if (x > 0 && muted) setMute(false); } };
  const cycleRate = () => {
    const rates = [1, 1.25, 1.5, 2, 0.5];
    const nx = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(nx);
    if (v.current) v.current.playbackRate = nx;
  };
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else box.current?.requestFullscreen?.().catch(() => {});
  };

  const p = dur ? (t / dur) * 100 : 0;
  return (
    <div ref={box} className={`vp ${playing ? 'playing' : 'paused'} ${idle && playing ? 'idle' : ''} ${className}`} tabIndex={0}
      onKeyDown={onKey} onMouseMove={poke} onMouseLeave={() => playing && setIdle(true)} data-cursor={playing ? undefined : 'PLAY'}>
      <video ref={v} src={src} poster={poster} playsInline muted={muted} loop={loop} preload="metadata"
        onClick={toggle} onDoubleClick={toggleFs}
        onPlay={() => { setPlaying(true); setEnded(false); poke(); }} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => !dragging.current && setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => { setDur(e.currentTarget.duration); e.currentTarget.volume = vol; e.currentTarget.playbackRate = rate; }}
        onProgress={(e) => { const b = e.currentTarget.buffered; if (b.length) setBuf((b.end(b.length - 1) / (e.currentTarget.duration || 1)) * 100); }}
        onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)} onCanPlay={() => setWaiting(false)}
        onEnded={() => { setEnded(true); setPlaying(false); onEnded?.(); }} />
      {title && <div className="vp-title">{title}</div>}
      {waiting && playing && <div className="vp-wait"><span className="spinner" /></div>}
      {!playing && (
        <button className="vp-big" onClick={toggle} aria-label={ended ? 'Yenidən oynat' : 'Oynat'}>
          {ended ? <RotateCcw /> : <Play />}
        </button>
      )}
      <div className="vp-ctrl" onClick={(e) => e.stopPropagation()}>
        <div className="vp-track" onPointerDown={onDown}>
          <div className="vp-buf" style={{ width: `${buf}%` }} />
          <div className="vp-fill" style={{ width: `${p}%` }} />
          <div className="vp-knob" style={{ left: `${p}%` }} />
        </div>
        <div className="vp-row">
          <button className="vp-btn" onClick={toggle} aria-label={playing ? 'Dayandır' : 'Oynat'}>{playing ? <Pause /> : <Play />}</button>
          <div className="vp-vol">
            <button className="vp-btn" onClick={() => setMute(!muted)} aria-label="Səs">{muted || vol === 0 ? <VolumeX /> : <Volume2 />}</button>
            <input type="range" min="0" max="1" step="0.05" value={muted ? 0 : vol} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Səs səviyyəsi" />
          </div>
          <span className="vp-time mono">{fmt(t)} / {fmt(dur)}</span>
          <span className="grow" />
          <button className="vp-btn vp-rate" onClick={cycleRate} aria-label="Sürət"><Gauge /><span>{rate}x</span></button>
          <button className="vp-btn" onClick={toggleFs} aria-label="Tam ekran">{fs ? <Minimize /> : <Maximize />}</button>
        </div>
      </div>
    </div>
  );
});

export default VideoPlayer;
