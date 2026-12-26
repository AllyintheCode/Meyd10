// MODEL qatı — bütün verilənlər bazası əməliyyatları və təqdimat (projection) funksiyaları.
import { db, save, nextId } from '@/lib/db';
import { catById, areaById, CATEGORIES, HOME_SECTIONS, TILE_SIZES, TILE_DEFAULT_SIZE } from '@/lib/constants';

function collection(name) {
  const api = {
    all: () => db()[name],
    get: (id) => db()[name].find((x) => x.id === Number(id)) || null,
    where: (fn) => db()[name].filter(fn),
    create(data) {
      const x = { id: nextId(name), createdAt: new Date().toISOString(), ...data };
      db()[name].push(x);
      save();
      return x;
    },
    update(id, patch) {
      const x = api.get(id);
      if (!x) return null;
      Object.assign(x, patch);
      save();
      return x;
    },
    remove(id) {
      const d = db();
      const i = d[name].findIndex((x) => x.id === Number(id));
      if (i < 0) return false;
      d[name].splice(i, 1);
      save();
      return true;
    },
    removeWhere(fn) {
      const d = db();
      const before = d[name].length;
      d[name] = d[name].filter((x) => !fn(x));
      if (d[name].length !== before) save();
    },
  };
  return api;
}

export const Users = {
  ...collection('users'),
  byEmail: (e) => db().users.find((u) => u.email.toLowerCase() === String(e || '').trim().toLowerCase()) || null,
  byRef: (code) => db().users.find((u) => u.refCode === String(code || '').trim().toUpperCase()) || null,
};
export const Listings = collection('listings');
export const Applications = collection('applications');
export const Arenas = collection('arenas');
export const Reviews = collection('reviews');
export const Bookings = collection('bookings');
export const Tournaments = collection('tournaments');
export const Messages = collection('messages');
export const Notifications = collection('notifications');
export const CoinTx = collection('coinTx');
export const Reports = collection('reports');
export const Contacts = collection('contacts');

// ───────────── Sayt ayarları: ana səhifə ─────────────
// db.settings.home = { sections: { [id]: boolean }, categories: [{ id, name, emoji, img, video, size, visible }] }
// Açarı olmayan bölmə "açıq" sayılır; categories boşdursa standart siyahı istifadə olunur.
export const HOME_IMG_RE = /^\/(media\/img\/[a-z0-9-]+\.(webp|jpe?g|png)|api\/media\/[a-z0-9-]+\.(webp|jpe?g|png|gif))$/i;
export const HOME_VID_RE = /^\/(media\/v\/[a-z0-9-]+\.mp4|api\/media\/[a-z0-9-]+\.(mp4|webm|mov))$/i;
const SIZE_IDS = TILE_SIZES.map((s) => s.id);

export const defaultHomeCat = (c) => ({
  id: c.id, name: c.name, emoji: c.emoji, img: c.img, video: c.video || '', size: TILE_DEFAULT_SIZE[c.id] || 'normal', visible: true,
});

function homeStore() {
  const d = db();
  d.settings = d.settings || {};
  d.settings.home = d.settings.home || { sections: {}, categories: [] };
  return d.settings.home;
}

// Saxlanmış dəyəri təhlükəsiz oxuyur — yanlış və ya köhnə dəyər olarsa standarta qayıdır.
function readHomeCat(o, base) {
  const def = defaultHomeCat(base);
  const name = String(o.name ?? '').trim();
  const emoji = String(o.emoji ?? '').trim();
  const img = String(o.img ?? '');
  const video = String(o.video ?? '');
  return {
    id: base.id,
    name: name.length >= 2 ? name.slice(0, 40) : def.name,
    emoji: emoji || def.emoji,
    img: HOME_IMG_RE.test(img) ? img : def.img,
    video: !video ? '' : HOME_VID_RE.test(video) ? video : def.video,
    size: SIZE_IDS.includes(o.size) ? o.size : def.size,
    visible: o.visible !== false,
  };
}

export const Home = {
  defaults: () => CATEGORIES.map(defaultHomeCat),
  config() {
    const h = db().settings?.home || {};
    const sections = Object.fromEntries(HOME_SECTIONS.map((s) => [s.id, h.sections?.[s.id] !== false]));
    const byId = new Map(CATEGORIES.map((c) => [c.id, c]));
    const seen = new Set();
    const categories = [];
    (Array.isArray(h.categories) ? h.categories : []).forEach((o) => {
      const base = o && byId.get(o.id);
      if (!base || seen.has(base.id)) return;
      seen.add(base.id);
      categories.push(readHomeCat(o, base));
    });
    // Koda sonradan əlavə olunan kateqoriyalar avtomatik siyahının sonuna düşür.
    CATEGORIES.forEach((c) => { if (!seen.has(c.id)) categories.push(defaultHomeCat(c)); });
    return { sections, categories };
  },
  setSections(patch) {
    const h = homeStore();
    h.sections = { ...(h.sections || {}) };
    HOME_SECTIONS.forEach((s) => { if (typeof patch?.[s.id] === 'boolean') h.sections[s.id] = patch[s.id]; });
    save();
    return Home.config();
  },
  setCategories(list) {
    homeStore().categories = list;
    save();
    return Home.config();
  },
  resetCategories() {
    homeStore().categories = [];
    save();
    return Home.config();
  },
};

// ───────────── Domain köməkçiləri ─────────────
export const isPremium = (u) => !!(u?.premium && new Date(u.premium.until) > new Date());

export function notify(userId, type, text, link = null) {
  if (!userId) return;
  Notifications.create({ userId, type, text, link, read: false });
}

export function addCoins(userId, amount, reason) {
  const u = Users.get(userId);
  if (!u) return null;
  u.coins = Math.max(0, (u.coins || 0) + amount);
  CoinTx.create({ userId, amount, reason });
  return u;
}

// ───────────── Projection-lar (client-ə göndərilən forma) ─────────────
export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id, name: u.name, avatar: u.avatar, area: u.area, areaName: areaById(u.area).name, city: u.city,
    bio: u.bio, sports: u.sports || [], level: u.level, role: u.role, premium: isPremium(u) ? u.premium.plan : null,
    stats: u.stats, coach: u.coach || null, createdAt: u.createdAt, lastSeen: u.lastSeen,
  };
}

export function selfUser(u) {
  if (!u) return null;
  return {
    ...publicUser(u), email: u.email, phone: u.phone, coins: u.coins, refCode: u.refCode,
    premiumUntil: isPremium(u) ? u.premium.until : null, claimed: u.claimed || {},
  };
}

const mini = (u) => (u ? { id: u.id, name: u.name, avatar: u.avatar, premium: isPremium(u) ? u.premium.plan : null, rating: u.stats?.rating || 0, level: u.level } : null);
export const miniUser = (id) => mini(Users.get(id));

export function presentListing(l, viewerId = null) {
  const owner = Users.get(l.userId);
  const apps = Applications.where((a) => a.listingId === l.id);
  const mine = viewerId ? apps.find((a) => a.userId === viewerId) : null;
  const cat = catById(l.cat);
  return {
    ...l,
    catName: cat.name, catEmoji: cat.emoji, image: cat.img, areaName: areaById(l.area).name,
    owner: mini(owner),
    participantsInfo: l.participants.map(miniUser).filter(Boolean),
    count: (l.filled || 0) + l.participants.length,
    pendingCount: apps.filter((a) => a.status === 'pending').length,
    myApplication: mine ? { id: mine.id, status: mine.status } : null,
    boosted: l.featured || isPremium(owner),
  };
}

export function arenaRating(arenaId) {
  const rs = Reviews.where((r) => r.arenaId === arenaId);
  const avg = rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0;
  return { rating: Math.round(avg * 10) / 10, reviewsCount: rs.length };
}

export function presentArena(a) {
  const cats = a.cats.map(catById);
  return {
    ...a, ...arenaRating(a.id), areaName: areaById(a.area).name,
    catNames: cats.map((c) => c.name), catEmoji: cats[0]?.emoji, cover: a.images?.[0] || cats[0]?.img,
    hoursLabel: a.open === 0 && a.close === 24 ? '24/7' : `${String(a.open).padStart(2, '0')}:00 – ${String(a.close % 24).padStart(2, '0')}:00`,
    ownerName: Users.get(a.ownerId)?.name || 'MEYD10',
  };
}

export function presentTournament(t, viewerId = null) {
  const cat = catById(t.cat);
  const me = viewerId ? t.participants.find((p) => p.userId === viewerId) : null;
  const winner = t.winnerId ? t.participants.find((p) => p.id === t.winnerId) : null;
  return {
    ...t, catName: cat.name, catEmoji: cat.emoji, areaName: areaById(t.area).name,
    count: t.participants.length, myEntry: me || null, winner: winner || null,
    participantsInfo: t.participants.map((p) => ({ ...p, user: miniUser(p.userId) })),
  };
}
