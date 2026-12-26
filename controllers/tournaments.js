import { route, fail, requireUser, requireRole, str, int } from './router';
import { Tournaments, Users, presentTournament, notify, addCoins } from '@/models';
import { ALL_CATS, AREAS } from '@/lib/constants';

const MEDIA_RE = /^\/(media\/img|api\/media)\//;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getT(id) {
  const t = Tournaments.get(id);
  if (!t) fail(404, 'Turnir tapılmadı');
  return t;
}

const nextPow2 = (n) => { let p = 2; while (p < n) p *= 2; return p; };

function advance(rounds, r, i, winner) {
  if (r + 1 >= rounds.length) return;
  const next = rounds[r + 1][i >> 1];
  if (i % 2 === 0) next.a = winner; else next.b = winner;
}

export function buildBracket(participants) {
  const ids = participants.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const size = nextPow2(ids.length);
  while (ids.length < size) ids.push(null);
  const rounds = [[]];
  for (let i = 0; i < size / 2; i++) rounds[0].push({ a: ids[i], b: ids[size - 1 - i], winner: null, score: '' });
  for (let n = size / 4; n >= 1; n /= 2) rounds.push(Array.from({ length: n }, () => ({ a: null, b: null, winner: null, score: '' })));
  rounds[0].forEach((m, i) => {
    const solo = m.a && !m.b ? m.a : !m.a && m.b ? m.b : null;
    if (solo) { m.winner = solo; m.score = 'bye'; advance(rounds, 0, i, solo); }
  });
  return rounds;
}

function validateT(b, partial = false) {
  const out = {};
  const need = (k) => !partial || b[k] !== undefined;
  if (need('name')) { const n = str(b.name, 90); if (n.length < 4) fail(400, 'Turnirin adı çox qısadır'); out.name = n; }
  if (need('cat')) { if (!ALL_CATS.some((c) => c.id === b.cat)) fail(400, 'Kateqoriyanı seçin'); out.cat = b.cat; }
  if (need('mode')) out.mode = b.mode === 'team' ? 'team' : 'solo';
  if (need('size')) out.size = [4, 8, 16, 32].includes(Number(b.size)) ? Number(b.size) : 8;
  if (need('startDate')) { if (!DATE_RE.test(b.startDate || '')) fail(400, 'Başlama tarixini seçin'); out.startDate = b.startDate; }
  if (need('endDate')) out.endDate = DATE_RE.test(b.endDate || '') ? b.endDate : (out.startDate || b.startDate);
  if (need('prize')) out.prize = str(b.prize, 60) || 'Kubok';
  if (need('entryFee')) out.entryFee = int(b.entryFee, 0, 1000, 0);
  if (need('image')) { const i = str(b.image, 300); if (!MEDIA_RE.test(i)) fail(400, 'Turnir şəkli seçin'); out.image = i; }
  if (need('area')) out.area = AREAS.some((a) => a.id === b.area) ? b.area : 'nesimi';
  if (need('venue')) out.venue = str(b.venue, 90);
  if (need('description')) out.description = str(b.description, 1500);
  if (need('rules')) {
    const r = Array.isArray(b.rules) ? b.rules : String(b.rules || '').split('\n');
    out.rules = r.map((x) => str(x, 160)).filter(Boolean).slice(0, 12);
  }
  return out;
}

route('GET', '/tournaments', (ctx) => ({ items: Tournaments.all().map((t) => presentTournament(t, ctx.user?.id)) }));

route('POST', '/tournaments', async (ctx) => {
  const u = requireRole(ctx, 'admin');
  const data = validateT(await ctx.body());
  const t = Tournaments.create({ ...data, status: 'upcoming', participants: [], rounds: [], winnerId: null, organizerId: u.id });
  return { tournament: presentTournament(t) };
});

route('PATCH', '/tournaments/:id', async (ctx) => {
  requireRole(ctx, 'admin');
  const t = getT(ctx.params.id);
  const b = await ctx.body();
  const patch = validateT(b, true);
  if (b.status && ['upcoming', 'active', 'finished'].includes(b.status)) patch.status = b.status;
  if (patch.size && patch.size < t.participants.length) fail(400, 'Ölçü iştirakçı sayından az ola bilməz');
  Tournaments.update(t.id, patch);
  return { tournament: presentTournament(Tournaments.get(t.id)) };
});

route('DELETE', '/tournaments/:id', (ctx) => {
  requireRole(ctx, 'admin');
  const t = getT(ctx.params.id);
  t.participants.forEach((p) => notify(p.userId, 'tournament', `"${t.name}" turniri ləğv edildi`, '/turnirler'));
  Tournaments.remove(t.id);
  return { ok: true };
});

route('POST', '/tournaments/:id/register', async (ctx) => {
  const u = requireUser(ctx);
  const t = getT(ctx.params.id);
  if (t.status !== 'upcoming') fail(400, 'Qeydiyyat bağlıdır');
  if (t.participants.some((p) => p.userId === u.id)) fail(409, 'Artıq qeydiyyatdan keçmisən');
  if (t.participants.length >= t.size) fail(400, 'Bütün yerlər dolub');
  const b = await ctx.body();
  let name = u.name;
  if (t.mode === 'team') {
    name = str(b.teamName, 40);
    if (name.length < 3) fail(400, 'Komanda adını daxil edin');
    if (t.participants.some((p) => p.name.toLowerCase() === name.toLowerCase())) fail(409, 'Bu adda komanda artıq var');
  }
  const id = t.participants.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  t.participants.push({ id, name, userId: u.id });
  Tournaments.update(t.id, { participants: t.participants });
  notify(u.id, 'tournament', `"${t.name}" turnirində qeydiyyatın tamamlandı 🏆`, `/turnirler/${t.id}`);
  return { tournament: presentTournament(t, u.id) };
});

route('DELETE', '/tournaments/:id/register', (ctx) => {
  const u = requireUser(ctx);
  const t = getT(ctx.params.id);
  if (t.status !== 'upcoming') fail(400, 'Turnir başlayıb, çıxmaq olmaz');
  Tournaments.update(t.id, { participants: t.participants.filter((p) => p.userId !== u.id) });
  return { tournament: presentTournament(Tournaments.get(t.id), u.id) };
});

route('POST', '/tournaments/:id/start', (ctx) => {
  requireRole(ctx, 'admin');
  const t = getT(ctx.params.id);
  if (t.status !== 'upcoming') fail(400, 'Turnir artıq başlayıb');
  if (t.participants.length < 2) fail(400, 'Başlamaq üçün ən azı 2 iştirakçı lazımdır');
  const rounds = buildBracket(t.participants);
  Tournaments.update(t.id, { rounds, status: 'active' });
  t.participants.forEach((p) => notify(p.userId, 'tournament', `"${t.name}" başladı! Püşkatma nəticələrinə bax`, `/turnirler/${t.id}`));
  return { tournament: presentTournament(Tournaments.get(t.id)) };
});

route('POST', '/tournaments/:id/match', async (ctx) => {
  requireRole(ctx, 'admin');
  const t = getT(ctx.params.id);
  if (t.status !== 'active') fail(400, 'Turnir aktiv deyil');
  const b = await ctx.body();
  const r = int(b.round, 0, 10, -1);
  const i = int(b.index, 0, 64, -1);
  const m = t.rounds?.[r]?.[i];
  if (!m) fail(404, 'Oyun tapılmadı');
  if (!m.a || !m.b) fail(400, 'Hər iki tərəf müəyyən olmalıdır');
  const winner = Number(b.winner);
  if (![m.a, m.b].includes(winner)) fail(400, 'Qalib bu oyunun iştirakçısı deyil');
  const next = t.rounds[r + 1]?.[i >> 1];
  if (next && next.winner) fail(400, 'Növbəti mərhələnin nəticəsi artıq qeyd olunub');
  m.winner = winner;
  m.score = str(b.score, 30);
  advance(t.rounds, r, i, winner);
  const pName = (pid) => t.participants.find((p) => p.id === pid);
  if (r === t.rounds.length - 1) {
    const champ = pName(winner);
    t.status = 'finished';
    t.winnerId = winner;
    if (champ?.userId) {
      addCoins(champ.userId, 1000, `Turnir qələbəsi: ${t.name}`);
      const cu = Users.get(champ.userId);
      if (cu) cu.stats = { ...cu.stats, wins: cu.stats.wins + 1, played: cu.stats.played + 1, rating: cu.stats.rating + 100 };
    }
    t.participants.forEach((p) => notify(p.userId, 'tournament', `"${t.name}" başa çatdı. Çempion: ${champ?.name} 🏆`, `/turnirler/${t.id}`));
  }
  Tournaments.update(t.id, { rounds: t.rounds, status: t.status, winnerId: t.winnerId });
  return { tournament: presentTournament(Tournaments.get(t.id)) };
});
