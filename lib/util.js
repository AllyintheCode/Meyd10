// Formatlama köməkçiləri (server + client). Locale-dən asılı olmayan, hydration-safe.

export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
export const MONTHS_SHORT = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn', 'İyl', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek'];
export const WEEKDAYS = ['Bazar', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə', 'Şənbə'];
export const WEEKDAYS_SHORT = ['B', 'B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş'];

const pad = (n) => String(n).padStart(2, '0');

export function ymd(d = new Date()) {
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
}

export function addDays(base, n) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

export function parseYmd(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** "Bu gün", "Sabah", "Cümə, 27 dekabr" */
export function niceDate(s) {
  const d = parseYmd(s);
  const today = parseYmd(ymd());
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return 'Bu gün';
  if (diff === 1) return 'Sabah';
  if (diff === -1) return 'Dünən';
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function shortDate(s) {
  const d = typeof s === 'string' && s.length === 10 ? parseYmd(s) : new Date(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function dateTime(iso) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function timeAgo(iso) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'indicə';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} dəq əvvəl`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat əvvəl`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} gün əvvəl`;
  return dateTime(iso);
}

export const hourLabel = (h) => `${pad(h % 24)}:00`;

export function money(v) {
  const n = Number(v) || 0;
  return `${n % 1 === 0 ? n : n.toFixed(2)} ₼`;
}

export function num(v) {
  return String(Math.round(Number(v) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export function cx(...a) {
  return a.filter(Boolean).join(' ');
}

export function winRate(u) {
  const p = (u?.stats?.wins || 0) + (u?.stats?.losses || 0);
  return p ? Math.round(((u.stats.wins || 0) / p) * 100) : 0;
}
