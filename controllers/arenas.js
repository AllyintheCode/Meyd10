import { route, fail, requireUser, requireRole, str, int } from './router';
import { Arenas, Bookings, Reviews, Users, presentArena, notify, addCoins, isPremium } from '@/models';
import { ALL_CATS, AREAS, SERVICES, ARENA_PROMO_COST, areaById } from '@/lib/constants';
import { ymd, addDays, hourLabel, niceDate } from '@/lib/util';

const MEDIA_RE = /^\/(media\/(img|v)|api\/media)\//;

export function arenaSlots(a, date) {
  const booked = new Set();
  Bookings.where((b) => b.arenaId === a.id && b.date === date && b.status !== 'cancelled').forEach((b) => {
    for (let h = 0; h < b.hours; h++) booked.add(b.hour + h);
  });
  const today = ymd();
  const nowH = new Date().getHours();
  const slots = [];
  for (let h = a.open; h < a.close; h++) {
    const past = date < today || (date === today && h <= nowH);
    slots.push({ hour: h, label: hourLabel(h), booked: booked.has(h), past, available: !booked.has(h) && !past });
  }
  return slots;
}

function getArena(id) {
  const a = Arenas.get(id);
  if (!a) fail(404, 'Arena tapılmadı');
  return a;
}

function ownArena(ctx, a) {
  const u = requireUser(ctx);
  if (a.ownerId !== u.id && u.role !== 'admin') fail(403, 'Bu obyekt sizə aid deyil');
  return u;
}

function validateArena(b, partial = false) {
  const out = {};
  const need = (k) => !partial || b[k] !== undefined;
  if (need('name')) { const n = str(b.name, 80); if (n.length < 3) fail(400, 'Obyektin adı ən azı 3 simvol olmalıdır'); out.name = n; }
  if (need('cats')) {
    const cats = (Array.isArray(b.cats) ? b.cats : []).filter((c) => ALL_CATS.some((x) => x.id === c));
    if (!cats.length) fail(400, 'Ən azı bir fəaliyyət növü seçin');
    out.cats = cats.slice(0, 4);
  }
  if (need('area')) { if (!AREAS.some((a) => a.id === b.area && a.lat)) fail(400, 'Ərazini seçin'); out.area = b.area; }
  if (need('address')) out.address = str(b.address, 140);
  if (need('price')) { out.price = int(b.price, 1, 1000, 10); }
  if (need('open')) out.open = int(b.open, 0, 23, 9);
  if (need('close')) out.close = int(b.close, 1, 30, 23);
  if (out.open !== undefined && out.close !== undefined && out.close <= out.open) fail(400, 'Bağlanma saatı açılışdan sonra olmalıdır');
  if (need('description')) out.description = str(b.description, 1200);
  if (need('phone')) out.phone = str(b.phone, 30);
  if (need('services')) out.services = (Array.isArray(b.services) ? b.services : []).filter((s) => SERVICES.includes(s));
  if (need('images')) {
    const imgs = (Array.isArray(b.images) ? b.images : []).map((x) => str(x, 300)).filter((x) => MEDIA_RE.test(x)).slice(0, 10);
    if (!partial && !imgs.length) fail(400, 'Ən azı bir şəkil əlavə edin');
    out.images = imgs;
  }
  if (need('video')) {
    const v = str(b.video, 300);
    if (v && !MEDIA_RE.test(v)) fail(400, 'Video ünvanı düzgün deyil');
    out.video = v || null;
  }
  return out;
}

route('GET', '/arenas', (ctx) => {
  const cat = ctx.query.get('cat');
  let list = Arenas.where((a) => a.approved);
  if (cat && cat !== 'all') list = list.filter((a) => a.cats.includes(cat));
  return { items: list.map(presentArena) };
});

route('POST', '/arenas', async (ctx) => {
  const u = requireRole(ctx, 'business', 'admin');
  const b = await ctx.body();
  const data = validateArena(b);
  const area = areaById(data.area);
  let ownerId = u.id;
  if (u.role === 'admin' && b.ownerId) {
    const o = Users.get(b.ownerId);
    if (o && ['business', 'admin'].includes(o.role)) ownerId = o.id;
  }
  const a = Arenas.create({
    ...data, ownerId, approved: true, featured: false,
    lat: +(area.lat + (Math.random() - 0.5) * 0.012).toFixed(5), lng: +(area.lng + (Math.random() - 0.5) * 0.016).toFixed(5),
  });
  return { arena: presentArena(a) };
});

route('PATCH', '/arenas/:id', async (ctx) => {
  const a = getArena(ctx.params.id);
  const u = ownArena(ctx, a);
  const b = await ctx.body();
  const patch = validateArena(b, true);
  if ((patch.open ?? a.open) >= (patch.close ?? a.close)) fail(400, 'Bağlanma saatı açılışdan sonra olmalıdır');
  if (u.role === 'admin') {
    if (typeof b.featured === 'boolean') patch.featured = b.featured;
    if (typeof b.approved === 'boolean') patch.approved = b.approved;
  }
  if (patch.area && patch.area !== a.area) {
    const area = areaById(patch.area);
    patch.lat = area.lat; patch.lng = area.lng;
  }
  Arenas.update(a.id, patch);
  return { arena: presentArena(Arenas.get(a.id)) };
});

route('DELETE', '/arenas/:id', (ctx) => {
  const a = getArena(ctx.params.id);
  ownArena(ctx, a);
  Bookings.removeWhere((b) => b.arenaId === a.id);
  Reviews.removeWhere((r) => r.arenaId === a.id);
  Arenas.remove(a.id);
  return { ok: true };
});

route('GET', '/arenas/:id/slots', (ctx) => {
  const a = getArena(ctx.params.id);
  const date = ctx.query.get('date') || ymd();
  return { date, slots: arenaSlots(a, date) };
});

route('POST', '/arenas/:id/book', async (ctx) => {
  const u = requireUser(ctx);
  const a = getArena(ctx.params.id);
  const b = await ctx.body();
  const date = str(b.date, 10);
  const today = ymd();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || date > ymd(addDays(new Date(), 30))) fail(400, 'Tarix düzgün deyil (30 gün ərzində)');
  const hours = int(b.hours, 1, 4, 1);
  const hour = int(b.hour, 0, 30, -1);
  if (hour < a.open || hour + hours > a.close) fail(400, 'Seçilmiş saat iş saatlarına uyğun deyil');
  const slots = arenaSlots(a, date);
  for (let h = hour; h < hour + hours; h++) {
    const s = slots.find((x) => x.hour === h);
    if (!s || !s.available) fail(409, `${hourLabel(h)} artıq tutulub — başqa saat seçin`);
  }
  const owner = Users.get(a.ownerId);
  const instant = !owner || owner.role === 'admin';
  const discount = isPremium(u) ? 0.1 : 0;
  const total = Math.round(a.price * hours * (1 - discount) * 100) / 100;
  const booking = Bookings.create({ arenaId: a.id, userId: u.id, date, hour, hours, total, status: instant ? 'confirmed' : 'pending', note: str(b.note, 200) });
  notify(u.id, 'booking', instant
    ? `${a.name}: ${niceDate(date)} ${hourLabel(hour)} rezervasiyan təsdiqləndi ✅`
    : `${a.name}: rezervasiya sorğun göndərildi, təsdiq gözlənilir`, '/kabinet?tab=rezervasiyalar');
  if (!instant) notify(a.ownerId, 'booking', `${a.name} üçün yeni rezervasiya: ${u.name}, ${niceDate(date)} ${hourLabel(hour)}`, '/business/panel?tab=rezervasiyalar');
  return { booking, instant };
});

route('POST', '/arenas/:id/reviews', async (ctx) => {
  const u = requireUser(ctx);
  const a = getArena(ctx.params.id);
  const b = await ctx.body();
  const rating = int(b.rating, 1, 5, 5);
  const text = str(b.text, 600);
  if (text.length < 3) fail(400, 'Rəy mətni çox qısadır');
  const ex = Reviews.where((r) => r.arenaId === a.id && r.userId === u.id)[0];
  if (ex) Reviews.update(ex.id, { rating, text, createdAt: new Date().toISOString() });
  else Reviews.create({ arenaId: a.id, userId: u.id, rating, text });
  if (a.ownerId !== u.id) notify(a.ownerId, 'review', `${a.name} üçün yeni rəy: ${'★'.repeat(rating)}`, `/arenalar/${a.id}`);
  return { ok: true, arena: presentArena(a) };
});

route('POST', '/arenas/:id/promote', (ctx) => {
  const a = getArena(ctx.params.id);
  const u = ownArena(ctx, a);
  if (a.featured) fail(400, 'Obyekt artıq önə çıxarılıb');
  if (u.role !== 'admin') {
    if ((u.coins || 0) < ARENA_PROMO_COST) fail(400, `Kifayət qədər coin yoxdur (${ARENA_PROMO_COST} lazımdır)`);
    addCoins(u.id, -ARENA_PROMO_COST, `Obyekti önə çıxar: ${a.name}`);
  }
  Arenas.update(a.id, { featured: true });
  return { arena: presentArena(a), coins: Users.get(u.id).coins };
});

route('PATCH', '/bookings/:id', async (ctx) => {
  const u = requireUser(ctx);
  const bk = Bookings.get(ctx.params.id);
  if (!bk) fail(404, 'Rezervasiya tapılmadı');
  const a = Arenas.get(bk.arenaId);
  const isOwner = a && (a.ownerId === u.id || u.role === 'admin');
  const isBooker = bk.userId === u.id;
  const { status } = await ctx.body();
  if (!['confirmed', 'cancelled'].includes(status)) fail(400, 'Status düzgün deyil');
  if (status === 'confirmed' && !isOwner) fail(403, 'Yalnız obyekt sahibi təsdiqləyə bilər');
  if (status === 'cancelled' && !isOwner && !isBooker) fail(403, 'İcazə yoxdur');
  if (bk.status === 'cancelled') fail(400, 'Rezervasiya artıq ləğv olunub');
  Bookings.update(bk.id, { status });
  const when = `${niceDate(bk.date)} ${hourLabel(bk.hour)}`;
  if (isOwner && !isBooker) {
    notify(bk.userId, 'booking', status === 'confirmed' ? `${a.name}: ${when} rezervasiyan təsdiqləndi ✅` : `${a.name}: ${when} rezervasiyan ləğv edildi`, '/kabinet?tab=rezervasiyalar');
  } else if (isBooker && a) {
    notify(a.ownerId, 'booking', `${u.name} ${a.name} rezervasiyasını ləğv etdi (${when})`, '/business/panel?tab=rezervasiyalar');
  }
  return { booking: Bookings.get(bk.id) };
});
