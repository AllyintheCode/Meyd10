import { AdModel, ArenaModel, TournamentModel, CategoryModel, ContentModel, UserModel } from '@/models/Models';

// CONTROLLER qatı — iş məntiqi. View və API route-lar yalnız bunu çağırır.

export const HomeController = {
  index() {
    return {
      categories: CategoryModel.all(),
      ads: AdModel.all(),
      arenas: ArenaModel.all(),
      tournaments: TournamentModel.all(),
      leaderboard: TournamentModel.leaderboard(),
      activeLife: ContentModel.activeLife(),
      steps: ContentModel.steps(),
      business: ContentModel.business(),
      coinHistory: ContentModel.coinHistory(),
    };
  },
};

export const AdController = {
  list: (cat) => AdModel.byCategory(cat),
};

export const ArenaController = { list: () => ArenaModel.all() };
export const TournamentController = { list: () => TournamentModel.all() };

export const UserController = {
  register({ name, contact, sport }) {
    if (!name || !contact) return { ok: false, status: 400, error: 'Ad və əlaqə məlumatı tələb olunur' };
    const user = UserModel.create({ name: String(name).slice(0, 80), contact: String(contact).slice(0, 120), sport: sport || 'Futbol' });
    return { ok: true, status: 201, user: { id: user.id, name: user.name, coins: user.coins } };
  },
};
