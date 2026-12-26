'use client';
import { createContext, useContext, useState } from 'react';

const Ctx = createContext({ open: () => {} });
export const useJoin = () => useContext(Ctx);

// VIEW (client) — qeydiyyat modalı, /api/join ilə danışır
export function JoinProvider({ children }) {
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  const say = (t) => { setToast(t); setTimeout(() => setToast(''), 2600); };

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    setBusy(true);
    try {
      const res = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: f.get('name'), contact: f.get('contact'), sport: f.get('sport') }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOpen(false);
      say(`Xoş gəldin, ${data.user.name}! +${data.user.coins} Coin 🔥`);
    } catch (err) {
      say(err.message || 'Xəta baş verdi');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Ctx.Provider value={{ open: () => setOpen(true) }}>
      {children}
      {isOpen && (
        <div className="modal open" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="mbox">
            <button className="x" onClick={() => setOpen(false)} aria-label="Bağla">×</button>
            <h3>MEYD<span className="neon">10</span>-a qoşul</h3>
            <p>Telefon və ya e-mail ilə qeydiyyatdan keç.</p>
            <form onSubmit={submit}>
              <input name="name" required placeholder="Ad və soyad" />
              <input name="contact" required placeholder="Telefon və ya e-mail" />
              <select name="sport">
                {['Futbol', 'Basketbol', 'Tennis', 'Bilyard', 'Gaming', 'Okey / Nərd / Domino', 'Boks / MMA / Cüdo'].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="btn pri" type="submit" disabled={busy}>{busy ? '...' : 'Qeydiyyatdan keç'}</button>
            </form>
          </div>
        </div>
      )}
      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </Ctx.Provider>
  );
}
