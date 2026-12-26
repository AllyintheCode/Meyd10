import { SITE_URL } from '@/lib/env';

// /robots.txt — şəxsi və texniki səhifələr axtarış sistemlərində göstərilmir.
export default function robots() {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/kabinet', '/mesajlar', '/business/panel', '/giris', '/qeydiyyat', '/reqibtap/yeni'],
    }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
