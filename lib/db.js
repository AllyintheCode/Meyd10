// Fayl əsaslı verilənlər bazası (data/db.json). Real layihədə Postgres/Mongo ilə əvəz edilə bilər —
// bütün giriş models/index.js vasitəsilə olduğundan dəyişiklik yalnız orada aparılır.
import fs from 'node:fs';
import path from 'node:path';
import { buildSeed, SCHEMA_VERSION } from './seed';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'db.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const G = globalThis;
G.__m10 = G.__m10 || { data: null, mtime: 0 };

function persist(data) {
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

export function db() {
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
    persist(data);
  } else {
    st.mtime = mtime;
  }
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  st.data = data;
  return data;
}

export function save() {
  persist(G.__m10.data);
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
  G.__m10.data = data;
  persist(data);
  return data;
}
