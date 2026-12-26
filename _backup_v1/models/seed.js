// MODEL qatı — məlumat mənbəyi (sonradan verilənlər bazası ilə əvəz oluna bilər)

export const categories = [
  { id: 'futbol', icon: '⚽', name: 'Futbol' },
  { id: 'basket', icon: '🏀', name: 'Basketbol' },
  { id: 'tennis', icon: '🎾', name: 'Tennis' },
  { id: 'bilyard', icon: '🎱', name: 'Bilyard' },
  { id: 'stol', icon: '🏓', name: 'Stolüstü tennis' },
  { id: 'okey', icon: '🎴', name: 'Okey' },
  { id: 'domino', icon: '🁢', name: 'Domino' },
  { id: 'nerd', icon: '🎲', name: 'Nərd' },
  { id: 'gaming', icon: '🎮', name: 'PlayStation / EA FC' },
  { id: 'pc', icon: '🖥️', name: 'PC oyunları' },
  { id: 'doyus', icon: '🥊', name: 'Boks / MMA / Cüdo' },
  { id: 'diger', icon: '✨', name: 'Digər' },
];

export const ads = [
  { id: 1, cat: 'futbol', user: 'Rauf M.', rating: 4.8, level: 'Orta', type: 'Oyunçu çatışmır', title: '⚽ Mini-futbol 5x5 — 2 oyunçu lazımdır', place: 'Nərimanov', time: 'Bu gün 20:00', people: '8 / 10', price: 'Ödənişsiz' },
  { id: 2, cat: 'bilyard', user: 'Nicat H.', rating: 4.5, level: 'Orta+', type: 'Rəqib axtarıram', title: '🎱 Rus bilyardı — 1v1 matç', place: 'Yasamal', time: 'Sabah 18:30', people: '1 / 2', price: 'Ödənişli (10₼)' },
  { id: 3, cat: 'gaming', user: 'Elvin K.', rating: 4.9, level: 'Pro', type: 'Rəqib axtarıram', title: '🎮 EA FC 1v1 — kim güclüdür?', place: 'Online', time: 'Bu gün 22:00', people: '1 / 2', price: 'Ödənişsiz' },
  { id: 4, cat: 'basket', user: 'Tural A.', rating: 4.6, level: 'Orta', type: 'Komanda rəqib axtarır', title: '🏀 Basketbol 3x3 — komandaya rəqib', place: 'Xətai', time: 'Cümə 19:00', people: '3 / 6', price: 'Ödənişsiz' },
  { id: 5, cat: 'stol', user: 'Leyla S.', rating: 4.7, level: 'Yeni başlayan', type: 'Partnyor lazımdır', title: '🏓 Stolüstü tennis — dostluq oyunu', place: 'Səbail', time: 'Şənbə 16:00', people: '1 / 2', price: 'Ödənişsiz' },
  { id: 6, cat: 'okey', user: 'Fərid Q.', rating: 4.4, level: 'Orta', type: 'Oyun təşkil edirəm', title: '🎴 Okey axşamı — 4 nəfər lazımdır', place: 'Nizami', time: 'Bazar 20:30', people: '2 / 4', price: 'Ödənişsiz' },
  { id: 7, cat: 'doyus', user: 'Kamran B.', rating: 4.9, level: 'Təcrübəli', type: 'Sparrinq', title: '🥊 Boks sparrinq partnyoru', place: 'Binəqədi', time: 'Çərşənbə 19:00', people: '1 / 2', price: 'Ödənişsiz' },
  { id: 8, cat: 'pc', user: 'Samir V.', rating: 4.3, level: 'Orta', type: 'Komanda yoldaşı', title: '🖥️ PC oyunları — 5v5 komanda üçün oyunçu', place: 'Online', time: 'Hər axşam 23:00', people: '4 / 5', price: 'Ödənişsiz' },
];

export const arenas = [
  { id: 1, icon: '⚽', name: 'Baku Arena Futbol', place: 'Nərimanov', hours: '08:00–02:00', price: '40₼ / saat', rating: 4.8, reviews: 212 },
  { id: 2, icon: '🎾', name: 'Ace Tennis Club', place: 'Səbail', hours: '07:00–23:00', price: '25₼ / saat', rating: 4.7, reviews: 134 },
  { id: 3, icon: '🎱', name: 'Break Billiard Lounge', place: 'Yasamal', hours: '12:00–04:00', price: '12₼ / saat', rating: 4.6, reviews: 98 },
  { id: 4, icon: '🎮', name: 'Pixel PS & PC Club', place: 'Nizami', hours: '24/7', price: '5₼ / saat', rating: 4.9, reviews: 320 },
  { id: 5, icon: '🏀', name: 'Hoop Zone Basketbol', place: 'Xətai', hours: '09:00–23:00', price: '30₼ / saat', rating: 4.5, reviews: 76 },
  { id: 6, icon: '🥋', name: 'Fight Club Gym', place: 'Binəqədi', hours: '07:00–22:00', price: '60₼ / ay', rating: 4.8, reviews: 151 },
];

export const tournaments = [
  { id: 1, status: 'Aktiv', name: 'MEYD10 Mini-Futbol Cup', info: '16 komanda · Olimpiya sistemi · Mükafat fondu 2000₼', joined: 12, max: 16 },
  { id: 2, status: 'Tezliklə', name: 'EA FC Liqa — Qış mövsümü', info: 'Fərdi qeydiyyat · 32 nəfər · 5 yanvar', joined: 9, max: 32 },
  { id: 3, status: 'Bitib', name: 'Bilyard Open 2026', info: 'Qalib: Nicat H. · 48 iştirakçı', joined: 48, max: 48 },
];

export const leaderboard = [
  { name: 'Elvin K.', points: 2480 },
  { name: 'Kamran B.', points: 2310 },
  { name: 'Rauf M.', points: 2205 },
  { name: 'Nicat H.', points: 2090 },
  { name: 'Tural A.', points: 1985 },
];

export const activeLife = [
  { icon: '🏋️', title: 'Gym partnyoru', text: 'Zalda birlikdə məşq edəcək yoldaş tap.' },
  { icon: '🧘', title: 'Pilates partnyoru', text: 'Qrup və cüt məşqlər üçün.' },
  { icon: '🏃', title: 'Qaçış yoldaşı', text: 'Səhər və axşam qaçışları.' },
  { icon: '🚴', title: 'Velosiped', text: 'Şəhər və təbiət marşrutları.' },
  { icon: '🥾', title: 'Gəzinti və yürüş', text: 'Həftəsonu yürüş qrupları.' },
  { icon: '🎯', title: 'İdman məşqçisi', text: 'Fərdi və qrup məşqləri.' },
];

export const steps = [
  ['Daxil ol', 'Ana səhifədə fəaliyyət növlərini gör.'],
  ['Qeydiyyat', 'Telefon, e-mail və ya sosial giriş.'],
  ['Profil yarat', 'Şəhər, maraqlar və səviyyə seç.'],
  ['RəqibTap', 'Uyğun rəqib və ya oyun axtar.'],
  ['Müraciət et', 'Dəvət göndər və ya qəbul et.'],
  ['Oyuna qoşul', 'Məkan və vaxtı müəyyənləşdir.'],
  ['Nəticə', 'Reytinq və mükafatlar profilə əlavə olunur.'],
];

export const business = [
  'Obyekt əlavə et', 'Xidmət və qiymətləri idarə et', 'Rezervasiyaları qəbul et',
  'Rəyləri izlə', 'Statistikaya bax', 'Reklam və irəli çəkilmə',
];

export const coinHistory = [
  { label: 'Oyun qazandın', value: '+50' },
  { label: 'Turnirə qoşuldun', value: '+100' },
  { label: 'Dost dəvət etdin', value: '+75' },
  { label: 'Premium endirim', value: '−300' },
];
