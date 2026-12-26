import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { db, save, loadDb } from './db';

export const COOKIE = 'm10_sid';
const TTL_DAYS = 30;
// Vercel həmişə HTTPS üzərindən işləyir; başqa HTTPS hostinqdə COOKIE_SECURE=1 qoyun.
const SECURE = process.env.COOKIE_SECURE === '1' || process.env.VERCEL === '1';
const cookieOpts = (maxAge) => ({ httpOnly: true, sameSite: 'lax', path: '/', maxAge, secure: SECURE });

export function hashPassword(p) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(p), salt, 32).toString('hex');
  return `${salt}:${h}`;
}

export function verifyPassword(p, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, h] = stored.split(':');
  const a = crypto.scryptSync(String(p), salt, 32);
  const b = Buffer.from(h, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const d = db();
  const expires = Date.now() + TTL_DAYS * 86400000;
  d.sessions = (d.sessions || []).filter((s) => s.expires > Date.now());
  d.sessions.push({ hash: sha(token), userId, expires });
  save();
  (await cookies()).set(COOKIE, token, cookieOpts(TTL_DAYS * 86400));
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const d = db();
    const h = sha(token);
    d.sessions = (d.sessions || []).filter((s) => s.hash !== h);
    save();
  }
  jar.set(COOKIE, '', cookieOpts(0));
}

/** Cari istifadəçinin tam DB obyektini qaytarır (və ya null). Sessiya cookie-si varsa məlumatı yükləyir. */
export async function currentUserRecord() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  await loadDb();
  const d = db();
  const h = sha(token);
  const s = (d.sessions || []).find((x) => x.hash === h && x.expires > Date.now());
  if (!s) return null;
  const u = d.users.find((x) => x.id === s.userId);
  if (!u || u.banned) return null;
  return u;
}
