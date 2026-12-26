'use client';
import { useState } from 'react';
import JoinButton from './JoinButton';

const filters = [
  ['all', 'Hamısı'], ['futbol', 'Futbol'], ['basket', 'Basketbol'], ['bilyard', 'Bilyard'],
  ['gaming', 'Gaming'], ['stol', 'Stolüstü'], ['okey', 'Okey'], ['doyus', 'Döyüş idmanı'], ['pc', 'PC'],
];

// VIEW (client) — RəqibTap elan lövhəsi + filtr
export default function AdsBoard({ ads }) {
  const [f, setF] = useState('all');
  const shown = f === 'all' ? ads : ads.filter((a) => a.cat === f);
  return (
    <>
      <div className="filters">
        {filters.map(([id, name]) => (
          <button key={id} className={`chip ${f === id ? 'on' : ''}`} onClick={() => setF(id)}>{name}</button>
        ))}
      </div>
      <div className="grid">
        {shown.map((a) => (
          <article className="card" key={a.id}>
            <div className="u">
              <div className="av">{a.user[0]}</div>
              <div><b>{a.user}</b><small>Reytinq {a.rating} · {a.level}</small></div>
              <span className="badge">{a.type}</span>
            </div>
            <h3>{a.title}</h3>
            <div className="meta">
              <span>📍 <b>{a.place}</b></span><span>🕗 <b>{a.time}</b></span>
              <span>👥 <b>{a.people}</b></span><span>💰 <b>{a.price}</b></span>
            </div>
            <JoinButton>Müraciət et</JoinButton>
          </article>
        ))}
        {shown.length === 0 && <p style={{ color: 'var(--mut)' }}>Bu kateqoriyada hələ elan yoxdur.</p>}
      </div>
    </>
  );
}
