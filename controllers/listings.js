import { route, fail, requireUser, str, int } from './router';
import { Listings, Applications, Users, presentListing, notify, addCoins, isPremium } from '@/models';
import { ALL_CATS, ACTIVE_CATS, AREAS, LEVELS, LISTING_TYPES, AGE_GROUPS, FORMATS, BOOST_COST, FREE_LISTING_LIMIT, areaById } from '@/lib/constants';
import { ymd } from '@/lib/util';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Siyahı üçün filtr + sıralama (həm API, həm server səhifələr istifadə edir). */
export function queryListings({ cat, area, type, level, q, price, group, status = 'open' } = {}, viewerId = null) {
  const activeIds = ACTIVE_CATS.map((c) => c.id);
  const today = ymd();
  let list = Listings.where((l) => (status === 'all' ? true : l.status === status || (status === 'open' && l.status === 'full')));
  if (status === 'open') list = list.filter((l) => l.date >= today);
  if (group === 'active') list = list.filter((l) => activeIds.includes(l.cat));
  if (group === 'compete') list = list.filter((l) => !activeIds.includes(l.cat));
  if (cat && cat !== 'all') list = list.filter((l) => l.cat === cat);
  if (area && area !== 'all') list = list.filter((l) => l.area === area);
  if (type && type !== 'all') list = list.filter((l) => l.type === type);
  if (level && level !== 'all') list = list.filter((l) => l.level === level);
  if (price === 'free') list = list.filter((l) => !l.price);
  if (price === 'paid') list = list.filter((l) => l.price > 0);
  if (q) {
    const s = q.toLocaleLowerCase('az');
    list = list.filter((l) => `${l.title} ${l.description} ${l.address}`.toLocaleLowerCase('az').includes(s));
  }
  return list
    .map((l) => presentListing(l, viewerId))
    .sort((a, b) => (b.boosted - a.boosted) || `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}

function own(ctx, l) {
  const u = requireUser(ctx);
  if (l.userId !== u.id && u.role !== 'admin') fail(403, 'Bu elan sizə aid deyil');
  return u;
}

function getListing(id) {
  const l = Listings.get(id);
  if (!l) fail(404, 'Elan tapılmadı');
  return l;
}

function validate(b, partial = false) {
  const out = {};
  const need = (k) => !partial || b[k] !== undefined;
  if (need('cat')) { if (!ALL_CATS.some((c) => c.id === b.cat)) fail(400, 'Fəaliyyət növünü seçin'); out.cat = b.cat; }
  if (need('type')) { if (!LISTING_TYPES.some((t) => t.id === b.type)) fail(400, 'Elan növünü seçin'); out.type = b.type; }
  if (need('title')) { const t = str(b.title, 90); if (t.length < 6) fail(400, 'Başlıq ən azı 6 simvol olmalıdır'); out.title = t; }
  if (need('description')) out.description = str(b.description, 1200);
  if (need('area')) { if (!AREAS.some((a) => a.id === b.area)) fail(400, 'Ərazini seçin'); out.area = b.area; }
  if (need('address')) out.address = str(b.address, 140);
  if (need('date')) {
    if (!DATE_RE.test(b.date || '')) fail(400, 'Tarixi seçin');
    if (b.date < ymd()) fail(400, 'Keçmiş tarix seçmək olmaz');
    out.date = b.date;
  }
  if (need('time')) { if (!TIME_RE.test(b.time || '')) fail(400, 'Saatı düzgün daxil edin'); out.time = b.time; }
  if (need('slots')) out.slots = int(b.slots, 2, 50, 2);
  if (need('filled')) out.filled = int(b.filled, 1, 49, 1);
  if (need('level')) out.level = LEVELS.includes(b.level) ? b.level : 'Orta';
  if (need('ageGroup')) out.ageGroup = AGE_GROUPS.includes(b.ageGroup) ? b.ageGroup : 'Fərqi yoxdur';
  if (need('format')) out.format = FORMATS.includes(b.format) ? b.format : '1v1';
  if (need('price')) out.price = Math.min(500, Math.max(0, Math.round(Number(b.price) || 0)));
  if (out.slots && out.filled && out.filled >= out.slots) fail(400, 'Mövcud oyunçu sayı ümumi saydan az olmalıdır');
  return out;
}

route('GET', '/listings', (ctx) => {
  const q = Object.fromEntries(ctx.query.entries());
  return { items: queryListings(q, ctx.user?.id) };
});

route('POST', '/listings', async (ctx) => {
  const u = requireUser(ctx);
  const data = validate(await ctx.body());
  const openCount = Listings.where((l) => l.userId === u.id && l.status === 'open').length;
  if (!isPremium(u) && openCount >= FREE_LISTING_LIMIT) {
    fail(403, `Pulsuz planda maksimum ${FREE_LISTING_LIMIT} aktiv elan ola bilər. Premium ilə limitsiz elan yarat.`);
  }
  const a = areaById(data.area);
  const jitter = () => (Math.random() - 0.5) * 0.015;
  const l = Listings.create({
    ...data, userId: u.id, participants: [], status: 'open', featured: false, arenaId: null, result: null,
    lat: a.lat ? +(a.lat + jitter()).toFixed(5) : null, lng: a.lng ? +(a.lng + jitter()).toFixed(5) : null,
  });
  return { listing: presentListing(l, u.id) };
});

route('GET', '/listings/:id', (ctx) => ({ listing: presentListing(getListing(ctx.params.id), ctx.user?.id) }));

route('PATCH', '/listings/:id', async (ctx) => {
  const l = getListing(ctx.params.id);
  const u = own(ctx, l);
  const b = await ctx.body();
  const patch = validate(b, true);
  if (b.status && ['open', 'closed'].includes(b.status)) patch.status = b.status;
  if (u.role === 'admin' && typeof b.featured === 'boolean') patch.featured = b.featured;
  Listings.update(l.id, patch);
  return { listing: presentListing(Listings.get(l.id), u.id) };
});

route('DELETE', '/listings/:id', (ctx) => {
  const l = getListing(ctx.params.id);
  const u = own(ctx, l);
  Applications.where((a) => a.listingId === l.id && a.status !== 'rejected').forEach((a) => {
    if (a.userId !== u.id) notify(a.userId, 'listing', `"${l.title}" elanı silindi`, '/reqibtap');
  });
  Applications.removeWhere((a) => a.listingId === l.id);
  Listings.remove(l.id);
  return { ok: true };
});

route('POST', '/listings/:id/apply', async (ctx) => {
  const u = requireUser(ctx);
  const l = getListing(ctx.params.id);
  if (l.userId === u.id) fail(400, 'Öz elanına müraciət edə bilməzsən');
  if (l.status !== 'open') fail(400, 'Bu elan artıq müraciət qəbul etmir');
  if (Applications.where((a) => a.listingId === l.id && a.userId === u.id).length) fail(409, 'Artıq müraciət etmisən');
  const b = await ctx.body();
  const app = Applications.create({ listingId: l.id, userId: u.id, message: str(b.message, 300), status: 'pending' });
  notify(l.userId, 'application', `${u.name} "${l.title}" elanına müraciət etdi`, `/reqibtap/${l.id}`);
  return { application: app, listing: presentListing(l, u.id) };
});

route('POST', '/listings/:id/boost', (ctx) => {
  const l = getListing(ctx.params.id);
  const u = own(ctx, l);
  if (l.featured) fail(400, 'Elan artıq önə çıxarılıb');
  if ((u.coins || 0) < BOOST_COST) fail(400, `Kifayət qədər coin yoxdur (${BOOST_COST} lazımdır)`);
  addCoins(u.id, -BOOST_COST, `Elanı önə çıxar: ${l.title}`);
  Listings.update(l.id, { featured: true });
  return { listing: presentListing(l, u.id), coins: Users.get(u.id).coins };
});

route('POST', '/listings/:id/result', async (ctx) => {
  const l = getListing(ctx.params.id);
  const u = own(ctx, l);
  if (l.status === 'finished') fail(400, 'Nəticə artıq qeyd olunub');
  const players = [l.userId, ...l.participants];
  if (players.length < 2) fail(400, 'Nəticə üçün ən azı 1 qəbul olunmuş iştirakçı lazımdır');
  const b = await ctx.body();
  const winners = (Array.isArray(b.winners) ? b.winners.map(Number) : []).filter((id) => players.includes(id));
  if (!winners.length) fail(400, 'Qalib(lər)i seçin');
  if (winners.length === players.length) fail(400, 'Hamı qalib ola bilməz');
  const losers = players.filter((id) => !winners.includes(id));
  for (const id of players) {
    const p = Users.get(id);
    if (!p) continue;
    const won = winners.includes(id);
    p.stats = { ...p.stats, played: p.stats.played + 1, wins: p.stats.wins + (won ? 1 : 0), losses: p.stats.losses + (won ? 0 : 1), rating: Math.max(100, p.stats.rating + (won ? 25 : -10)) };
    const reward = (won ? 50 : 10) * (isPremium(p) ? 2 : 1);
    addCoins(id, reward, `${won ? 'Qələbə' : 'İştirak'}: ${l.title}`);
    notify(id, 'result', won ? `Təbriklər! "${l.title}" oyununu qazandın: +25 reytinq, +${reward} coin 🏆` : `"${l.title}" nəticəsi qeyd olundu: +${reward} coin`, `/reqibtap/${l.id}`);
  }
  Listings.update(l.id, { status: 'finished', result: { winners, losers, at: new Date().toISOString(), by: u.id } });
  return { listing: presentListing(Listings.get(l.id), u.id) };
});

route('PATCH', '/applications/:id', async (ctx) => {
  const u = requireUser(ctx);
  const app = Applications.get(ctx.params.id);
  if (!app) fail(404, 'Müraciət tapılmadı');
  const l = getListing(app.listingId);
  if (l.userId !== u.id && u.role !== 'admin') fail(403, 'İcazə yoxdur');
  const { status } = await ctx.body();
  if (!['accepted', 'rejected'].includes(status)) fail(400, 'Status düzgün deyil');
  if (app.status === status) return { ok: true };
  if (status === 'accepted') {
    if ((l.filled || 0) + l.participants.length >= l.slots) fail(400, 'Elanda boş yer qalmayıb');
    if (!l.participants.includes(app.userId)) l.participants.push(app.userId);
    if ((l.filled || 0) + l.participants.length >= l.slots) l.status = 'full';
    notify(app.userId, 'application', `Müraciətin qəbul olundu: "${l.title}" ✅`, `/reqibtap/${l.id}`);
  } else {
    l.participants = l.participants.filter((id) => id !== app.userId);
    if (l.status === 'full') l.status = 'open';
    notify(app.userId, 'application', `"${l.title}" elanına müraciətin rədd edildi`, `/reqibtap/${l.id}`);
  }
  Applications.update(app.id, { status });
  return { ok: true, listing: presentListing(Listings.get(l.id), u.id) };
});

route('DELETE', '/applications/:id', (ctx) => {
  const u = requireUser(ctx);
  const app = Applications.get(ctx.params.id);
  if (!app) fail(404, 'Müraciət tapılmadı');
  if (app.userId !== u.id && u.role !== 'admin') fail(403, 'İcazə yoxdur');
  const l = Listings.get(app.listingId);
  if (l) {
    if (l.status === 'finished') fail(400, 'Bitmiş oyundan çıxmaq olmaz');
    l.participants = l.participants.filter((id) => id !== app.userId);
    if (l.status === 'full') l.status = 'open';
    notify(l.userId, 'application', `${u.name} "${l.title}" müraciətini geri götürdü`, `/reqibtap/${l.id}`);
  }
  Applications.remove(app.id);
  return { ok: true };
});
