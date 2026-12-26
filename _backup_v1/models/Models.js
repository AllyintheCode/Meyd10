import { ads, arenas, tournaments, leaderboard, categories, activeLife, steps, business, coinHistory } from './seed';

export const AdModel = {
  all: () => ads,
  byCategory: (cat) => (!cat || cat === 'all' ? ads : ads.filter((a) => a.cat === cat)),
};

export const ArenaModel = { all: () => arenas };
export const TournamentModel = { all: () => tournaments, leaderboard: () => leaderboard };
export const CategoryModel = { all: () => categories };
export const ContentModel = { activeLife: () => activeLife, steps: () => steps, business: () => business, coinHistory: () => coinHistory };

// Qeydiyyat — yaddaşda saxlanılır (demo). Real layihədə DB ilə əvəz edin.
const users = globalThis.__meyd10_users || (globalThis.__meyd10_users = []);
export const UserModel = {
  create(data) {
    const user = { id: users.length + 1, ...data, coins: 100, createdAt: new Date().toISOString() };
    users.push(user);
    return user;
  },
  count: () => users.length,
};
