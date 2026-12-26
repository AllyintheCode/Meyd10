// Verilənlər bazası qatı. Bütün giriş models/index.js vasitəsilədir: db(), save(), nextId().
//
// İki rejim:
//  • Fayl — lokal inkişaf (DATABASE_URL yoxdursa): məlumat data/db.json faylındadır.
//  • Postgres — Vercel/production (DATABASE_URL və ya POSTGRES_URL): bütün sənəd m10_store cədvəlində
//    bir sətirdə JSON kimi saxlanılır.
//      oxu  — səhifə əvvəlcə await loadDb() çağırır; yalnız "rev" yoxlanılır, sənəd dəyişibsə yenidən yüklənir.
//      yazı — API sorğusu transaction() daxilində işləyir: sətir SELECT … FOR UPDATE ilə kilidlənir, sorğu sənədin
//             öz nüsxəsində işləyir və dəyişiklik varsa bir UPDATE ilə yazılır. Xəta olarsa heç nə yazılmır.
import fs from 'node:fs';
import path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { cache } from 'react';
import pg from 'pg';
import { attachDatabasePool } from '@vercel/functions';
import { buildSeed, SCHEMA_VERSION } from './seed';

const PG_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
export const USE_PG = !!PG_URL;
const TABLE = 'm10_store';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'db.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const G = globalThis;
G.__m10 = G.__m10 || { data: null, mtime: 0, text: null, rev: null };
// Sorğu konteksti { data, dirty, readOnly }: tranzaksiya daxilində db() bu nüsxəni qaytarır.
const scope = G.__m10scope || (G.__m10scope = new AsyncLocalStorage());

// ───────────── Fayl rejimi ─────────────
function persistFile(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const json = JSON.stringify(data);
  for (let i = 0; i < 3; i++) {
    try {
      fs.writeFileSync(FILE, json);
      G.__m10.mtime = fs.statSync(FILE).mtimeMs;
      return;
    } catch (e) {
      if (i === 2) throw e;
    }
  }
}

function fileDb() {
  // Vercel-in fayl sistemi yalnız oxunur: anlaşılmaz EROFS əvəzinə nə etmək lazım olduğunu deyirik.
  if (process.env.VERCEL) {
    throw new Error('[db] DATABASE_URL tapılmadı. Vercel → Storage → Neon Postgres yaradıb bu layihəyə qoşun, sonra Redeploy edin.');
  }
  const st = G.__m10;
  let mtime = 0;
  try { mtime = fs.statSync(FILE).mtimeMs; } catch {}
  if (st.data && mtime && mtime === st.mtime) return st.data;
  let data = null;
  if (mtime) {
    try { data = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { data = null; }
  }
  if (!data || data.version !== SCHEMA_VERSION) {
    data = buildSeed();
    persistFile(data);
  } else {
    st.mtime = mtime;
  }
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  st.data = data;
  return data;
}

// ───────────── Postgres rejimi ─────────────
function pool() {
  if (!G.__m10pool) {
    const p = new pg.Pool({
      connectionString: PG_URL,
      max: Number(process.env.PG_POOL_MAX) || 5,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 10000,
    });
    p.on('error', (e) => console.error('[db] pool:', e.message));
    // Vercel Fluid compute: funksiya dayanmazdan əvvəl boş bağlantılar düzgün bağlansın.
    if (process.env.VERCEL) attachDatabasePool(p);
    G.__m10pool = p;
  }
  return G.__m10pool;
}

function parse(text) {
  const d = JSON.parse(text);
  if (d.version !== SCHEMA_VERSION) {
    // Production-da məlumat heç vaxt avtomatik silinmir — sxem dəyişəndə miqrasiya yazılmalıdır.
    console.warn(`[db] Saxlanılan sxem v${d.version}, kod v${SCHEMA_VERSION} gözləyir — məlumat olduğu kimi istifadə olunur.`);
  }
  return d;
}

function ensureReady() {
  if (!G.__m10ready) {
    G.__m10ready = (async () => {
      const p = pool();
      await p.query(`CREATE TABLE IF NOT EXISTS ${TABLE} (
        id integer PRIMARY KEY,
        rev bigint NOT NULL,
        data text NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
      const { rowCount } = await p.query(`SELECT 1 FROM ${TABLE} WHERE id = 1`);
      if (!rowCount) {
        // İlk işə salınma: ilkin məlumat (paralel instansiyalardan yalnız biri yazır).
        await p.query(`INSERT INTO ${TABLE} (id, rev, data) VALUES (1, 1, $1) ON CONFLICT (id) DO NOTHING`, [JSON.stringify(buildSeed())]);
      }
    })().catch((e) => {
      G.__m10ready = null;
      throw e;
    });
  }
  return G.__m10ready;
}

// Keşdəki rev ilə eynidirsə sənədin özü göndərilmir (şəbəkə trafikinə qənaət).
const SELECT_DOC = `SELECT rev, CASE WHEN rev = $1 THEN NULL ELSE data END AS data FROM ${TABLE} WHERE id = 1`;

async function refresh() {
  await ensureReady();
  const st = G.__m10;
  const { rows } = await pool().query(SELECT_DOC, [st.rev ?? -1]);
  if (!rows.length) {
    G.__m10ready = null;
    throw new Error('[db] m10_store sətri tapılmadı');
  }
  if (rows[0].data !== null) {
    st.data = parse(rows[0].data);
    st.text = rows[0].data;
    st.rev = Number(rows[0].rev);
  }
}

// ───────────── İctimai API ─────────────

/** Səhifə, layout və generateMetadata-nın əvvəlində çağırın. Bir sorğu daxilində bir dəfə işləyir. */
export const loadDb = cache(async () => {
  if (!USE_PG) { fileDb(); return; }
  if (scope.getStore()) return;
  await refresh();
});

/** Yazma sorğusu: sətri kilidləyir, fn-i sənədin nüsxəsi üzərində işlədir, dəyişiklik varsa yazır. Xəta — heç nə yazılmır. */
export async function transaction(fn) {
  if (!USE_PG) { fileDb(); return fn(); }
  await ensureReady();
  const st = G.__m10;
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(`${SELECT_DOC} FOR UPDATE`, [st.rev ?? -1]);
    if (!rows.length) throw new Error('[db] m10_store sətri tapılmadı');
    const rev = Number(rows[0].rev);
    const fresh = rows[0].data !== null;
    const base = fresh ? rows[0].data : st.text;
    const ctx = { data: parse(base), dirty: false, readOnly: false };
    const out = await scope.run(ctx, fn);
    const next = JSON.stringify(ctx.data);
    const changed = next !== base;
    if (changed) {
      await client.query(`UPDATE ${TABLE} SET data = $1, rev = $2, updated_at = now() WHERE id = 1`, [next, rev + 1]);
    }
    await client.query('COMMIT');
    const newRev = changed ? rev + 1 : rev;
    if ((changed || fresh) && (st.rev === null || newRev >= st.rev)) {
      st.data = ctx.data;
      st.text = next;
      st.rev = newRev;
    }
    return out;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** GET sorğusu: kilidsiz oxu. İşləyici nəyisə yazarsa (save()), sorğu tranzaksiya daxilində təkrar icra olunur. */
export async function readRequest(fn) {
  if (!USE_PG) { fileDb(); return fn(); }
  await refresh();
  const st = G.__m10;
  const shared = st.data;
  const ctx = { data: shared, dirty: false, readOnly: true };
  const out = await scope.run(ctx, fn);
  if (!ctx.dirty) return out;
  // İşləyici paylaşılan keşi dəyişdi: o dəyişikliklər atılır (keş bazadakı mətnlə bərpa olunur),
  // sorğu isə kilidli tranzaksiyada təkrar icra olunur — yazı yalnız orada baş verir.
  if (st.data === shared && st.text) st.data = parse(st.text);
  return transaction(fn);
}

export function db() {
  if (!USE_PG) return fileDb();
  const s = scope.getStore();
  if (s) return s.data;
  if (!G.__m10.data) throw new Error('[db] Məlumat yüklənməyib: əvvəlcə await loadDb() çağırın');
  return G.__m10.data;
}

export function save() {
  if (!USE_PG) { persistFile(G.__m10.data); return; }
  const s = scope.getStore();
  if (s) s.dirty = true;
  else console.warn('[db] save() sorğu kontekstindən kənarda çağırıldı — dəyişiklik yazılmadı');
}

export function nextId(col) {
  const d = db();
  d.seq = d.seq || {};
  if (!d.seq[col]) d.seq[col] = (d[col] || []).reduce((m, x) => Math.max(m, x.id || 0), 0);
  d.seq[col] += 1;
  return d.seq[col];
}

export function resetDb() {
  const data = buildSeed();
  if (USE_PG) {
    const s = scope.getStore();
    if (!s || s.readOnly) throw new Error('[db] resetDb() yalnız yazma tranzaksiyasında çağırıla bilər');
    s.data = data;
    s.dirty = true;
    return data;
  }
  G.__m10.data = data;
  persistFile(data);
  return data;
}
