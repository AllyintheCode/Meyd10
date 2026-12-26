'use client';
import { useState } from 'react';
import JoinButton from './JoinButton';

const links = [
  ['#home', 'Ana səhifə'], ['#reqibtap', 'RəqibTap'], ['#arenalar', 'Arenalar'],
  ['#turnirler', 'Turnirlər'], ['#aktiv', 'Aktiv Həyat'], ['#business', 'MEYD10 Business'], ['#elaqe', 'Əlaqə'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header>
      <div className="wrap nav">
        <a href="#home" className="logo">MEYD<span>10</span></a>
        <nav className={open ? 'open' : ''}>
          <ul>
            {links.map(([h, t]) => <li key={h}><a href={h} onClick={() => setOpen(false)}>{t}</a></li>)}
          </ul>
        </nav>
        <JoinButton>Qoşul / Daxil ol</JoinButton>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menyu">☰</button>
      </div>
    </header>
  );
}
