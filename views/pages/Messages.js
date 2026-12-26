'use client';
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Send, ArrowLeft, MessageCircle, User, CheckCheck, Check } from 'lucide-react';
import { useApp } from '../providers';
import { api } from '../lib/api';
import { Avatar, PremiumBadge } from '../ui';
import { niceDate, timeAgo, ymd } from '@/lib/util';

const EASE = [0.22, 1, 0.36, 1];
const QUICK = ['Salam! Oyuna qoşula bilərəm? ⚽', 'Sabah oynayaq?', 'Hansı meydanda oynayırıq?', 'Mən hazıram 💪'];
const hm = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const isOnline = (iso) => iso && Date.now() - new Date(iso).getTime() < 5 * 60000;

export default function Messages({ to, meId }) {
  const { toast } = useApp();
  const [convs, setConvs] = useState(null);
  const [active, setActive] = useState(to ? Number(to) : null);
  const [thread, setThread] = useState(null);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const [sending, setSending] = useState(false);
  const activeRef = useRef(active);
  const msgsRef = useRef(null);
  const inputRef = useRef(null);
  const lastCount = useRef(0);
  const seen = useRef({});
  activeRef.current = active;

  const loadConvs = useCallback(async () => {
    try { const r = await api('/messages'); setConvs(r.items); } catch { setConvs((c) => c || []); }
  }, []);

  const loadThread = useCallback(async (id, silent = false) => {
    try {
      const r = await api(`/messages/${id}`);
      if (activeRef.current !== id) return;
      const grew = seen.current[id] !== r.items.length;
      seen.current[id] = r.items.length;
      setThread((prev) => {
        const pending = prev?.id === id ? prev.items.filter((m) => m.pending) : [];
        return { id, user: r.user, items: [...r.items, ...pending] };
      });
      if (!silent || grew) window.dispatchEvent(new Event('m10:refresh-notif'));
    } catch (e) {
      if (!silent) { toast(e.message, 'err'); setActive(null); }
    }
  }, [toast]);

  useEffect(() => { loadConvs(); }, [loadConvs]);

  useEffect(() => {
    if (!active) { setThread(null); return; }
    setThread((t) => (t?.id === active ? t : null));
    lastCount.current = 0;
    loadThread(active);
    setTimeout(() => inputRef.current?.focus(), 200);
  }, [active, loadThread]);

  // Hər 4 saniyədən bir yeni mesajları yoxla (səhifə görünəndə).
  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden) return;
      loadConvs();
      if (activeRef.current) loadThread(activeRef.current, true);
    }, 4000);
    return () => clearInterval(t);
  }, [loadConvs, loadThread]);

  // Yeni mesaj gələndə aşağı sürüşdür.
  useLayoutEffect(() => {
    const el = msgsRef.current;
    const n = thread?.items.length || 0;
    if (!el || n === lastCount.current) return;
    const first = lastCount.current === 0;
    lastCount.current = n;
    el.scrollTo({ top: el.scrollHeight, behavior: first ? 'auto' : 'smooth' });
  }, [thread]);

  const select = (id) => {
    setActive(id);
    window.history.replaceState(null, '', id ? `/mesajlar?to=${id}` : '/mesajlar');
  };

  const send = async (body) => {
    const t = (body ?? text).trim();
    if (!t || !active || sending) return;
    const tmp = { id: `tmp-${Date.now()}`, from: meId, to: active, text: t, createdAt: new Date().toISOString(), read: false, pending: true };
    setThread((th) => (th ? { ...th, items: [...th.items, tmp] } : th));
    setText('');
    setSending(true);
    try {
      const r = await api(`/messages/${active}`, { method: 'POST', body: { text: t } });
      setThread((th) => (th ? { ...th, items: th.items.map((m) => (m.id === tmp.id ? r.message : m)) } : th));
      loadConvs();
    } catch (e) {
      toast(e.message, 'err');
      setThread((th) => (th ? { ...th, items: th.items.filter((m) => m.id !== tmp.id) } : th));
      setText(t);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const filtered = (convs || []).filter((c) => !q || c.user.name.toLocaleLowerCase('az').includes(q.toLocaleLowerCase('az')));
  const other = thread?.user || convs?.find((c) => c.userId === active)?.user;
  const online = isOnline(thread?.user?.lastSeen);

  let lastDay = null;

  return (
    <section className="ch-sec">
      <div className="wrap">
        <div className={`ch ${active ? 'has-active' : ''}`}>
          <aside className="ch-side">
            <div className="ch-side-h">
              <h1 className="ch-title">Mesajlar</h1>
              <div className="input-icon"><Search /><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Söhbət axtar..." aria-label="Söhbət axtar" /></div>
            </div>
            <div className="ch-list" data-lenis-prevent>
              {convs === null ? (
                [0, 1, 2, 3, 4].map((i) => <div key={i} className="ch-c"><span className="skel" style={{ width: 48, height: 48, borderRadius: '50%' }} /><span className="grow stack" style={{ gap: 8 }}><span className="skel" style={{ height: 12, width: '60%' }} /><span className="skel" style={{ height: 10, width: '85%' }} /></span></div>)
              ) : filtered.length ? (
                filtered.map((c) => (
                  <button key={c.userId} className={`ch-c ${c.userId === active ? 'on' : ''}`} onClick={() => select(c.userId)}>
                    <Avatar user={c.user} size={48} />
                    <span className="grow ch-c-b">
                      <span className="row between" style={{ gap: 8 }}>
                        <b className="clamp-1">{c.user.name}</b>
                        <span className="tiny dim" style={{ flex: 'none' }} suppressHydrationWarning>{timeAgo(c.last.createdAt)}</span>
                      </span>
                      <span className="row between" style={{ gap: 8 }}>
                        <span className={`small clamp-1 ${c.unread ? '' : 'muted'}`}>{c.last.from === meId ? 'Sən: ' : ''}{c.last.text}</span>
                        {c.unread > 0 && <span className="ch-unread">{c.unread}</span>}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <div className="ch-none">
                  <MessageCircle />
                  <b>{q ? 'Heç nə tapılmadı' : 'Hələ söhbət yoxdur'}</b>
                  <span className="small muted">Elan sahiblərinə və ya oyunçulara profillərindən yaz.</span>
                  <Link href="/reqibtap" className="btn btn-primary btn-sm">Oyunçu tap</Link>
                </div>
              )}
            </div>
          </aside>

          <div className="ch-main">
            {active ? (
              <>
                <header className="ch-head">
                  <button className="icon-btn ch-back" onClick={() => select(null)} aria-label="Geri"><ArrowLeft /></button>
                  {other ? (
                    <Link href={`/profil/${other.id}`} className="row grow" style={{ gap: 12, minWidth: 0 }}>
                      <span className="ch-av"><Avatar user={other} size={44} />{online && <i />}</span>
                      <span style={{ minWidth: 0 }}>
                        <b className="row" style={{ gap: 8 }}><span className="clamp-1">{other.name}</span><PremiumBadge plan={other.premium} /></b>
                        <span className={`tiny ${online ? 'neon' : 'dim'}`} suppressHydrationWarning>{online ? 'Onlayn' : thread?.user?.lastSeen ? `Son aktivlik: ${timeAgo(thread.user.lastSeen)}` : `${other.level || ''}`}</span>
                      </span>
                    </Link>
                  ) : <span className="grow"><span className="skel" style={{ display: 'block', height: 14, width: 160 }} /></span>}
                  {other && <Link href={`/profil/${other.id}`} className="btn btn-ghost btn-sm hide-m"><User />Profil</Link>}
                </header>

                <div className="ch-msgs" ref={msgsRef} data-lenis-prevent>
                  {!thread ? (
                    <div className="ch-loading"><span className="spinner" /></div>
                  ) : thread.items.length === 0 ? (
                    <motion.div className="ch-empty" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                      <Avatar user={other} size={84} ring />
                      <b>{other?.name} ilə söhbətə başla</b>
                      <span className="small muted">Salam ver, oyun vaxtını və yerini razılaşdır.</span>
                      <div className="row-wrap" style={{ gap: 8, justifyContent: 'center', marginTop: 8 }}>
                        {QUICK.map((qq) => <button key={qq} className="chip chip-sm" onClick={() => send(qq)}>{qq}</button>)}
                      </div>
                    </motion.div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {thread.items.map((m, i) => {
                        const day = ymd(new Date(m.createdAt));
                        const showDay = day !== lastDay;
                        lastDay = day;
                        const mine = m.from === meId;
                        const next = thread.items[i + 1];
                        const tail = !next || next.from !== m.from || ymd(new Date(next.createdAt)) !== day;
                        return (
                          <Fragment key={m.id}>
                            {showDay && <div className="ch-day"><span>{niceDate(day)}</span></div>}
                            <motion.div className={`ch-m ${mine ? 'me' : ''} ${tail ? 'tail' : ''}`} layout="position"
                              initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3, ease: EASE }}>
                              <div className="ch-bub">
                                <span className="ch-txt">{m.text}</span>
                                <span className="ch-meta">
                                  {hm(m.createdAt)}
                                  {mine && (m.pending ? <Check className="dim" /> : m.read ? <CheckCheck className="neon" /> : <Check />)}
                                </span>
                              </div>
                            </motion.div>
                          </Fragment>
                        );
                      })}
                    </AnimatePresence>
                  )}
                </div>

                <form className="ch-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                  <textarea ref={inputRef} className="ch-ta" rows={1} value={text} maxLength={1000} placeholder="Mesaj yaz..."
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} aria-label="Mesaj" />
                  <motion.button className="ch-send" disabled={!text.trim() || sending} whileTap={{ scale: 0.9 }} aria-label="Göndər"><Send /></motion.button>
                </form>
              </>
            ) : (
              <div className="ch-welcome">
                <motion.div className="ch-w-ic" animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}><MessageCircle /></motion.div>
                <h2 className="cab-h3" style={{ fontSize: 24 }}>Söhbət seç</h2>
                <p className="muted small" style={{ maxWidth: 360, textAlign: 'center' }}>Rəqiblərinlə, komanda yoldaşlarınla və arena sahibləri ilə birbaşa yazış. Mesajlar avtomatik yenilənir.</p>
                <div className="row" style={{ gap: 10 }}>
                  <Link href="/reqibtap" className="btn btn-primary btn-sm">Oyun tap</Link>
                  <Link href="/reytinq" className="btn btn-dark btn-sm">Oyunçulara bax</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
