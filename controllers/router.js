// Kiçik API router-i: app/api/[...slug]/route.js bütün sorğuları bura ötürür.
// GET sorğuları kilidsiz oxu ilə, qalanları yazma tranzaksiyasında işləyir (lib/db.js).
import { NextResponse } from 'next/server';
import { currentUserRecord } from '@/lib/auth';
import { transaction, readRequest } from '@/lib/db';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const fail = (status, message) => {
  throw new HttpError(status, message);
};
/** Xəta cavabı qaytarır, amma tranzaksiyanı ləğv etmir — məs. uğursuz giriş cəhdini yadda saxlamaq üçün. */
export const reject = (status, message) => NextResponse.json({ error: message }, { status });

const routes = [];
export function route(method, pattern, handler) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
  routes.push({ method, re, keys, handler });
}

export function requireUser(ctx) {
  if (!ctx.user) fail(401, 'Bu əməliyyat üçün daxil olmalısınız');
  return ctx.user;
}
export function requireRole(ctx, ...roles) {
  const u = requireUser(ctx);
  if (!roles.includes(u.role)) fail(403, 'Bu əməliyyat üçün icazəniz yoxdur');
  return u;
}

export const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
export const int = (v, min, max, def = min) => {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return def;
  return Math.min(max, Math.max(min, n));
};
/** Müştərinin IP ünvanı (Vercel x-real-ip başlığını özü təyin edir). */
export const clientIp = (req) => req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';

export async function dispatch(req, slug = []) {
  const path = '/' + slug.join('/');
  const candidates = routes.filter((r) => r.re.test(path));
  if (!candidates.length) return NextResponse.json({ error: 'Endpoint tapılmadı' }, { status: 404 });
  const r = candidates.find((x) => x.method === req.method);
  if (!r) return NextResponse.json({ error: 'Metod dəstəklənmir' }, { status: 405 });

  const m = r.re.exec(path);
  const params = {};
  try {
    r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
  } catch {
    return NextResponse.json({ error: 'Ünvan düzgün deyil' }, { status: 400 });
  }
  const query = new URL(req.url).searchParams;
  let cached;
  const body = async () => {
    if (cached === undefined) {
      try { cached = await req.json(); } catch { cached = {}; }
    }
    return cached || {};
  };
  // GET təkrar icra oluna bilər (readRequest), ona görə kontekst hər dəfə yenidən qurulur.
  const exec = async () => {
    const ctx = { req, params, query, body, user: await currentUserRecord() };
    const out = await r.handler(ctx);
    return out instanceof Response ? out : NextResponse.json(out ?? { ok: true });
  };
  try {
    return await (req.method === 'GET' ? readRequest(exec) : transaction(exec));
  } catch (e) {
    if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('[api]', req.method, path, e);
    return NextResponse.json({ error: 'Gözlənilməz server xətası' }, { status: 500 });
  }
}
