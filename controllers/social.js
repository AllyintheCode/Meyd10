import { route, fail, requireUser, str } from './router';
import {
  Users, Messages, Notifications, CoinTx, Reports, Contacts, Listings, Applications, Bookings, Tournaments, Arenas,
  miniUser, addCoins, notify, isPremium, selfUser, presentArena, presentListing, demoActive,
} from '@/models';
import { TASKS, PLANS, catById } from '@/lib/constants';
import { ymd, addDays } from '@/lib/util';

// ───────────── Coin tapşırıqları ─────────────
export function taskStates(u) {
  const today = ymd();
  const done = {
    daily: true,
    profile: !!(u.bio && u.area && u.sports?.length),
    'first-listing': Listings.where((l) => l.userId === u.id).length > 0,
    'first-apply': Applications.where((a) => a.userId === u.id).length > 0,
    'first-booking': Bookings.where((b) => b.userId === u.id).length > 0,
    tournament: Tournaments.all().some((t) => t.participants.some((p) => p.userId === u.id)),
    'first-win': (u.stats?.wins || 0) > 0,
  };
  return TASKS.map((t) => {
    const c = u.claimed?.[t.id];
    const claimed = t.repeat === 'daily' ? !!c && ymd(new Date(c)) === today : !!c;
    return { ...t, reward: t.reward * (isPremium(u) ? 2 : 1), eligible: !!done[t.id], claimed };
  });
}

route('GET', '/coins', (ctx) => {
  const u = requireUser(ctx);
  return { coins: u.coins, tasks: taskStates(u), history: CoinTx.where((x) => x.userId === u.id).slice(-40).reverse() };
});

route('POST', '/coins/claim', async (ctx) => {
  const u = requireUser(ctx);
  const { taskId } = await ctx.body();
  const t = taskStates(u).find((x) => x.id === taskId);
  if (!t) fail(404, 'Tapşırıq tapılmadı');
  if (t.claimed) fail(400, 'Bu mükafat artıq götürülüb');
  if (!t.eligible) fail(400, 'Tapşırıq hələ tamamlanmayıb');
  u.claimed = { ...(u.claimed || {}), [t.id]: new Date().toISOString() };
  addCoins(u.id, t.reward, t.title);
  return { coins: Users.get(u.id).coins, reward: t.reward, tasks: taskStates(u) };
});

// ───────────── Premium ─────────────
route('POST', '/premium', async (ctx) => {
  const u = requireUser(ctx);
  const { plan: planId, method } = await ctx.body();
  const plan = PLANS.find((p) => p.id === planId && p.price > 0);
  if (!plan) fail(400, 'Plan tapılmadı');
  if (method === 'coin') {
    if ((u.coins || 0) < plan.coin) fail(400, `Kifayət qədər coin yoxdur (${plan.coin} lazımdır)`);
    addCoins(u.id, -plan.coin, `${plan.name} üzvlük (30 gün)`);
  } else if (method !== 'card') fail(400, 'Ödəniş üsulunu seçin');
  // Bank ödəniş şlüzü qoşulana qədər kart yalnız demo rejimində simulyasiya olunur.
  else if (!demoActive()) fail(400, 'Kartla ödəniş hələ aktiv deyil — Premium-u coin ilə aktivləşdirin');
  const base = isPremium(u) ? new Date(u.premium.until) : new Date();
  u.premium = { plan: plan.id, until: addDays(base, 30).toISOString(), since: new Date().toISOString() };
  if (plan.id === 'elite') addCoins(u.id, 500, 'Elite aylıq bonus');
  notify(u.id, 'premium', `MEYD10 ${plan.name} aktivdir! ${plan.id === 'elite' ? '+500 bonus coin 🎁' : 'Bütün üstünlüklər açıldı ⚡'}`, '/kabinet');
  return { user: selfUser(Users.get(u.id)) };
});

// ───────────── Mesajlar ─────────────
route('GET', '/messages', (ctx) => {
  const u = requireUser(ctx);
  const map = new Map();
  Messages.where((m) => m.from === u.id || m.to === u.id).forEach((m) => {
    const other = m.from === u.id ? m.to : m.from;
    const c = map.get(other) || { userId: other, last: null, unread: 0 };
    if (!c.last || m.createdAt > c.last.createdAt) c.last = m;
    if (m.to === u.id && !m.read) c.unread += 1;
    map.set(other, c);
  });
  const items = [...map.values()].map((c) => ({ ...c, user: miniUser(c.userId) })).filter((c) => c.user)
    .sort((a, b) => b.last.createdAt.localeCompare(a.last.createdAt));
  return { items };
});

route('GET', '/messages/:userId', (ctx) => {
  const u = requireUser(ctx);
  const other = Number(ctx.params.userId);
  const ou = Users.get(other);
  if (!ou) fail(404, 'İstifadəçi tapılmadı');
  const thread = Messages.where((m) => (m.from === u.id && m.to === other) || (m.from === other && m.to === u.id));
  let changed = false;
  thread.forEach((m) => { if (m.to === u.id && !m.read) { m.read = true; changed = true; } });
  if (changed) Messages.update(thread[0].id, {});
  return { user: { ...miniUser(other), lastSeen: ou.lastSeen }, items: thread.slice(-200) };
});

route('POST', '/messages/:userId', async (ctx) => {
  const u = requireUser(ctx);
  const other = Number(ctx.params.userId);
  if (other === u.id) fail(400, 'Özünə mesaj yaza bilməzsən');
  if (!Users.get(other)) fail(404, 'İstifadəçi tapılmadı');
  const { text } = await ctx.body();
  const t = str(text, 1000);
  if (!t) fail(400, 'Mesaj boşdur');
  const prevUnread = Messages.where((m) => m.from === u.id && m.to === other && !m.read).length;
  const msg = Messages.create({ from: u.id, to: other, text: t, read: false });
  if (!prevUnread) notify(other, 'message', `${u.name} sənə mesaj göndərdi`, `/mesajlar?to=${u.id}`);
  return { message: msg };
});

// ───────────── Bildirişlər ─────────────
route('GET', '/notifications', (ctx) => {
  const u = requireUser(ctx);
  const nowIso = new Date().toISOString();
  if (!u.lastSeen || Date.now() - new Date(u.lastSeen).getTime() > 60000) Users.update(u.id, { lastSeen: nowIso });
  const all = Notifications.where((n) => n.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    items: all.slice(0, 30),
    unread: all.filter((n) => !n.read).length,
    unreadMessages: Messages.where((m) => m.to === u.id && !m.read).length,
    coins: u.coins,
  };
});

route('POST', '/notifications/read', async (ctx) => {
  const u = requireUser(ctx);
  const { id } = await ctx.body();
  const list = Notifications.where((n) => n.userId === u.id && (!id || n.id === Number(id)));
  list.forEach((n) => { n.read = true; });
  if (list.length) Notifications.update(list[0].id, {});
  return { ok: true };
});

// ───────────── Şikayət və əlaqə ─────────────
route('POST', '/reports', async (ctx) => {
  const u = requireUser(ctx);
  const b = await ctx.body();
  if (!['user', 'listing', 'arena'].includes(b.targetType)) fail(400, 'Hədəf düzgün deyil');
  const reason = str(b.reason, 500);
  if (reason.length < 5) fail(400, 'Səbəbi ətraflı yazın');
  Reports.create({ reporterId: u.id, targetType: b.targetType, targetId: Number(b.targetId), reason, status: 'open' });
  Users.all().filter((x) => x.role === 'admin').forEach((a) => notify(a.id, 'report', `Yeni şikayət: ${reason.slice(0, 60)}`, '/admin/sikayetler'));
  return { ok: true };
});

route('POST', '/contact', async (ctx) => {
  const b = await ctx.body();
  const name = str(b.name, 80);
  const email = str(b.email, 120);
  const message = str(b.message, 2000);
  if (name.length < 2) fail(400, 'Adınızı yazın');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail(400, 'E-mail düzgün deyil');
  if (message.length < 10) fail(400, 'Mesaj ən azı 10 simvol olmalıdır');
  Contacts.create({ name, email, subject: str(b.subject, 80) || 'Ümumi sual', message, handled: false });
  return { ok: true };
});

// ───────────── Qlobal axtarış ─────────────
route('GET', '/search', (ctx) => {
  const q = str(ctx.query.get('q'), 60).toLocaleLowerCase('az');
  if (q.length < 2) return { listings: [], arenas: [], tournaments: [], users: [] };
  const has = (s) => String(s || '').toLocaleLowerCase('az').includes(q);
  const today = ymd();
  return {
    listings: Listings.where((l) => l.status !== 'finished' && l.date >= today && (has(l.title) || has(catById(l.cat).name))).slice(0, 5)
      .map((l) => { const p = presentListing(l); return { id: p.id, title: p.title, sub: `${p.catName} · ${p.areaName}`, emoji: p.catEmoji, href: `/reqibtap/${p.id}` }; }),
    arenas: Arenas.where((a) => has(a.name) || a.cats.some((c) => has(catById(c).name))).slice(0, 4)
      .map((a) => { const p = presentArena(a); return { id: p.id, title: p.name, sub: `${p.areaName} · ${p.price} ₼/saat`, img: p.cover, href: `/arenalar/${p.id}` }; }),
    tournaments: Tournaments.where((t) => has(t.name)).slice(0, 4)
      .map((t) => ({ id: t.id, title: t.name, sub: t.prize, img: t.image, href: `/turnirler/${t.id}` })),
    users: Users.where((u) => u.role !== 'admin' && !u.banned && has(u.name)).slice(0, 5)
      .map((u) => ({ id: u.id, title: u.name, sub: `${u.stats.rating} xal`, avatar: u.avatar, href: `/profil/${u.id}` })),
  };
});
