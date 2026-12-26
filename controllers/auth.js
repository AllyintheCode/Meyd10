import { route, fail, requireUser, str } from './router';
import { hashPassword, verifyPassword, createSession, destroySession } from '@/lib/auth';
import { Users, selfUser, addCoins, notify } from '@/models';
import { ALL_CATS, AREAS, LEVELS, CITIES } from '@/lib/constants';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const validSports = (arr) => (Array.isArray(arr) ? arr.filter((s) => ALL_CATS.some((c) => c.id === s)).slice(0, 8) : []);
const validArea = (a) => (AREAS.some((x) => x.id === a) ? a : 'nesimi');

route('POST', '/auth/register', async (ctx) => {
  const b = await ctx.body();
  const name = str(b.name, 60);
  const email = str(b.email, 120).toLowerCase();
  const password = String(b.password || '');
  if (name.length < 2) fail(400, 'Ad ən azı 2 simvol olmalıdır');
  if (!EMAIL_RE.test(email)) fail(400, 'E-mail ünvanı düzgün deyil');
  if (password.length < 6) fail(400, 'Şifrə ən azı 6 simvol olmalıdır');
  if (Users.byEmail(email)) fail(409, 'Bu e-mail ilə artıq hesab var');

  const role = b.role === 'business' ? 'business' : 'user';
  const u = Users.create({
    name, email, password: hashPassword(password), role, phone: str(b.phone, 30), city: CITIES.includes(b.city) ? b.city : 'Bakı',
    area: validArea(b.area), bio: '', sports: validSports(b.sports), level: LEVELS.includes(b.level) ? b.level : 'Həvəskar',
    coins: 0, premium: null, stats: { played: 0, wins: 0, losses: 0, rating: 1000 }, claimed: {}, coach: null, banned: false,
    avatar: null, lastSeen: new Date().toISOString(),
  });
  u.refCode = `M10-${String(u.id).padStart(4, '0')}`;
  addCoins(u.id, 100, 'Qeydiyyat bonusu');
  notify(u.id, 'coin', 'MEYD10-a xoş gəldin! Hesabına 100 bonus coin əlavə olundu 🎉', '/kabinet?tab=coin');

  const inviter = b.ref ? Users.byRef(b.ref) : null;
  if (inviter && inviter.id !== u.id) {
    addCoins(inviter.id, 75, `Dost dəvəti: ${u.name}`);
    addCoins(u.id, 25, 'Dəvət kodu bonusu');
    notify(inviter.id, 'coin', `${u.name} sənin dəvət kodunla qoşuldu: +75 coin`, '/kabinet?tab=coin');
  }
  createSession(u.id);
  return { user: selfUser(u) };
});

route('POST', '/auth/login', async (ctx) => {
  const b = await ctx.body();
  const u = Users.byEmail(b.email);
  if (!u || !verifyPassword(b.password || '', u.password)) fail(401, 'E-mail və ya şifrə yanlışdır');
  if (u.banned) fail(403, 'Hesabınız moderasiya tərəfindən bloklanıb');
  u.lastSeen = new Date().toISOString();
  createSession(u.id);
  return { user: selfUser(u) };
});

route('POST', '/auth/logout', () => {
  destroySession();
  return { ok: true };
});

route('GET', '/auth/me', (ctx) => ({ user: selfUser(ctx.user) }));

route('PATCH', '/me', async (ctx) => {
  const u = requireUser(ctx);
  const b = await ctx.body();
  const patch = {};
  if (b.name !== undefined) {
    const n = str(b.name, 60);
    if (n.length < 2) fail(400, 'Ad ən azı 2 simvol olmalıdır');
    patch.name = n;
  }
  if (b.bio !== undefined) patch.bio = str(b.bio, 400);
  if (b.phone !== undefined) patch.phone = str(b.phone, 30);
  if (b.area !== undefined) patch.area = validArea(b.area);
  if (b.city !== undefined && CITIES.includes(b.city)) patch.city = b.city;
  if (b.level !== undefined && LEVELS.includes(b.level)) patch.level = b.level;
  if (b.sports !== undefined) patch.sports = validSports(b.sports);
  if (b.avatar !== undefined) {
    const a = str(b.avatar, 300);
    if (a && !/^\/(media\/img|api\/media)\//.test(a)) fail(400, 'Şəkil ünvanı düzgün deyil');
    patch.avatar = a || null;
  }
  Users.update(u.id, patch);
  return { user: selfUser(Users.get(u.id)) };
});

route('POST', '/me/password', async (ctx) => {
  const u = requireUser(ctx);
  const b = await ctx.body();
  if (!verifyPassword(b.current || '', u.password)) fail(400, 'Cari şifrə yanlışdır');
  if (String(b.next || '').length < 6) fail(400, 'Yeni şifrə ən azı 6 simvol olmalıdır');
  Users.update(u.id, { password: hashPassword(b.next) });
  return { ok: true };
});
