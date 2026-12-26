// Server tərəfli mühit ayarları — yalnız serverdə import edin, client komponentlərə prop kimi ötürün.
// Bütün dəyişənlərin izahı: .env.example
const off = (v) => ['0', 'false', 'no', 'off'].includes(String(v ?? '').trim().toLowerCase());

/** Demo rejimi (standart: açıq). DEMO_MODE=0 — demo məlumatsız, real istifadə üçün təmiz başlanğıc. */
export const DEMO_ENV = !off(process.env.DEMO_MODE);

/** Vercel Blob qoşulubsa fayllar brauzerdən birbaşa Blob-a yüklənir (Vercel funksiyası 4.5 MB-dan böyük sorğu qəbul etmir). */
export const BLOB_UPLOADS = !!process.env.BLOB_READ_WRITE_TOKEN;

export const ON_VERCEL = process.env.VERCEL === '1';

/** Saytın ictimai ünvanı (metadataBase, sitemap). Vercel-də avtomatik təyin olunur. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  || 'http://localhost:3000'
).replace(/\/+$/, '');
