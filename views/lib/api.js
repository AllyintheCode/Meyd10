// Client tərəfli API köməkçisi.
export async function api(path, { method = 'GET', body, form } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: form || (body !== undefined ? JSON.stringify(body) : undefined),
    cache: 'no-store',
  });
  let data = {};
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    const e = new Error(data.error || 'Xəta baş verdi, yenidən cəhd edin');
    e.status = res.status;
    throw e;
  }
  return data;
}

const EXT = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov',
};
const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;

// Server (app/layout.js) Vercel Blob qoşulanda <html data-upload="blob"> yazır.
const blobMode = () => typeof document !== 'undefined' && document.documentElement.dataset.upload === 'blob';

// Fayl yükləyir və { url, type: 'image' | 'video', size, name } qaytarır.
export async function upload(file, onProgress) {
  return blobMode() ? uploadToBlob(file, onProgress) : uploadToServer(file, onProgress);
}

// Vercel: fayl brauzerdən birbaşa Blob-a gedir (funksiyanın 4.5 MB limiti keçilmir), server yalnız token verir.
async function uploadToBlob(file, onProgress) {
  const ext = EXT[file.type];
  if (!ext) throw new Error('Yalnız JPG, PNG, WEBP, GIF şəkillər və MP4, WEBM, MOV videolar qəbul olunur');
  const kind = file.type.startsWith('video/') ? 'video' : 'image';
  if (file.size > (kind === 'video' ? MAX_VIDEO : MAX_IMAGE)) {
    throw new Error(kind === 'video' ? 'Video 80 MB-dan böyük ola bilməz' : 'Şəkil 8 MB-dan böyük ola bilməz');
  }
  const pathname = `uploads/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const multipart = file.size > MAX_IMAGE;
  // Token-i özümüz alırıq ki, serverin Azərbaycan dilindəki xəta mesajı (limit, giriş və s.) itməsin.
  const { clientToken } = await api('/upload', {
    method: 'POST',
    body: { type: 'blob.generate-client-token', payload: { pathname, clientPayload: kind, multipart } },
  });
  const { put } = await import('@vercel/blob/client');
  // Progress stream-dən asinxron gəlir: yükləmə bitəndən sonra gələn gecikmiş hadisə UI-ni "100%"-də saxlamasın.
  let done = false;
  try {
    const blob = await put(pathname, file, {
      access: 'public',
      token: clientToken,
      contentType: file.type,
      multipart,
      onUploadProgress: onProgress ? (e) => { if (!done) onProgress(Math.round(e.percentage)); } : undefined,
    });
    return { url: blob.url, type: kind, size: file.size, name: file.name };
  } catch (e) {
    console.error('[upload]', e);
    throw new Error('Yükləmə alınmadı, yenidən cəhd edin');
  } finally {
    done = true;
  }
}

// Lokal: multipart sorğu serverə gedir (data/uploads).
function uploadToServer(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const fd = new FormData();
    fd.append('file', file);
    xhr.open('POST', '/api/upload');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.error || 'Yükləmə alınmadı'));
    };
    xhr.onerror = () => reject(new Error('Şəbəkə xətası'));
    xhr.send(fd);
  });
}
