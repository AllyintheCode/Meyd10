// Şəkil/video yükləmə.
//  • Vercel Blob (BLOB_READ_WRITE_TOKEN varsa): brauzer faylı birbaşa Blob-a yükləyir, server yalnız qısamüddətli,
//    növ və ölçü ilə məhdudlaşdırılmış token verir (Vercel funksiyası 4.5 MB-dan böyük sorğu qəbul etmir).
//  • Lokal: multipart sorğu data/uploads qovluğuna yazılır və /api/media/:name ilə Range dəstəyi ilə verilir.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { handleUpload } from '@vercel/blob/client';
import { route, fail, requireUser } from './router';
import { UPLOAD_DIR } from '@/lib/db';
import { BLOB_UPLOADS, ON_VERCEL } from '@/lib/env';
import { Rate } from '@/models';

const TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov',
};
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' };
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;
const DAILY_UPLOADS = 30;

// Hər istifadəçi sutkada ən çox DAILY_UPLOADS fayl yükləyə bilər (yaddaşın doldurulmasına qarşı).
function useQuota(u) {
  const key = `upload:${u.id}`;
  if (Rate.blocked(key, DAILY_UPLOADS)) fail(429, `Gündəlik yükləmə limiti (${DAILY_UPLOADS} fayl) dolub. Sabah yenidən cəhd edin.`);
  Rate.hit(key, 86400000);
}

// Vercel Blob: klient (views/lib/api.js) əvvəlcə bu token-i alır, sonra faylı birbaşa Blob-a göndərir.
async function blobToken(ctx) {
  const u = requireUser(ctx);
  const body = await ctx.body();
  if (body?.type !== 'blob.generate-client-token') fail(400, 'Yanlış yükləmə sorğusu');
  const m = /^uploads\/[a-z0-9-]+\.(jpg|png|webp|gif|mp4|webm|mov)$/.exec(String(body.payload?.pathname || ''));
  if (!m) fail(400, 'Fayl adı düzgün deyil');
  const isVideo = ['mp4', 'webm', 'mov'].includes(m[1]);
  useQuota(u);
  return handleUpload({
    body,
    request: ctx.req,
    onBeforeGenerateToken: async () => ({
      allowedContentTypes: isVideo ? VIDEO_TYPES : IMAGE_TYPES,
      maximumSizeInBytes: isVideo ? MAX_VIDEO : MAX_IMAGE,
      addRandomSuffix: true,
    }),
  });
}

route('POST', '/upload', async (ctx) => {
  if (BLOB_UPLOADS) return blobToken(ctx);
  if (ON_VERCEL) fail(503, 'Fayl yaddaşı qoşulmayıb: Vercel layihəsində Storage → Blob store yaradın və layihəyə qoşun');
  const u = requireUser(ctx);
  let form;
  try { form = await ctx.req.formData(); } catch { fail(400, 'Fayl oxunmadı'); }
  const file = form.get('file');
  if (!file || typeof file === 'string') fail(400, 'Fayl seçilməyib');
  const ext = TYPES[file.type];
  if (!ext) fail(415, 'Yalnız JPG, PNG, WEBP, GIF şəkillər və MP4, WEBM, MOV videolar qəbul olunur');
  const isVideo = file.type.startsWith('video/');
  if (file.size > (isVideo ? MAX_VIDEO : MAX_IMAGE)) fail(413, isVideo ? 'Video 80 MB-dan böyük ola bilməz' : 'Şəkil 8 MB-dan böyük ola bilməz');
  useQuota(u);
  const buf = Buffer.from(await file.arrayBuffer());
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return { url: `/api/media/${name}`, type: isVideo ? 'video' : 'image', size: file.size, name: file.name };
});

route('GET', '/media/:name', (ctx) => {
  const name = path.basename(ctx.params.name);
  if (!/^[a-z0-9-]+\.(jpg|jpeg|png|webp|gif|mp4|webm|mov)$/i.test(name)) fail(404, 'Fayl tapılmadı');
  const file = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(file)) fail(404, 'Fayl tapılmadı');
  const size = fs.statSync(file).size;
  const type = MIME[name.split('.').pop().toLowerCase()];
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' };
  const range = ctx.req.headers.get('range');
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? Number(m[1]) : 0;
    let end = m && m[2] ? Number(m[2]) : size - 1;
    if (m && !m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
    end = Math.min(end, size - 1);
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), {
      status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { headers: { ...headers, 'Content-Length': String(size) } });
});
