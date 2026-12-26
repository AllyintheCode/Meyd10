import { loadDb } from '@/lib/db';
import { Arenas, Tournaments } from '@/models';
import { SITE_URL } from '@/lib/env';

// /sitemap.xml — hər sorğuda bazadan qurulur (build zamanı bazaya ehtiyac olmasın).
export const dynamic = 'force-dynamic';

const PAGES = [
  ['', 'daily', 1], ['/reqibtap', 'hourly', 0.9], ['/arenalar', 'daily', 0.9], ['/turnirler', 'daily', 0.9],
  ['/aktiv-heyat', 'daily', 0.8], ['/reytinq', 'daily', 0.7], ['/business', 'monthly', 0.6], ['/premium', 'monthly', 0.6], ['/elaqe', 'yearly', 0.4],
];

export default async function sitemap() {
  const pages = PAGES.map(([p, changeFrequency, priority]) => ({ url: `${SITE_URL}${p}`, changeFrequency, priority }));
  try {
    await loadDb();
    const arenas = Arenas.where((a) => a.approved).map((a) => ({ url: `${SITE_URL}/arenalar/${a.id}`, changeFrequency: 'weekly', priority: 0.7 }));
    const tournaments = Tournaments.all().map((t) => ({ url: `${SITE_URL}/turnirler/${t.id}`, changeFrequency: 'daily', priority: 0.6 }));
    return [...pages, ...arenas, ...tournaments];
  } catch (e) {
    console.error('[sitemap]', e.message);
    return pages;
  }
}
