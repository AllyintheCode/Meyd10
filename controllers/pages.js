// Server səhifələri üçün məlumat yükləyiciləri (Route → Controller → Model → View).
import {
  Users, Listings, Applications, Arenas, Reviews, Bookings, Tournaments, Notifications, CoinTx, Reports, Contacts, Messages, Home,
  publicUser, selfUser, miniUser, presentListing, presentArena, presentTournament, isPremium, isDemoData,
} from '@/models';
import { DEMO_ENV } from '@/lib/env';
import { queryListings } from './listings';
import { arenaSlots } from './arenas';
import { taskStates } from './social';
import { CATEGORIES, ACTIVE_CATS, catById, areaById } from '@/lib/constants';
import { ymd, addDays, winRate } from '@/lib/util';

const ranked = () => Users.where((u) => u.role !== 'admin' && !u.banned).sort((a, b) => b.stats.rating - a.stats.rating);

export function leaderboard(cat = null, limit = 50) {
  let list = ranked();
  if (cat && cat !== 'all') list = list.filter((u) => u.sports?.includes(cat));
  return list.slice(0, limit).map((u, i) => ({ ...publicUser(u), rank: i + 1, winRate: winRate(u) }));
}

export function achievements(u) {
  const s = u.stats || {};
  const champ = Tournaments.all().some((t) => t.winnerId && t.participants.find((p) => p.id === t.winnerId)?.userId === u.id);
  const nListings = Listings.where((l) => l.userId === u.id).length;
  return [
    { id: 'first-win', icon: '🥇', name: 'İlk qələbə', desc: 'İlk oyununu qazan', done: s.wins >= 1 },
    { id: 'ten', icon: '🎯', name: 'Meydan adamı', desc: '10 oyun oyna', done: s.played >= 10 },
    { id: 'veteran', icon: '🎖️', name: 'Veteran', desc: '50 oyun oyna', done: s.played >= 50 },
    { id: 'streak', icon: '🔥', name: 'Qalib ruhu', desc: '60%+ qələbə faizi', done: s.played >= 10 && winRate(u) >= 60 },
    { id: 'elite', icon: '💎', name: 'Elit liqa', desc: '2000+ reytinq', done: s.rating >= 2000 },
    { id: 'champ', icon: '🏆', name: 'Çempion', desc: 'Turnir qazan', done: champ },
    { id: 'organizer', icon: '📣', name: 'Təşkilatçı', desc: '5 elan yarat', done: nListings >= 5 },
    { id: 'premium', icon: '⚡', name: 'Premium', desc: 'Premium üzv ol', done: isPremium(u) },
  ];
}

export function siteStats() {
  return {
    players: Users.where((u) => u.role !== 'admin').length,
    listings: Listings.where((l) => l.status === 'open' || l.status === 'full').length,
    arenas: Arenas.where((a) => a.approved).length,
    tournaments: Tournaments.all().length,
    games: Listings.where((l) => l.status === 'finished').length + Users.all().reduce((s, u) => s + (u.stats?.played || 0), 0) / 2,
  };
}

function catCounts(viewerId = null) {
  const counts = {};
  queryListings({}, viewerId).forEach((l) => { counts[l.cat] = (counts[l.cat] || 0) + 1; });
  return counts;
}

export function homeData(viewerId) {
  const open = queryListings({ group: 'compete' }, viewerId);
  return {
    home: Home.config(),
    listings: open.slice(0, 9),
    catCounts: catCounts(viewerId),
    arenas: Arenas.where((a) => a.approved).map(presentArena).sort((a, b) => (b.featured - a.featured) || (b.rating - a.rating)),
    tournaments: Tournaments.all().map((t) => presentTournament(t, viewerId)),
    leaders: leaderboard(null, 10),
    active: queryListings({ group: 'active' }, viewerId).slice(0, 6),
    coaches: Users.where((u) => u.coach).map(publicUser),
    stats: siteStats(),
  };
}

export function listingDetail(id, viewer) {
  const l = Listings.get(id);
  if (!l) return null;
  const isOwner = viewer && (viewer.id === l.userId || viewer.role === 'admin');
  const apps = isOwner
    ? Applications.where((a) => a.listingId === l.id).map((a) => ({ ...a, user: miniUser(a.userId) })).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : [];
  const ownerFull = Users.get(l.userId);
  return {
    listing: presentListing(l, viewer?.id),
    owner: publicUser(ownerFull),
    applications: apps,
    arena: l.arenaId && Arenas.get(l.arenaId) ? presentArena(Arenas.get(l.arenaId)) : null,
    similar: queryListings({ cat: l.cat }, viewer?.id).filter((x) => x.id !== l.id).slice(0, 3),
    isOwner: !!isOwner,
  };
}

export function arenaDetail(id) {
  const a = Arenas.get(id);
  if (!a) return null;
  return {
    arena: presentArena(a),
    reviews: Reviews.where((r) => r.arenaId === a.id).sort((x, y) => y.createdAt.localeCompare(x.createdAt)).map((r) => ({ ...r, user: miniUser(r.userId) })),
    slots: arenaSlots(a, ymd()),
    today: ymd(),
    similar: Arenas.where((x) => x.id !== a.id && x.approved && x.cats.some((c) => a.cats.includes(c))).slice(0, 3).map(presentArena)
      .concat(Arenas.where((x) => x.id !== a.id && x.approved).slice(0, 3).map(presentArena)).filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i).slice(0, 3),
    upcomingGames: queryListings({}, null).filter((l) => l.arenaId === a.id).slice(0, 3),
  };
}

export function tournamentDetail(id, viewerId) {
  const t = Tournaments.get(id);
  if (!t) return null;
  return { tournament: presentTournament(t, viewerId) };
}

export function profileData(id) {
  const u = Users.get(id);
  if (!u || u.banned) return null;
  const rank = ranked().findIndex((x) => x.id === u.id) + 1;
  const finished = Listings.where((l) => l.status === 'finished' && (l.userId === u.id || l.participants.includes(u.id)))
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
    .map((l) => ({ id: l.id, title: l.title, date: l.date, cat: l.cat, emoji: catById(l.cat).emoji, won: l.result?.winners?.includes(u.id) }));
  return {
    user: publicUser(u),
    rank,
    achievements: achievements(u),
    listings: queryListings({}, null).filter((l) => l.userId === u.id).slice(0, 6),
    results: finished,
    tournaments: Tournaments.where((t) => t.participants.some((p) => p.userId === u.id)).map((t) => presentTournament(t, u.id)),
    reviewsCount: Reviews.where((r) => r.userId === u.id).length,
  };
}

export function cabinetData(u) {
  const myListings = Listings.where((l) => l.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((l) => presentListing(l, u.id));
  const myIds = myListings.map((l) => l.id);
  const incoming = Applications.where((a) => myIds.includes(a.listingId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((a) => ({ ...a, user: miniUser(a.userId), listing: { id: a.listingId, title: Listings.get(a.listingId)?.title } }));
  const outgoing = Applications.where((a) => a.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((a) => { const l = Listings.get(a.listingId); return l ? { ...a, listing: presentListing(l, u.id) } : null; }).filter(Boolean);
  const bookings = Bookings.where((b) => b.userId === u.id).sort((a, b) => `${b.date}${b.hour}`.localeCompare(`${a.date}${a.hour}`))
    .map((b) => { const a = Arenas.get(b.arenaId); return { ...b, arena: a ? { id: a.id, name: a.name, cover: a.images?.[0], area: areaById(a.area).name } : null }; });
  const today = ymd();
  const upcoming = [
    ...outgoing.filter((a) => a.status === 'accepted' && a.listing.date >= today && a.listing.status !== 'finished')
      .map((a) => ({ kind: 'game', date: a.listing.date, time: a.listing.time, title: a.listing.title, href: `/reqibtap/${a.listing.id}`, emoji: a.listing.catEmoji })),
    ...myListings.filter((l) => l.date >= today && l.status !== 'finished' && l.status !== 'closed')
      .map((l) => ({ kind: 'mine', date: l.date, time: l.time, title: l.title, href: `/reqibtap/${l.id}`, emoji: l.catEmoji })),
    ...bookings.filter((b) => b.date >= today && b.status !== 'cancelled')
      .map((b) => ({ kind: 'booking', date: b.date, time: `${String(b.hour % 24).padStart(2, '0')}:00`, title: b.arena?.name || 'Rezervasiya', href: `/arenalar/${b.arenaId}`, emoji: '📍', status: b.status })),
  ].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).slice(0, 6);
  return {
    user: selfUser(u),
    rank: ranked().findIndex((x) => x.id === u.id) + 1,
    achievements: achievements(u),
    listings: myListings,
    incoming,
    outgoing,
    bookings,
    upcoming,
    tournaments: Tournaments.where((t) => t.participants.some((p) => p.userId === u.id)).map((t) => presentTournament(t, u.id)),
    tasks: taskStates(u),
    history: CoinTx.where((x) => x.userId === u.id).slice(-40).reverse(),
    notifications: Notifications.where((n) => n.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 40),
  };
}

function series(days, fn) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = ymd(addDays(new Date(), -i));
    out.push({ date: d, value: fn(d) });
  }
  return out;
}

export function businessData(u) {
  const arenas = (u.role === 'admin' ? Arenas.all() : Arenas.where((a) => a.ownerId === u.id)).map(presentArena);
  const ids = arenas.map((a) => a.id);
  const bookings = Bookings.where((b) => ids.includes(b.arenaId)).sort((a, b) => `${b.date}${String(b.hour).padStart(2, '0')}`.localeCompare(`${a.date}${String(a.hour).padStart(2, '0')}`))
    .map((b) => ({ ...b, user: miniUser(b.userId), arenaName: arenas.find((a) => a.id === b.arenaId)?.name }));
  const live = bookings.filter((b) => b.status !== 'cancelled');
  const monthStart = ymd(addDays(new Date(), -29));
  const revenue30 = live.filter((b) => b.status === 'confirmed' && b.date >= monthStart && b.date <= ymd()).reduce((s, b) => s + b.total, 0);
  const hoursOpen = arenas.reduce((s, a) => s + (a.close - a.open), 0) * 14;
  const hoursBooked = live.filter((b) => b.date >= ymd(addDays(new Date(), -13)) && b.date <= ymd()).reduce((s, b) => s + b.hours, 0);
  return {
    arenas,
    bookings,
    reviews: Reviews.where((r) => ids.includes(r.arenaId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((r) => ({ ...r, user: miniUser(r.userId), arenaName: arenas.find((a) => a.id === r.arenaId)?.name })),
    kpi: {
      revenue30,
      bookings30: live.filter((b) => b.date >= monthStart).length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      occupancy: hoursOpen ? Math.round((hoursBooked / hoursOpen) * 100) : 0,
      rating: arenas.length ? Math.round((arenas.reduce((s, a) => s + a.rating, 0) / arenas.length) * 10) / 10 : 0,
    },
    revenueSeries: series(14, (d) => live.filter((b) => b.date === d && b.status === 'confirmed').reduce((s, b) => s + b.total, 0)),
    bookingSeries: series(14, (d) => live.filter((b) => b.date === d).length),
    coins: u.coins,
  };
}

export function adminData() {
  const users = Users.all();
  const bookings = Bookings.all();
  const live = bookings.filter((b) => b.status !== 'cancelled');
  const byCat = {};
  live.forEach((b) => {
    const a = Arenas.get(b.arenaId);
    const c = a ? catById(a.cats[0]).name : '—';
    byCat[c] = (byCat[c] || 0) + b.total;
  });
  const activity = [
    ...users.slice(-6).map((u) => ({ t: u.createdAt, icon: '👤', text: `${u.name} qeydiyyatdan keçdi` })),
    ...Listings.all().slice(-6).map((l) => ({ t: l.createdAt, icon: catById(l.cat).emoji, text: `Yeni elan: ${l.title}` })),
    ...bookings.slice(-6).map((b) => ({ t: b.createdAt, icon: '📍', text: `Rezervasiya: ${Arenas.get(b.arenaId)?.name || '—'} · ${b.total} ₼` })),
    ...Reports.all().slice(-4).map((r) => ({ t: r.createdAt, icon: '🚩', text: `Şikayət: ${r.reason.slice(0, 50)}` })),
  ].sort((a, b) => b.t.localeCompare(a.t)).slice(0, 12);
  return {
    kpi: {
      users: users.length,
      newUsers7: users.filter((u) => u.createdAt >= addDays(new Date(), -7).toISOString()).length,
      listings: Listings.where((l) => l.status === 'open' || l.status === 'full').length,
      bookings: live.length,
      revenue: live.filter((b) => b.status === 'confirmed').reduce((s, b) => s + b.total, 0),
      premium: users.filter(isPremium).length,
      reports: Reports.where((r) => r.status === 'open').length,
      contacts: Contacts.where((c) => !c.handled).length,
      tournaments: Tournaments.where((t) => t.status !== 'finished').length,
      messages: Messages.all().length,
    },
    signups: series(14, (d) => users.filter((u) => ymd(new Date(u.createdAt)) === d).length),
    revenue: series(14, (d) => live.filter((b) => b.date === d && b.status === 'confirmed').reduce((s, b) => s + b.total, 0)),
    byCat: Object.entries(byCat).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    activity,
    // Sıfırlama yalnız demo məlumatda mümkündür; toDemo=false olduqda demo silinib təmiz baza yaradılır.
    reset: { allowed: isDemoData(), toDemo: DEMO_ENV },
  };
}

export const adminUsers = () => Users.all().map((u) => ({
  ...selfUser(u), banned: !!u.banned,
  listings: Listings.where((l) => l.userId === u.id).length,
  bookings: Bookings.where((b) => b.userId === u.id).length,
})).sort((a, b) => b.id - a.id);

export const adminListings = () => Listings.all().map((l) => presentListing(l)).sort((a, b) => b.id - a.id);
export const adminArenas = () => Arenas.all().map(presentArena);
export const adminBookings = () => Bookings.all().map((b) => ({ ...b, user: miniUser(b.userId), arenaName: Arenas.get(b.arenaId)?.name || '—' }))
  .sort((a, b) => b.id - a.id);
export const adminTournaments = () => Tournaments.all().map((t) => presentTournament(t)).sort((a, b) => b.id - a.id);
export const adminReports = () => Reports.all().map((r) => {
  let target = '—';
  let href = null;
  if (r.targetType === 'user') { target = Users.get(r.targetId)?.name || `#${r.targetId}`; href = `/profil/${r.targetId}`; }
  if (r.targetType === 'listing') { target = Listings.get(r.targetId)?.title || `#${r.targetId}`; href = `/reqibtap/${r.targetId}`; }
  if (r.targetType === 'arena') { target = Arenas.get(r.targetId)?.name || `#${r.targetId}`; href = `/arenalar/${r.targetId}`; }
  return { ...r, reporter: miniUser(r.reporterId), target, href };
}).sort((a, b) => b.id - a.id);
export const adminContacts = () => [...Contacts.all()].sort((a, b) => b.id - a.id);
export const homeAdminData = () => ({ config: Home.config(), defaults: Home.defaults(), counts: catCounts() });
export const businessOwners = () =>Users.where((u) => u.role === 'business' || u.role === 'admin').map((u) => ({ id: u.id, name: u.name }));
export { CATEGORIES, ACTIVE_CATS };
