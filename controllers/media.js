// Şəkil/video yükləmə və Range dəstəkli video yayımı.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { route, fail, requireUser } from './router';
import { UPLOAD_DIR } from '@/lib/db';

const TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov',
};
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' };
const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;

route('POST', '/upload', async (ctx) => {
  requireUser(ctx);
  let form;
  try { form = await ctx.req.formData(); } catch { fail(400, 'Fayl oxunmadı'); }
  const file = form.get('file');
  if (!file || typeof file === 'string') fail(400, 'Fayl seçilməyib');
  const ext = TYPES[file.type];
  if (!ext) fail(415, 'Yalnız JPG, PNG, WEBP, GIF şəkillər və MP4, WEBM, MOV videolar qəbul olunur');
  const isVideo = file.type.startsWith('video/');
  if (file.size > (isVideo ? MAX_VIDEO : MAX_IMAGE)) fail(413, isVideo ? 'Video 80 MB-dan böyük ola bilməz' : 'Şəkil 8 MB-dan böyük ola bilməz');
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
