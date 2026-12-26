import { route, fail, requireRole, int, str } from './router';
import {
  Users, Listings, Applications, Reports, Contacts, Bookings, Messages, Notifications, Home, HOME_IMG_RE, HOME_VID_RE, addCoins, notify, selfUser,
  isDemoData,
} from '@/models';
import { db, resetDb } from '@/lib/db';
import { addDays } from '@/lib/util';
import { CATEGORIES, TILE_SIZES } from '@/lib/constants';

route('PATCH', '/admin/users/:id', async (ctx) => {
  const me = requireRole(ctx, 'admin');
  const u = Users.get(ctx.params.id);
  if (!u) fail(404, 'İstifadəçi tapılmadı');
  const b = await ctx.body();
  if (u.id === me.id && (b.role || b.banned)) fail(400, 'Öz hesabınızın rolunu dəyişə və ya bloklaya bilməzsiniz');
  if (b.role && ['user', 'business', 'admin'].includes(b.role)) u.role = b.role;
  if (typeof b.banned === 'boolean') {
    u.banned = b.banned;
    if (b.banned) db().sessions = db().sessions.filter((s) => s.userId !== u.id);
  }
  if (b.coinsDelta) {
    const d = int(b.coinsDelta, -100000, 100000, 0);
    if (d) {
      addCoins(u.id, d, d > 0 ? 'Admin bonusu' : 'Admin düzəlişi');
      notify(u.id, 'coin', d > 0 ? `Administrasiya sənə ${d} coin hədiyyə etdi 🎁` : `Balansına ${d} coin düzəlişi edildi`, '/kabinet?tab=coin');
    }
  }
  if (b.premium !== undefined) {
    u.premium = ['pro', 'elite'].includes(b.premium) ? { plan: b.premium, until: addDays(new Date(), 30).toISOString(), since: new Date().toISOString() } : null;
  }
  Users.update(u.id, {});
  return { user: selfUser(u) };
});

route('DELETE', '/admin/users/:id', (ctx) => {
  const me = requireRole(ctx, 'admin');
  const u = Users.get(ctx.params.id);
  if (!u) fail(404, 'İstifadəçi tapılmadı');
  if (u.id === me.id) fail(400, 'Öz hesabınızı silə bilməzsiniz');
  const myListings = Listings.where((l) => l.userId === u.id).map((l) => l.id);
  Applications.removeWhere((a) => a.userId === u.id || myListings.includes(a.listingId));
  Listings.removeWhere((l) => l.userId === u.id);
  Listings.all().forEach((l) => { l.participants = l.participants.filter((id) => id !== u.id); });
  Bookings.removeWhere((b) => b.userId === u.id);
  Messages.removeWhere((m) => m.from === u.id || m.to === u.id);
  Notifications.removeWhere((n) => n.userId === u.id);
  db().sessions = db().sessions.filter((s) => s.userId !== u.id);
  Users.remove(u.id);
  return { ok: true };
});

route('PATCH', '/admin/reports/:id', async (ctx) => {
  requireRole(ctx, 'admin');
  const r = Reports.get(ctx.params.id);
  if (!r) fail(404, 'Şikayət tapılmadı');
  const { status } = await ctx.body();
  if (!['open', 'resolved', 'rejected'].includes(status)) fail(400, 'Status düzgün deyil');
  Reports.update(r.id, { status, handledAt: new Date().toISOString() });
  if (status !== 'open') notify(r.reporterId, 'report', status === 'resolved' ? 'Şikayətin araşdırıldı və tədbir görüldü. Təşəkkürlər!' : 'Şikayətin araşdırıldı, qayda pozuntusu aşkarlanmadı.', null);
  return { report: Reports.get(r.id) };
});

route('PATCH', '/admin/contacts/:id', async (ctx) => {
  requireRole(ctx, 'admin');
  const c = Contacts.get(ctx.params.id);
  if (!c) fail(404, 'Mesaj tapılmadı');
  const { handled } = await ctx.body();
  Contacts.update(c.id, { handled: !!handled });
  return { contact: Contacts.get(c.id) };
});

route('DELETE', '/admin/contacts/:id', (ctx) => {
  requireRole(ctx, 'admin');
  if (!Contacts.remove(ctx.params.id)) fail(404, 'Mesaj tapılmadı');
  return { ok: true };
});

// ───────────── Ana səhifə ayarları ─────────────
route('PATCH', '/admin/home/sections', async (ctx) => {
  requireRole(ctx, 'admin');
  const { sections } = await ctx.body();
  if (!sections || typeof sections !== 'object') fail(400, 'Bölmə məlumatı göndərilməyib');
  return { home: Home.setSections(sections) };
});

// Bütün siyahını (sıra ilə) əvəz edir — sıralama, gizlətmə, ölçü və redaktə eyni endpoint-dən keçir.
route('PUT', '/admin/home/categories', async (ctx) => {
  requireRole(ctx, 'admin');
  const { categories } = await ctx.body();
  if (!Array.isArray(categories) || !categories.length) fail(400, 'Kateqoriya siyahısı boşdur');
  const seen = new Set();
  const list = categories.slice(0, CATEGORIES.length).map((o) => {
    const base = CATEGORIES.find((c) => c.id === o?.id);
    if (!base) fail(400, 'Naməlum kateqoriya');
    if (seen.has(base.id)) fail(400, `«${base.name}» siyahıda təkrarlanır`);
    seen.add(base.id);
    const name = str(o.name, 40);
    if (name.length < 2) fail(400, `«${base.name}» üçün ad ən azı 2 simvol olmalıdır`);
    const emoji = Array.from(str(o.emoji, 40)).slice(0, 8).join('') || base.emoji;
    const img = str(o.img, 300);
    if (!HOME_IMG_RE.test(img)) fail(400, `«${name}» üçün şəkil seçin`);
    const video = str(o.video, 300);
    if (video && !HOME_VID_RE.test(video)) fail(400, `«${name}» üçün video ünvanı yanlışdır`);
    const size = TILE_SIZES.some((s) => s.id === o.size) ? o.size : 'normal';
    return { id: base.id, name, emoji, img, video, size, visible: o.visible !== false };
  });
  return { home: Home.setCategories(list) };
});

route('DELETE', '/admin/home/categories', (ctx) => {
  requireRole(ctx, 'admin');
  return { home: Home.resetCategories() };
});

route('GET', '/admin/export', (ctx) => {
  requireRole(ctx, 'admin');
  const d = db();
  const safe = { ...d, sessions: undefined, users: d.users.map(({ password, ...u }) => u) };
  return new Response(JSON.stringify(safe, null, 2), {
    headers: { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="meyd10-export-${Date.now()}.json"` },
  });
});

route('POST', '/admin/reset', (ctx) => {
  requireRole(ctx, 'admin');
  // Yalnız demo məlumat sıfırlana bilər (DEMO_MODE=0 olduqda demo → təmiz baza keçidi). Real məlumat qorunur.
  if (!isDemoData()) fail(403, 'Real məlumatlar sıfırlana bilməz — bu əməliyyat yalnız demo məlumatlar üçündür');
  resetDb();
  return { ok: true };
});
