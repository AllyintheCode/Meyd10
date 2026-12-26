'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const Ctx = createContext(null);

export function AppProvider({ user: initial, children }) {
  const [user, setUser] = useState(initial);
  const [toasts, setToasts] = useState([]);
  useEffect(() => { setUser(initial); }, [initial]);

  const toast = useCallback((text, type = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-3), { id, text, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <Ctx.Provider value={{ user, setUser, toast }}>
      {children}
      <div className="toasts" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} className={`toast ${t.type === 'err' ? 'err' : ''}`}
              initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 60 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
              <span className="ti">{t.type === 'err' ? <X /> : <Check />}</span>
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);

/** Asinxron əməliyyat: yüklənmə vəziyyəti, toast, 401 → giriş səhifəsi, uğurda router.refresh(). */
export function useRun() {
  const { toast } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const run = useCallback(async (key, fn, { ok, refresh = true, onOk } = {}) => {
    setBusy(key);
    try {
      const r = await fn();
      if (ok) toast(typeof ok === 'function' ? ok(r) : ok);
      if (onOk) onOk(r);
      if (refresh) router.refresh();
      return r;
    } catch (e) {
      if (e.status === 401) {
        toast('Davam etmək üçün daxil ol', 'err');
        router.push('/giris?next=' + encodeURIComponent(window.location.pathname + window.location.search));
      } else toast(e.message, 'err');
      return null;
    } finally {
      setBusy(null);
    }
  }, [router, toast]);
  return [run, busy];
}

/** Daxil olmayıbsa giriş səhifəsinə yönləndirir, əks halda true qaytarır. */
export function useRequireAuth() {
  const { user } = useApp();
  const router = useRouter();
  return useCallback(() => {
    if (user) return true;
    router.push('/giris?next=' + encodeURIComponent(window.location.pathname + window.location.search));
    return false;
  }, [user, router]);
}
