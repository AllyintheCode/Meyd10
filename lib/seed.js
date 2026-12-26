// İlkin məlumatlar. İlk işə salınmada bazaya yazılır (lokal: data/db.json, Vercel: Postgres).
// DEMO_MODE=0 olduqda yalnız admin hesabı yaradılır — real istifadə üçün təmiz başlanğıc.
import crypto from 'node:crypto';
import { AREAS, areaById } from './constants';
import { ymd, addDays } from './util';
import { DEMO_ENV } from './env';

export const SCHEMA_VERSION = 4;

function hash(p) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(p, salt, 32).toString('hex')}`;
}

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const av = (n) => `/media/img/av-${n}.webp`;
const im = (k) => `/media/img/${k}.webp`;

const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || 'admin@meyd10.az').trim().toLowerCase();
// Vercel-də admin şifrəsi mütləq ADMIN_PASSWORD mühit dəyişənindən gəlir; lokal inkişafda standart: admin123.
function adminPassword() {
  const p = String(process.env.ADMIN_PASSWORD || '');
  if (process.env.VERCEL && p.length < 8) {
    throw new Error('ADMIN_PASSWORD mühit dəyişəni təyin edilməyib (ən azı 8 simvol): Vercel → Project → Settings → Environment Variables');
  }
  return p || 'admin123';
}

export function buildSeed({ demo = DEMO_ENV } = {}) {
  const R = rng(1010);
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const now = new Date();
  const D = (n) => ymd(addDays(now, n));
  const ago = (days, hours = 0) => new Date(now.getTime() - days * 86400000 - hours * 3600000).toISOString();
  const geo = (areaId) => {
    const a = areaById(areaId);
    if (!a.lat) return { lat: null, lng: null };
    return { lat: +(a.lat + (R() - 0.5) * 0.018).toFixed(5), lng: +(a.lng + (R() - 0.5) * 0.022).toFixed(5) };
  };

  // ───────────── İstifadəçilər ─────────────
  const base = (o) => ({
    phone: '', city: 'Bakı', area: 'nesimi', bio: '', sports: [], level: 'Orta', coins: 100, premium: null,
    stats: { played: 0, wins: 0, losses: 0, rating: 1000 }, claimed: {}, coach: null, banned: false,
    role: 'user', avatar: null, createdAt: ago(40), lastSeen: ago(0, 2), ...o,
  });
  const admin = base({ id: 1, name: 'MEYD10 Admin', email: ADMIN_EMAIL, password: hash(adminPassword()), role: 'admin', area: 'sebail', bio: 'Platforma administratoru.', createdAt: ago(120), coins: 0 });

  if (!demo) {
    // Real istifadə: yalnız admin hesabı. Uydurma rəylər bölməsi standart olaraq bağlıdır.
    const iso = now.toISOString();
    return {
      version: SCHEMA_VERSION, seededAt: iso, demo: false,
      users: [{ ...admin, createdAt: iso, lastSeen: iso, refCode: 'M10-0001' }],
      sessions: [], listings: [], applications: [], arenas: [], reviews: [], bookings: [], tournaments: [],
      messages: [], notifications: [], coinTx: [], reports: [], contacts: [], seq: {},
      settings: { home: { sections: { testimonials: false }, categories: [] } },
    };
  }

  const users = [
    admin,
    base({ id: 2, name: 'Rauf Məmmədov', email: 'demo@meyd10.az', password: hash('demo123'), phone: '+994 50 555 10 10', avatar: av(1), area: 'nerimanov', bio: 'Həftədə 3 dəfə mini-futbol, axşamlar EA FC. Yeni rəqiblərə həmişə açığam.', sports: ['futbol', 'playstation', 'bilyard'], level: 'Orta', coins: 1850, stats: { played: 34, wins: 21, losses: 13, rating: 2205 }, claimed: { profile: ago(30) }, createdAt: ago(62) }),
    base({ id: 3, name: 'Orxan Hüseynov', email: 'biznes@meyd10.az', password: hash('biznes123'), role: 'business', avatar: av(8), area: 'nerimanov', bio: 'Baku Arena Group — 4 idman məkanının sahibi.', sports: ['futbol'], coins: 900, createdAt: ago(90) }),
    base({ id: 4, name: 'Nicat Həsənov', email: 'nicat@meyd10.az', avatar: av(2), area: 'yasamal', bio: 'Rus bilyardı üzrə həvəskar çempion.', sports: ['bilyard', 'nerd'], level: 'Təcrübəli', stats: { played: 51, wins: 36, losses: 15, rating: 2090 }, coins: 640, premium: { plan: 'pro', until: addDays(now, 18).toISOString() } }),
    base({ id: 5, name: 'Elvin Kərimov', email: 'elvin@meyd10.az', avatar: av(3), area: 'nizami', bio: 'EA FC Pro Clubs, Division 1. Online 1v1 üçün yaz.', sports: ['playstation', 'pc'], level: 'Pro', stats: { played: 88, wins: 67, losses: 21, rating: 2480 }, coins: 2300, premium: { plan: 'elite', until: addDays(now, 40).toISOString() } }),
    base({ id: 6, name: 'Tural Əliyev', email: 'tural@meyd10.az', avatar: av(4), area: 'xetai', bio: 'Streetball komandası "Xətai Wolves" kapitanı.', sports: ['basketbol', 'futbol'], stats: { played: 29, wins: 16, losses: 13, rating: 1985 } }),
    base({ id: 7, name: 'Kamran Bağırov', email: 'kamran@meyd10.az', avatar: av(5), area: 'binegedi', bio: 'Boks — 8 il təcrübə. Sparrinq üçün hazıram.', sports: ['doyus'], level: 'Təcrübəli', stats: { played: 40, wins: 31, losses: 9, rating: 2310 } }),
    base({ id: 8, name: 'Samir Vəliyev', email: 'samir@meyd10.az', avatar: av(6), area: 'nizami', bio: 'CS2 və Valorant. Komanda oyunçusu.', sports: ['pc', 'playstation'], stats: { played: 22, wins: 11, losses: 11, rating: 1720 } }),
    base({ id: 9, name: 'Fərid Quliyev', email: 'ferid@meyd10.az', avatar: av(7), area: 'sebail', bio: 'Okey və nərd axşamlarının təşkilatçısı.', sports: ['okey', 'nerd', 'domino'], stats: { played: 45, wins: 24, losses: 21, rating: 1810 } }),
    base({ id: 10, name: 'Murad İsmayılov', email: 'murad@meyd10.az', avatar: av(9), area: 'sebail', bio: 'Tennis və mini-futbol.', sports: ['tennis', 'futbol'], stats: { played: 19, wins: 10, losses: 9, rating: 1690 } }),
    base({ id: 11, name: 'Ramil Cəfərov', email: 'ramil@meyd10.az', avatar: av(10), area: 'nesimi', bio: 'Sertifikatlı fitnes məşqçisi. Güc və funksional məşqlər.', sports: ['gym', 'mesqci'], level: 'Pro', coach: { specialty: 'Fitnes və güc məşqi', price: 25, cat: 'gym' }, stats: { played: 12, wins: 7, losses: 5, rating: 1540 } }),
    base({ id: 12, name: 'Emin Rzayev', email: 'emin@meyd10.az', avatar: av(11), area: 'sebail', bio: 'Nərd həvəskarı, həftəsonları dağ yürüşləri.', sports: ['nerd', 'yurus'], stats: { played: 33, wins: 18, losses: 15, rating: 1760 } }),
    base({ id: 13, name: 'Vüsal Abbasov', email: 'vusal@meyd10.az', avatar: av(12), area: 'binegedi', bio: 'MMA məşqçisi. Açıq məşqlər hər çərşənbə.', sports: ['doyus', 'mesqci'], level: 'Pro', coach: { specialty: 'MMA və boks', price: 30, cat: 'doyus' }, stats: { played: 61, wins: 49, losses: 12, rating: 2250 } }),
    base({ id: 14, name: 'Leyla Səfərova', email: 'leyla@meyd10.az', avatar: av(13), area: 'nesimi', bio: 'Stolüstü tennisə yeni başlamışam :)', sports: ['stolustu', 'pilates'], level: 'Yeni başlayan', stats: { played: 8, wins: 3, losses: 5, rating: 1210 } }),
    base({ id: 15, name: 'Aysel Məmmədli', email: 'aysel@meyd10.az', avatar: av(14), area: 'yasamal', bio: 'Reformer pilates instruktoru.', sports: ['pilates', 'mesqci'], level: 'Pro', coach: { specialty: 'Reformer pilates', price: 20, cat: 'pilates' }, stats: { played: 5, wins: 2, losses: 3, rating: 1150 } }),
    base({ id: 16, name: 'Nigar Əhmədova', email: 'nigar@meyd10.az', avatar: av(15), area: 'xezer', bio: 'Voleybol komandası "Xəzər Waves".', sports: ['diger', 'qacis'], stats: { played: 27, wins: 15, losses: 12, rating: 1640 } }),
    base({ id: 17, name: 'Günay Rəhimova', email: 'gunay@meyd10.az', avatar: av(16), area: 'nizami', bio: 'Domino və okey — ailə ənənəsi.', sports: ['domino', 'okey'], stats: { played: 18, wins: 9, losses: 9, rating: 1480 } }),
    base({ id: 18, name: 'Səbinə Novruzova', email: 'sebine@meyd10.az', avatar: av(17), area: 'sebail', bio: 'Qaçış klubunun koordinatoru. Hər səhər bulvarda.', sports: ['qacis', 'velosiped'], level: 'Təcrübəli', coach: { specialty: 'Qaçış texnikası', price: 15, cat: 'qacis' }, stats: { played: 14, wins: 9, losses: 5, rating: 1580 } }),
    base({ id: 19, name: 'Aynur Qasımova', email: 'aynur@meyd10.az', avatar: av(18), area: 'sebail', bio: 'Velosiped turları və şəhər marşrutları.', sports: ['velosiped', 'yurus'], stats: { played: 10, wins: 6, losses: 4, rating: 1390 } }),
  ];

  const FIRST = ['Anar', 'Rəşad', 'Elnur', 'Ceyhun', 'Kənan', 'Toğrul', 'Ülvi', 'Rövşən', 'Fuad', 'Şahin', 'Nurlan', 'Cavid', 'Orxan', 'İlkin', 'Əli', 'Hüseyn', 'Aytən', 'Lalə', 'Sevinc', 'Türkan', 'Nərmin', 'Fidan', 'Könül', 'Ülviyyə'];
  const LAST = ['Məmmədov', 'Əliyev', 'Həsənov', 'Hüseynov', 'Quliyev', 'İsmayılov', 'Əhmədov', 'Abbasov', 'Babayev', 'Kazımov', 'Sadıqov', 'Mustafayev'];
  const SPORTS = ['futbol', 'basketbol', 'tennis', 'bilyard', 'playstation', 'pc', 'nerd', 'okey', 'doyus', 'gym', 'qacis'];
  const areaIds = AREAS.filter((a) => a.id !== 'online').map((a) => a.id);
  for (let i = 0; i < 36; i++) {
    const fn = pick(FIRST);
    const female = FIRST.indexOf(fn) >= 16;
    let ln = pick(LAST);
    if (female) ln = ln.replace(/ov$/, 'ova').replace(/ev$/, 'eva');
    const w = Math.floor(R() * 30), l = Math.floor(R() * 25);
    users.push(base({
      id: 20 + i, name: `${fn} ${ln}`, email: `user${20 + i}@meyd10.az`, area: pick(areaIds),
      sports: [pick(SPORTS), pick(SPORTS)].filter((v, j, a) => a.indexOf(v) === j), level: pick(['Yeni başlayan', 'Həvəskar', 'Orta', 'Təcrübəli']),
      stats: { played: w + l, wins: w, losses: l, rating: 1000 + Math.floor(R() * 900) }, coins: Math.floor(R() * 600),
      createdAt: ago(Math.floor(R() * 60), Math.floor(R() * 20)), lastSeen: ago(Math.floor(R() * 5)),
    }));
  }
  // Fon demo istifadəçilərinə giriş bağlıdır (şifrə yoxdur) — yalnız demo@ və biznes@ hesabları ilə daxil olmaq olar.
  users.forEach((u) => { u.password = u.password || null; u.refCode = `M10-${String(u.id).padStart(4, '0')}`; });

  // ───────────── Elanlar ─────────────
  const L = (o) => ({
    participants: [], status: 'open', featured: false, level: 'Orta', ageGroup: 'Fərqi yoxdur', format: '1v1',
    price: 0, description: '', address: '', arenaId: null, result: null, createdAt: ago(1 + Math.floor(R() * 4), Math.floor(R() * 20)),
    ...o, ...geo(o.area),
  });
  const listings = [
    L({ id: 1, userId: 2, cat: 'futbol', type: 'catismir', title: 'Mini-futbol 5x5 — 2 oyunçu lazımdır', area: 'nerimanov', address: 'Baku Arena Futbol, Təbriz küç. 44', arenaId: 1, date: D(0), time: '20:00', slots: 10, filled: 8, participants: [10], format: '5x5', price: 5, ageGroup: '18–25', featured: true, description: 'Hər həftə oynayan dostlar komandasıyıq. Bu gün 2 nəfər gələ bilmir — orta səviyyəli, komanda oyununu sevən oyunçular axtarırıq. Meydança pulu adambaşı 5 ₼.' }),
    L({ id: 2, userId: 4, cat: 'bilyard', type: 'reqib', title: 'Rus bilyardı — 1v1 matç, 3 partiya', area: 'yasamal', address: 'Break Billiard Lounge', arenaId: 3, date: D(1), time: '18:30', slots: 2, filled: 1, level: 'Təcrübəli', description: 'Ciddi rəqib axtarıram. 3 partiyadan ibarət matç, uduzan masanın pulunu ödəyir.' }),
    L({ id: 3, userId: 5, cat: 'playstation', type: 'reqib', title: 'EA FC 25 — 1v1, kim güclüdür?', area: 'online', address: 'PS5 · Online', date: D(0), time: '22:00', slots: 2, filled: 1, level: 'Pro', featured: true, description: 'Division 1 oyunçusuyam. Online 1v1, 2 oyun (ev/səfər). Nəticə MEYD10-da qeyd olunacaq.' }),
    L({ id: 4, userId: 6, cat: 'basketbol', type: 'komanda', title: 'Basketbol 3x3 — komandamıza rəqib axtarırıq', area: 'xetai', address: 'Hoop Zone Basketbol', arenaId: 5, date: D(2), time: '19:00', slots: 6, filled: 3, format: '3x3', description: 'Xətai Wolves — 3 nəfərlik komandayıq. Bizə qarşı oynayacaq 3x3 komanda axtarırıq.' }),
    L({ id: 5, userId: 14, cat: 'stolustu', type: 'partnyor', title: 'Stolüstü tennis — dostluq oyunu', area: 'nesimi', address: 'Spin Point Ping-Pong', arenaId: 8, date: D(3), time: '16:00', slots: 2, filled: 1, level: 'Yeni başlayan', format: 'Dostluq oyunu', description: 'Yeni başlamışam, səbirli partnyor axtarıram. Birlikdə məşq edək!' }),
    L({ id: 6, userId: 9, cat: 'okey', type: 'teskil', title: 'Okey axşamı — 4 nəfər yığırıq', area: 'sebail', address: 'Şeşbeş Lounge, İçərişəhər', arenaId: 9, date: D(4), time: '20:30', slots: 4, filled: 2, participants: [2], format: 'Komanda', description: 'Çay, okey və yaxşı söhbət. 101 okey oynayırıq.' }),
    L({ id: 7, userId: 7, cat: 'doyus', type: 'partnyor', title: 'Boks sparrinq partnyoru axtarıram', area: 'binegedi', address: 'Fight Club Gym', arenaId: 6, date: D(1), time: '19:00', slots: 2, filled: 1, level: 'Təcrübəli', format: 'Məşq', ageGroup: '18–25', description: '70-75 kq çəki dərəcəsi. Yüngül texniki sparrinq, qoruyucu vasitələrlə.' }),
    L({ id: 8, userId: 8, cat: 'pc', type: 'yoldas', title: 'CS2 — 5v5 komandaya 1 oyunçu', area: 'online', address: 'PC · Online (FACEIT)', date: D(0), time: '23:00', slots: 5, filled: 4, format: '5x5', description: 'FACEIT level 7+. Rifler axtarırıq, Discord mütləqdir.' }),
    L({ id: 9, userId: 10, cat: 'tennis', type: 'reqib', title: 'Tennis — tək oyun, səviyyə orta', area: 'sebail', address: 'Ace Tennis Club', arenaId: 2, date: D(2), time: '08:00', slots: 2, filled: 1, price: 12, description: 'Səhər tennisi. Kort pulunu yarı bölürük.' }),
    L({ id: 10, userId: 12, cat: 'nerd', type: 'reqib', title: 'Nərd — 5 oyunluq matç', area: 'sebail', address: 'Şeşbeş Lounge', arenaId: 9, date: D(1), time: '21:00', slots: 2, filled: 1, description: 'Uzun nərd, 5 oyun. Gəl görək zərlər kimin tərəfindədir.' }),
    L({ id: 11, userId: 16, cat: 'diger', type: 'catismir', title: 'Voleybol — komandaya 2 oyunçu', area: 'xezer', address: 'Xəzər çimərlik meydançası', date: D(5), time: '18:00', slots: 12, filled: 10, format: 'Komanda', description: 'Çimərlik voleybolu, qarışıq komanda. Hər səviyyə xoşdur.' }),
    L({ id: 12, userId: 13, cat: 'doyus', type: 'teskil', title: 'MMA açıq məşq — hər səviyyə', area: 'binegedi', address: 'Fight Club Gym', arenaId: 6, date: D(3), time: '20:00', slots: 12, filled: 6, price: 10, format: 'Məşq', featured: true, description: '90 dəqiqəlik qrup məşqi: texnika, güləş və şərti sparrinq.' }),
    L({ id: 13, userId: 2, cat: 'playstation', type: 'reqib', title: 'EA FC — Ultimate Team 1v1', area: 'online', address: 'PS5 · Online', date: D(1), time: '21:30', slots: 2, filled: 1, description: 'Ultimate Team komandamla rəqib axtarıram. 2 oyun, ümumi hesab.' }),
    L({ id: 14, userId: 17, cat: 'domino', type: 'teskil', title: 'Domino gecəsi — kafedə', area: 'nizami', address: 'Gənclik Kafe', date: D(2), time: '19:30', slots: 4, filled: 2, format: '2v2', description: 'Cüt-cüt domino. Çay bizdən!' }),
    L({ id: 15, userId: 18, cat: 'qacis', type: 'teskil', title: 'Bulvarda səhər qaçışı — 5 km', area: 'sebail', address: 'Dənizkənarı bulvar, Kukla teatrı önü', date: D(1), time: '07:00', slots: 15, filled: 7, format: 'Məşq', description: 'Sakit tempdə 5 km. Qaçışdan sonra birgə qəhvə.' }),
    L({ id: 16, userId: 11, cat: 'gym', type: 'partnyor', title: 'Gym partnyoru — güc məşqi proqramı', area: 'nesimi', address: 'Iron Temple Fitness', arenaId: 7, date: D(0), time: '19:00', slots: 2, filled: 1, format: 'Məşq', description: '12 həftəlik güc proqramı. Bir-birimizi spot edək.' }),
    L({ id: 17, userId: 15, cat: 'pilates', type: 'teskil', title: 'Reformer pilates — qrup seansı', area: 'yasamal', address: 'Core Studio', date: D(2), time: '10:00', slots: 6, filled: 4, price: 15, format: 'Məşq', description: '55 dəqiqəlik reformer seansı. Bütün səviyyələr.' }),
    L({ id: 18, userId: 19, cat: 'velosiped', type: 'teskil', title: 'Şəhər velo-turu — Bulvar → Ağ Şəhər', area: 'sebail', address: 'Dövlət Bayrağı Meydanı', date: D(3), time: '17:00', slots: 20, filled: 9, format: 'Dostluq oyunu', description: '18 km, sakit temp. Velosiped icarəsi mümkündür.' }),
    L({ id: 19, userId: 12, cat: 'yurus', type: 'teskil', title: 'Həftəsonu yürüşü — Qəbələ, Tufandağ', area: 'xezer', address: 'Görüş: Koroğlu m/st', date: D(5), time: '06:30', slots: 12, filled: 5, price: 25, format: 'Dostluq oyunu', description: 'Nəqliyyat daxil. Orta çətinlik, 12 km.' }),
    L({ id: 20, userId: 2, cat: 'bilyard', type: 'reqib', title: 'Bilyard 1v1 — revanş', area: 'yasamal', address: 'Break Billiard Lounge', arenaId: 3, date: D(-3), time: '19:00', slots: 2, filled: 1, participants: [4], status: 'finished', result: { winners: [4], losers: [2], at: ago(3) }, createdAt: ago(6) }),
    L({ id: 21, userId: 2, cat: 'futbol', type: 'catismir', title: 'Mini-futbol — həftəlik oyun', area: 'nerimanov', address: 'Baku Arena Futbol', arenaId: 1, date: D(-6), time: '20:00', slots: 10, filled: 9, participants: [10], format: '5x5', status: 'finished', result: { winners: [2, 10], losers: [], at: ago(6) }, createdAt: ago(9) }),
  ];

  const applications = [
    { id: 1, listingId: 1, userId: 6, message: 'Salam! Mərkəz müdafiəçi kimi oynaya bilərəm.', status: 'pending', createdAt: ago(0, 5) },
    { id: 2, listingId: 1, userId: 10, message: 'Gəlirəm, hər zaman hazıram.', status: 'accepted', createdAt: ago(1) },
    { id: 3, listingId: 13, userId: 10, message: 'Ultimate Team-im 88 rated, oynayaq?', status: 'pending', createdAt: ago(0, 3) },
    { id: 4, listingId: 13, userId: 8, message: 'Mən də varam 🎮', status: 'pending', createdAt: ago(0, 1) },
    { id: 5, listingId: 3, userId: 2, message: 'Hazıram, saat 22:00 uyğundur.', status: 'pending', createdAt: ago(0, 6) },
    { id: 6, listingId: 6, userId: 2, message: 'Okey axşamına gəlmək istəyirəm.', status: 'accepted', createdAt: ago(2) },
    { id: 7, listingId: 9, userId: 14, message: 'Orta səviyyəyə yaxınam, gələ bilərəm?', status: 'pending', createdAt: ago(0, 8) },
    { id: 8, listingId: 20, userId: 4, message: 'Revanş qəbul!', status: 'accepted', createdAt: ago(5) },
    { id: 9, listingId: 21, userId: 10, message: 'Varam', status: 'accepted', createdAt: ago(8) },
  ];

  // ───────────── Arenalar ─────────────
  const A = (o) => ({ approved: true, featured: false, video: null, phone: '+994 12 400 00 00', createdAt: ago(80), ...o, ...geo(o.area) });
  const arenas = [
    A({ id: 1, ownerId: 3, name: 'Baku Arena Futbol', cats: ['futbol'], area: 'nerimanov', address: 'Təbriz küç. 44', price: 40, open: 8, close: 26, images: [im('ar-futbol-1'), im('ar-futbol-2'), im('ar-futbol-3')], video: '/media/v/v-futbol.mp4', services: ['Duş', 'Parkinq', 'Soyunma otağı', 'İşıqlandırma', 'İnventar icarəsi'], featured: true, phone: '+994 50 400 44 44', description: 'FIFA standartlarına uyğun süni örtüklü 2 mini-futbol meydançası. Gecə işıqlandırması, soyunma otaqları və forma icarəsi.' }),
    A({ id: 2, ownerId: 1, name: 'Ace Tennis Club', cats: ['tennis'], area: 'sebail', address: 'Neftçilər pr. 112', price: 25, open: 7, close: 23, images: [im('ar-tennis-1'), im('ar-tennis-2'), im('ar-tennis-3')], video: '/media/v/v-tennis.mp4', services: ['Duş', 'Parkinq', 'Kafe', 'Məşqçi xidməti', 'İnventar icarəsi'], phone: '+994 55 222 25 25', description: 'Dənizkənarında 4 hard-kort. Raket icarəsi və fərdi məşqçi xidməti.' }),
    A({ id: 3, ownerId: 3, name: 'Break Billiard Lounge', cats: ['bilyard'], area: 'yasamal', address: 'Şərifzadə küç. 15', price: 12, open: 12, close: 28, images: [im('ar-bilyard-1'), im('ar-bilyard-2'), im('ar-bilyard-3')], video: '/media/v/v-bilyard.mp4', services: ['Kafe', 'Wi-Fi', 'Kondisioner'], phone: '+994 70 312 12 12', description: '12 rus və 6 pul masası. Turnir masaları, lounge zona və gecə saat 04:00-a qədər.' }),
    A({ id: 4, ownerId: 3, name: 'Pixel PS & PC Club', cats: ['playstation', 'pc'], area: 'nizami', address: 'Qara Qarayev pr. 72', price: 5, open: 0, close: 24, images: [im('ar-gaming-1'), im('ar-gaming-2'), im('ar-gaming-3')], video: '/media/v/v-gaming.mp4', services: ['Wi-Fi', 'Kafe', 'Kondisioner'], featured: true, phone: '+994 51 505 05 05', description: '30 güclü PC (RTX 4070, 240Hz) və 10 PS5 VIP otağı. 24/7 açıqdır.' }),
    A({ id: 5, ownerId: 1, name: 'Hoop Zone Basketbol', cats: ['basketbol'], area: 'xetai', address: 'Xətai pr. 30', price: 30, open: 9, close: 23, images: [im('ar-basket-1'), im('ar-basket-2'), im('ar-basket-3')], video: '/media/v/v-basket.mp4', services: ['Duş', 'Soyunma otağı', 'Tribuna', 'İşıqlandırma'], phone: '+994 55 300 30 30', description: 'Qapalı parket zal və açıq 3x3 meydança. Turnir və liqa oyunları üçün ideal.' }),
    A({ id: 6, ownerId: 1, name: 'Fight Club Gym', cats: ['doyus'], area: 'binegedi', address: 'Binəqədi şossesi 14', price: 15, open: 7, close: 22, images: [im('ar-fight-1'), im('ar-fight-2'), im('ar-fight-3')], video: '/media/v/v-boks.mp4', services: ['Duş', 'Soyunma otağı', 'Məşqçi xidməti', 'İnventar icarəsi'], phone: '+994 50 615 15 15', description: 'Boks rinqi, MMA kafesi və tatami. Peşəkar məşqçilər və sparrinq seansları.' }),
    A({ id: 7, ownerId: 3, name: 'Iron Temple Fitness', cats: ['gym'], area: 'nesimi', address: 'Rəşid Behbudov küç. 8', price: 10, open: 6, close: 24, images: [im('ar-gym-1'), im('ar-gym-2'), im('ar-gym-3')], video: '/media/v/v-gym.mp4', services: ['Duş', 'Soyunma otağı', 'Kondisioner', 'Məşqçi xidməti', 'Wi-Fi'], phone: '+994 77 710 10 10', description: '1200 m² fitnes zalı. Sərbəst çəkilər, kardio zonası və funksional məşq sahəsi.' }),
    A({ id: 8, ownerId: 1, name: 'Spin Point Ping-Pong', cats: ['stolustu'], area: 'nesimi', address: 'Nizami küç. 90', price: 8, open: 10, close: 23, images: [im('ar-pingpong-1'), im('ar-pingpong-2'), im('ar-pingpong-3')], services: ['Kondisioner', 'Wi-Fi', 'İnventar icarəsi'], phone: '+994 12 488 08 08', description: '8 peşəkar Butterfly masası. Raket və top icarəsi pulsuzdur.' }),
    A({ id: 9, ownerId: 1, name: 'Şeşbeş Lounge', cats: ['nerd', 'okey', 'domino'], area: 'sebail', address: 'İçərişəhər, Kiçik Qala 9', price: 6, open: 11, close: 25, images: [im('ar-nerd-1'), im('ar-nerd-2'), im('ar-nerd-3')], services: ['Kafe', 'Wi-Fi'], phone: '+994 50 909 09 09', description: 'İçərişəhərin qəlbində nərd, okey və domino üçün atmosferli məkan. Çay və şirniyyat.' }),
  ];

  const REV = [
    [5, 'Meydança əla vəziyyətdədir, işıqlandırma super!'], [4, 'Yaxşı məkan, sadəcə parkinq bir az darıxdırıcıdır.'],
    [5, 'Personal çox mehribandır, hər şey vaxtında.'], [5, 'Bakıda ən yaxşısı. Mütləq tövsiyə edirəm.'],
    [4, 'Qiymət/keyfiyyət balansı yaxşıdır.'], [5, 'Atmosfer möhtəşəmdir, yenə gələcəyik.'], [3, 'Pis deyil, amma axşamlar çox sıx olur.'],
  ];
  const reviews = [];
  let rid = 1;
  arenas.forEach((a) => {
    const n = 3 + Math.floor(R() * 3);
    const used = new Set();
    for (let i = 0; i < n; i++) {
      let uid = 2 + Math.floor(R() * 40);
      if (used.has(uid)) continue;
      used.add(uid);
      const [rating, text] = pick(REV);
      reviews.push({ id: rid++, arenaId: a.id, userId: uid, rating, text, createdAt: ago(Math.floor(R() * 40) + 1) });
    }
  });

  // ───────────── Rezervasiyalar ─────────────
  const bookings = [];
  let bid = 1;
  const taken = new Set();
  const addBooking = (o) => {
    const key = `${o.arenaId}|${o.date}|${o.hour}`;
    for (let h = 0; h < o.hours; h++) if (taken.has(`${o.arenaId}|${o.date}|${o.hour + h}`)) return;
    for (let h = 0; h < o.hours; h++) taken.add(`${o.arenaId}|${o.date}|${o.hour + h}`);
    const a = arenas.find((x) => x.id === o.arenaId);
    bookings.push({ id: bid++, total: a.price * o.hours, note: '', createdAt: ago(Math.max(0, -o.offset + 2)), ...o, key: undefined, offset: undefined });
    return key;
  };
  addBooking({ arenaId: 1, userId: 2, date: D(2), hour: 20, hours: 2, status: 'confirmed', offset: 2 });
  addBooking({ arenaId: 4, userId: 2, date: D(1), hour: 21, hours: 2, status: 'pending', offset: 1 });
  addBooking({ arenaId: 3, userId: 2, date: D(-3), hour: 19, hours: 2, status: 'confirmed', offset: -3 });
  for (let i = 0; i < 140; i++) {
    const a = pick(arenas);
    const offset = Math.floor(R() * 24) - 16; // -16..+7 gün
    const span = Math.min(a.close, 24) - a.open;
    const hour = a.open + Math.floor(R() * Math.max(1, span - 1));
    const hours = R() > 0.7 ? 2 : 1;
    const status = offset < 0 ? (R() > 0.1 ? 'confirmed' : 'cancelled') : (R() > 0.45 ? 'confirmed' : 'pending');
    addBooking({ arenaId: a.id, userId: 4 + Math.floor(R() * 50), date: D(offset), hour, hours, status, offset });
  }

  // ───────────── Turnirlər ─────────────
  const P = (ids) => ids.map((uid, i) => ({ id: i + 1, name: users.find((u) => u.id === uid).name, userId: uid }));
  const T = (names) => names.map(([name, uid], i) => ({ id: i + 1, name, userId: uid }));
  const futbolTeams = T([['Nərimanov United', 2], ['Yasamal Tigers', 6], ['Xətai Wolves', 4], ['Səbail FC', 10], ['Binəqədi Stars', 12], ['Nizami Boys', 8], ['Qara Şəhər', 9], ['Sahil FC', 13]]);
  const bilyardP = P([4, 2, 9, 12, 20, 21, 22, 23]);
  const nerdP = P([12, 9, 4, 17, 24, 25, 26, 27]);
  const tournaments = [
    {
      id: 1, name: 'MEYD10 Mini-Futbol Cup', cat: 'futbol', mode: 'team', size: 8, status: 'active', startDate: D(-2), endDate: D(5),
      prize: '2 000 ₼ + kubok', entryFee: 50, image: im('t-futbol'), area: 'nerimanov', venue: 'Baku Arena Futbol', organizerId: 1,
      description: 'Bakının ən güclü 8 həvəskar komandası olimpiya sistemi ilə mübarizə aparır. Hər oyun 2x20 dəqiqə.',
      rules: ['Komanda 5+2 oyunçudan ibarətdir', 'Oyun müddəti 2x20 dəqiqə', 'Bərabərlikdə penaltilər seriyası', 'Sarı vərəqə — 2 dəqiqəlik kənarlaşdırma'],
      participants: futbolTeams,
      rounds: [
        [{ a: 1, b: 8, winner: 1, score: '4:2' }, { a: 4, b: 5, winner: 4, score: '3:3 (5:4 pen)' }, { a: 3, b: 6, winner: 3, score: '2:1' }, { a: 2, b: 7, winner: 7, score: '1:2' }],
        [{ a: 1, b: 4, winner: 1, score: '3:1' }, { a: 3, b: 7, winner: null, score: '' }],
        [{ a: 1, b: null, winner: null, score: '' }],
      ],
      winnerId: null, createdAt: ago(20),
    },
    {
      id: 2, name: 'EA FC Liqa — Qış mövsümü', cat: 'playstation', mode: 'solo', size: 16, status: 'upcoming', startDate: D(6), endDate: D(8),
      prize: '500 ₼ + 5 000 coin', entryFee: 0, image: im('t-eafc'), area: 'nizami', venue: 'Pixel PS & PC Club', organizerId: 1,
      description: 'Ölkənin ən böyük həvəskar EA FC 25 liqası. 16 oyunçu, olimpiya sistemi, final canlı yayımda.',
      rules: ['Oyun rejimi: Kick-off, 6 dəqiqəlik hissələr', 'Komanda seçimi sərbəstdir', 'Bərabərlikdə əlavə vaxt və penaltilər', 'Gecikmə 10 dəqiqədən çox olarsa texniki məğlubiyyət'],
      participants: P([5, 8, 21, 22, 25, 28, 30, 33, 36, 40, 44]), rounds: [], winnerId: null, createdAt: ago(10),
    },
    {
      id: 3, name: 'Bilyard Open 2026', cat: 'bilyard', mode: 'solo', size: 8, status: 'finished', startDate: D(-20), endDate: D(-19),
      prize: '800 ₼', entryFee: 20, image: im('t-bilyard'), area: 'yasamal', venue: 'Break Billiard Lounge', organizerId: 3,
      description: 'Rus bilyardı üzrə açıq turnir. Final 5 partiyaya qədər.',
      rules: ['Rus bilyardı, "Moskva piramidası"', 'Qrup oyunları 3, final 5 partiyaya qədər'],
      participants: bilyardP,
      rounds: [
        [{ a: 1, b: 5, winner: 1, score: '2:0' }, { a: 2, b: 6, winner: 2, score: '2:1' }, { a: 3, b: 7, winner: 3, score: '2:1' }, { a: 4, b: 8, winner: 8, score: '0:2' }],
        [{ a: 1, b: 2, winner: 1, score: '2:1' }, { a: 3, b: 8, winner: 3, score: '2:0' }],
        [{ a: 1, b: 3, winner: 1, score: '3:1' }],
      ],
      winnerId: 1, createdAt: ago(40),
    },
    {
      id: 4, name: '3x3 Streetball Baku', cat: 'basketbol', mode: 'team', size: 8, status: 'upcoming', startDate: D(10), endDate: D(10),
      prize: '1 200 ₼', entryFee: 30, image: im('t-basket'), area: 'xetai', venue: 'Hoop Zone Basketbol', organizerId: 1,
      description: 'Küçə basketbolu bayramı: 8 komanda, 1 gün, 1 çempion. DJ, şou və mükafatlar.',
      rules: ['FIBA 3x3 qaydaları', '10 dəqiqə və ya 21 xal', 'Komandada 3+1 oyunçu'],
      participants: T([['Xətai Wolves', 6], ['Downtown Ballers', 29], ['Sumqayıt Hawks', 31], ['Bayıl Bricks', 34], ['Ağ Şəhər 3', 37]]), rounds: [], winnerId: null, createdAt: ago(7),
    },
    {
      id: 5, name: 'Fight Night: Həvəskar Boks', cat: 'doyus', mode: 'solo', size: 8, status: 'upcoming', startDate: D(14), endDate: D(14),
      prize: '600 ₼ + çempion kəməri', entryFee: 15, image: im('t-boks'), area: 'binegedi', venue: 'Fight Club Gym', organizerId: 1,
      description: 'Həvəskar boksçular üçün 3 raundluq döyüşlər. Tibbi arayış tələb olunur.',
      rules: ['3 raund x 2 dəqiqə', 'Dəbilqə və 12oz əlcəklər məcburidir', 'Çəki: 70–80 kq'],
      participants: P([7, 13, 38, 41]), rounds: [], winnerId: null, createdAt: ago(4),
    },
    {
      id: 6, name: 'Nərd Ustaları Çempionatı', cat: 'nerd', mode: 'solo', size: 8, status: 'active', startDate: D(-1), endDate: D(2),
      prize: '400 ₼ + 2 000 coin', entryFee: 10, image: im('t-nerd'), area: 'sebail', venue: 'Şeşbeş Lounge', organizerId: 1,
      description: 'Uzun nərd üzrə şəhər çempionatı. Hər matç 5 oyuna qədər.',
      rules: ['Uzun nərd', 'Matç 5 oyuna qədər', 'Zərləri hakim atır'],
      participants: nerdP,
      rounds: [
        [{ a: 1, b: 5, winner: 1, score: '5:3' }, { a: 2, b: 6, winner: 2, score: '5:4' }, { a: 3, b: 7, winner: null, score: '' }, { a: 4, b: 8, winner: null, score: '' }],
        [{ a: 1, b: 2, winner: null, score: '' }, { a: null, b: null, winner: null, score: '' }],
        [{ a: null, b: null, winner: null, score: '' }],
      ],
      winnerId: null, createdAt: ago(12),
    },
  ];

  // ───────────── Mesajlar, bildirişlər, coin ─────────────
  const messages = [];
  let mid = 1;
  const M = (from, to, text, h) => messages.push({ id: mid++, from, to, text, createdAt: ago(0, h), read: from === 2 || h > 3 });
  M(10, 2, 'Salam Rauf! Bu axşamkı oyun qüvvədədir?', 9);
  M(2, 10, 'Salam! Bəli, 20:00-da meydançadayıq.', 8.8);
  M(10, 2, 'Əla, forma rəngi nədir?', 8.5);
  M(2, 10, 'Ağ forma gətir, biz ağlarla oynayırıq ⚪', 8.4);
  M(10, 2, 'Oldu, görüşənədək 🔥', 2);
  M(5, 2, 'Müraciətini gördüm. Saat 22:00-da PSN-də ol: elvin_k10', 1.5);
  M(9, 2, 'Okey axşamına xoş gəldin! Ünvan: Şeşbeş Lounge, İçərişəhər.', 30);
  M(2, 9, 'Təşəkkürlər, gələcəm!', 29);

  const notifications = [
    { id: 1, userId: 2, type: 'application', text: 'Tural Əliyev "Mini-futbol 5x5" elanına müraciət etdi', link: '/reqibtap/1', read: false, createdAt: ago(0, 5) },
    { id: 2, userId: 2, type: 'application', text: 'Samir Vəliyev "EA FC — Ultimate Team 1v1" elanına müraciət etdi', link: '/reqibtap/13', read: false, createdAt: ago(0, 1) },
    { id: 3, userId: 2, type: 'message', text: 'Elvin Kərimov sənə mesaj göndərdi', link: '/mesajlar?to=5', read: false, createdAt: ago(0, 1.5) },
    { id: 4, userId: 2, type: 'booking', text: 'Baku Arena Futbol rezervasiyan təsdiqləndi', link: '/kabinet?tab=rezervasiyalar', read: true, createdAt: ago(1) },
    { id: 5, userId: 2, type: 'coin', text: '+50 coin: "Profilini tamamla" tapşırığı', link: '/kabinet?tab=coin', read: true, createdAt: ago(30) },
    { id: 6, userId: 3, type: 'booking', text: 'Pixel PS & PC Club üçün yeni rezervasiya sorğusu', link: '/business/panel', read: false, createdAt: ago(0, 4) },
  ];

  const coinTx = [
    { id: 1, userId: 2, amount: 100, reason: 'Qeydiyyat bonusu', createdAt: ago(62) },
    { id: 2, userId: 2, amount: 50, reason: 'Profilini tamamla', createdAt: ago(30) },
    { id: 3, userId: 2, amount: 75, reason: 'Oyunda qələbə: Mini-futbol', createdAt: ago(6) },
    { id: 4, userId: 2, amount: 100, reason: 'Turnirə qoşuldun: Mini-Futbol Cup', createdAt: ago(20) },
    { id: 5, userId: 2, amount: 10, reason: 'Oyunda iştirak: Bilyard 1v1', createdAt: ago(3) },
    { id: 6, userId: 2, amount: -200, reason: 'Elanı önə çıxar', createdAt: ago(2) },
    { id: 7, userId: 2, amount: 1715, reason: 'Aktivlik mükafatları (cəmi)', createdAt: ago(40) },
  ];

  const reports = [
    { id: 1, reporterId: 14, targetType: 'user', targetId: 31, reason: 'Oyuna gəlmədi və cavab vermir', status: 'open', createdAt: ago(1) },
    { id: 2, reporterId: 6, targetType: 'listing', targetId: 8, reason: 'Elanda təhqiramiz ifadə var', status: 'open', createdAt: ago(0, 7) },
    { id: 3, reporterId: 9, targetType: 'user', targetId: 26, reason: 'Spam mesajlar', status: 'resolved', createdAt: ago(9) },
  ];

  const contacts = [
    { id: 1, name: 'Ləman Əsgərova', email: 'leman@example.com', subject: 'Əməkdaşlıq', message: 'Salam, idman zalımızı MEYD10-a əlavə etmək istəyirik. Necə qoşula bilərik?', handled: false, createdAt: ago(0, 10) },
    { id: 2, name: 'Rüstəm Kərimli', email: 'rustem@example.com', subject: 'Texniki dəstək', message: 'Rezervasiya etdikdən sonra bildiriş gəlmədi.', handled: true, createdAt: ago(3) },
  ];

  return {
    version: SCHEMA_VERSION, seededAt: now.toISOString(), demo: true,
    users, sessions: [], listings, applications, arenas, reviews, bookings, tournaments,
    messages, notifications, coinTx, reports, contacts, seq: {},
    settings: { home: { sections: {}, categories: [] } },
  };
}
