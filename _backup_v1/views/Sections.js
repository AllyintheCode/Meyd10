import JoinButton from './JoinButton';
import AdsBoard from './AdsBoard';

// VIEW (server) — təqdimat komponentləri, yalnız controller-dən gələn data ilə işləyir

const Head = ({ eyebrow, title, accent, text }) => (
  <div className="sh">
    <div>
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title} <span className="neon">{accent}</span></h2>
    </div>
    {text && <p>{text}</p>}
  </div>
);

export function Hero({ ads }) {
  return (
    <div className="hero" id="home">
      <div className="wrap">
        <div>
          <span className="tag">● Rəqabət. Aktivlik. Həyat.</span>
          <h1>Rəqibini tap.<br /><span className="neon">Meydana çıx!</span></h1>
          <p>İdman, oyun və rəqabət həvəskarlarının bir yerdə toplandığı platforma. Rəqib, komanda yoldaşı, arena və turnir — hamısı 3 addımda.</p>
          <div className="cta">
            <a href="#reqibtap" className="btn pri">Rəqib tap →</a>
            <JoinButton className="btn sec">Elan yarat</JoinButton>
          </div>
          <div className="stats">
            <div><b>12K+</b><small>Aktiv oyunçu</small></div>
            <div><b>350+</b><small>Arena</small></div>
            <div><b>80+</b><small>Turnir</small></div>
          </div>
        </div>
        <div className="live">
          <h4><span className="dot" /> Yaxınlıqdakı oyunlar</h4>
          {ads.slice(0, 4).map((a) => (
            <div className="match" key={a.id}>
              <div className="ic">{a.title.split(' ')[0]}</div>
              <div><b>{a.title.split(' ').slice(1).join(' ')}</b><br /><small>{a.time} · {a.place}</small></div>
              <JoinButton className="mini">Qoşul</JoinButton>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Categories({ categories }) {
  return (
    <section>
      <div className="wrap">
        <Head eyebrow="Kateqoriyalar" title="Hansı" accent="meydanda oynayırsan?" text="İdmandan stolüstü oyunlara qədər — hər rəqabət üçün yer var." />
        <div className="cats">
          {categories.map((c) => <div className="cat" key={c.id}><i>{c.icon}</i><span>{c.name}</span></div>)}
        </div>
      </div>
    </section>
  );
}

export function RaqibTap({ ads }) {
  return (
    <section className="alt" id="reqibtap">
      <div className="wrap">
        <Head eyebrow="Platformanın ürəyi" title="Rəqib" accent="Tap" text="Şəhər, tarix, səviyyə və format üzrə filtr et — özünə uyğun rəqibi tap və müraciət göndər." />
        <AdsBoard ads={ads} />
        <div className="types">
          {['Rəqib axtarıram', 'Komanda yoldaşı axtarıram', 'Komanda rəqib axtarır', 'Oyun təşkil edirəm', 'Oyunçu çatışmır', 'Mənə oyun partnyoru lazımdır'].map((t) => <span key={t}>{t}</span>)}
        </div>
      </div>
    </section>
  );
}

export function Steps({ steps }) {
  return (
    <section>
      <div className="wrap">
        <Head eyebrow="Necə işləyir" title="Meydana" accent="7 addımda" text="Qeydiyyatdan oyuna qədər — maksimum 3 kliklə rəqib tap." />
        <div className="steps">
          {steps.map(([t, p]) => <div className="step" key={t}><h3>{t}</h3><p>{p}</p></div>)}
        </div>
      </div>
    </section>
  );
}

export function Arenas({ arenas }) {
  return (
    <section className="alt" id="arenalar">
      <div className="wrap">
        <Head eyebrow="Məkanlar" title="Populyar" accent="arenalar" text="Meydançalar, kortlar, klublar və zallar — foto, qiymət, iş saatı və onlayn rezervasiya ilə." />
        <div className="grid">
          {arenas.map((a) => (
            <article className="card arena" key={a.id}>
              <div className="img">{a.icon}</div>
              <h3>{a.name}</h3>
              <div className="meta">
                <span>📍 <b>{a.place}</b></span><span>🕘 <b>{a.hours}</b></span>
                <span className="price">{a.price}</span><span className="stars">★ {a.rating} ({a.reviews})</span>
              </div>
              <JoinButton>Rezerv et</JoinButton>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Tournaments({ tournaments, leaderboard }) {
  const [main, ...rest] = tournaments;
  return (
    <section id="turnirler">
      <div className="wrap">
        <Head eyebrow="Yarışlar" title="Tur" accent="nirlər" text="Aktiv, qarşıdan gələn və bitmiş turnirlər. Qeydiyyat, püşkatma, cədvəl və nəticələr bir yerdə." />
        <div className="tour">
          <div className="tcard big">
            <span className="badge">● {main.status}</span>
            <h3>{main.name}</h3>
            <p style={{ color: 'var(--mut)' }}>{main.info}</p>
            <div className="bar"><i style={{ width: `${(main.joined / main.max) * 100}%` }} /></div>
            <small style={{ color: 'var(--mut)' }}>{main.joined} / {main.max} qeydiyyatdan keçib</small>
            <div style={{ marginTop: 22 }}><JoinButton>Qeydiyyatdan keç</JoinButton></div>
          </div>
          <div className="tcard">
            <h3 style={{ fontSize: 20 }}>🏆 Reytinq cədvəli</h3>
            <ul className="rank">
              {leaderboard.map((p, i) => <li key={p.name}>{i === 0 ? <b>{i + 1}. {p.name}</b> : <span>{i + 1}. {p.name}</span>}<span>{p.points} xal</span></li>)}
            </ul>
          </div>
          {rest.map((t) => (
            <div className="tcard" key={t.id}>
              <span className="badge">{t.status}</span>
              <h3 style={{ fontSize: 20 }}>{t.name}</h3>
              <p style={{ color: 'var(--mut)' }}>{t.info}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ActiveLife({ items }) {
  return (
    <section className="alt" id="aktiv">
      <div className="wrap">
        <Head eyebrow="Rəqabətdən kənar" title="Aktiv" accent="Həyat" text="Birlikdə hərəkət etmək istəyən insanlar üçün — rəqabət olmadan, enerji ilə." />
        <div className="act">
          {items.map((a) => <div key={a.title}><i>{a.icon}</i><h3>{a.title}</h3><p>{a.text}</p></div>)}
        </div>
      </div>
    </section>
  );
}

export function Coin({ history }) {
  return (
    <section>
      <div className="wrap coin">
        <div>
          <div className="eyebrow">Mükafat sistemi</div>
          <h2 style={{ fontSize: 'clamp(28px,4vw,46px)' }}>MEYD10 <span className="neon">Coin</span></h2>
          <p style={{ color: 'var(--mut)', margin: '16px 0' }}>Platformada aktiv ol, coin qazan. Oyna, turnirə qoşul, dostlarını dəvət et.</p>
          <ul className="ticks">
            <li>Coin balansı və qazanma tarixçəsi</li><li>Gündəlik bonus tapşırıqları</li>
            <li>Aktivlik mükafatları</li><li>Premium və xidmətlərdə istifadə</li>
          </ul>
          <JoinButton>Coin qazanmağa başla</JoinButton>
        </div>
        <div className="coinbox">
          <small style={{ color: 'var(--mut)' }}>Balansın</small>
          <div className="big">1 250 ◎</div>
          <ul>{history.map((h) => <li key={h.label}><span>{h.label}</span><b>{h.value}</b></li>)}</ul>
        </div>
      </div>
    </section>
  );
}

export function Business({ items }) {
  return (
    <section className="alt" id="business">
      <div className="wrap">
        <Head eyebrow="Bizneslər üçün" title="MEYD10" accent="Business" text="İdman obyekti və ya xidmət təminatçısısan? Müştərilərini birbaşa MEYD10 oyunçularından qazan." />
        <div className="biz">
          {items.map((t, i) => <div key={t}><b>0{i + 1}</b><h3>{t}</h3></div>)}
        </div>
        <div style={{ marginTop: 32 }}><JoinButton className="btn sec">Biznes kimi qoşul</JoinButton></div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="final">
      <div className="wrap">
        <h2>Meydana çıxmaq üçün <span className="neon">səbəb</span> axtarırsan?</h2>
        <p>MEYD10 sənə həmin səbəbi verir. Rəqibini tap. Rəqabətə qoşul. Öz meydanını yarat.</p>
        <JoinButton>İndi qoşul →</JoinButton>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer id="elaqe">
      <div className="wrap">
        <div className="fg">
          <div><div className="logo" style={{ marginBottom: 10 }}>MEYD<span>10</span></div><p>Rəqabət. Aktivlik. Həyat.<br />Rəqibini tap. Rəqabətə qoşul. Öz meydanını yarat.</p></div>
          <div><h5>Platforma</h5><a href="#reqibtap">RəqibTap</a><a href="#arenalar">Arenalar</a><a href="#turnirler">Turnirlər</a><a href="#aktiv">Aktiv Həyat</a></div>
          <div><h5>Biznes</h5><a href="#business">MEYD10 Business</a><a href="#elaqe">Reklam</a><a href="#elaqe">Tərəfdaşlıq</a></div>
          <div><h5>Əlaqə</h5><a href="mailto:info@meyd10.az">info@meyd10.az</a><a href="#elaqe">Dəstək</a><a href="#elaqe">Şikayət və təhlükəsizlik</a></div>
        </div>
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 20 }}>© 2026 MEYD10. Bütün hüquqlar qorunur.</div>
      </div>
    </footer>
  );
}
