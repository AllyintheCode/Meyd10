// Paylaşılan sabitlər — həm server, həm client tərəfdə istifadə olunur.

const img = (k) => `/media/img/${k}.webp`;
const vid = (k) => `/media/v/${k}.mp4`;

export const CATEGORIES = [
  { id: 'futbol', name: 'Futbol', emoji: '⚽', img: img('cat-futbol'), video: vid('v-futbol'), group: 'idman' },
  { id: 'basketbol', name: 'Basketbol', emoji: '🏀', img: img('cat-basket'), video: vid('v-basket'), group: 'idman' },
  { id: 'tennis', name: 'Tennis', emoji: '🎾', img: img('cat-tennis'), video: vid('v-tennis'), group: 'idman' },
  { id: 'bilyard', name: 'Bilyard', emoji: '🎱', img: img('cat-bilyard'), video: vid('v-bilyard'), group: 'oyun' },
  { id: 'stolustu', name: 'Stolüstü tennis', emoji: '🏓', img: img('cat-stol'), group: 'idman' },
  { id: 'okey', name: 'Okey', emoji: '🀄', img: img('cat-okey'), group: 'oyun' },
  { id: 'domino', name: 'Domino', emoji: '🁢', img: img('cat-domino'), group: 'oyun' },
  { id: 'nerd', name: 'Nərd', emoji: '🎲', img: img('cat-nerd'), group: 'oyun' },
  { id: 'playstation', name: 'PlayStation / EA FC', emoji: '🎮', img: img('cat-ps'), video: vid('v-gaming'), group: 'esport' },
  { id: 'pc', name: 'PC oyunları', emoji: '🖥️', img: img('cat-pc'), video: vid('v-gaming'), group: 'esport' },
  { id: 'doyus', name: 'Boks / MMA / Cüdo', emoji: '🥊', img: img('cat-doyus'), video: vid('v-boks'), group: 'idman' },
  { id: 'diger', name: 'Voleybol və digər', emoji: '🏐', img: img('cat-diger'), group: 'idman' },
];

export const ACTIVE_CATS = [
  { id: 'gym', name: 'Gym partnyoru', emoji: '🏋️', img: img('al-gym'), text: 'Zalda birlikdə məşq edəcək, motivasiya verəcək yoldaş tap.' },
  { id: 'pilates', name: 'Pilates partnyoru', emoji: '🧘', img: img('al-pilates'), text: 'Qrup və cüt pilates seansları üçün partnyor.' },
  { id: 'qacis', name: 'Qaçış yoldaşı', emoji: '🏃', img: img('al-run'), text: 'Bulvarda səhər və axşam qaçışları.' },
  { id: 'velosiped', name: 'Velosiped', emoji: '🚴', img: img('al-bike'), text: 'Şəhər və təbiət marşrutlarında birlikdə sür.' },
  { id: 'yurus', name: 'Gəzinti və yürüş', emoji: '🥾', img: img('al-hike'), text: 'Həftəsonu dağ yürüşləri və gəzinti qrupları.' },
  { id: 'mesqci', name: 'İdman məşqçisi', emoji: '🎯', img: img('al-coach'), text: 'Fərdi və qrup məşqləri üçün peşəkar məşqçi.' },
];

export const ALL_CATS = [...CATEGORIES, ...ACTIVE_CATS];

// Ana səhifə — admin paneldən idarə olunan bölmələr (səhifədəki sıra ilə) və kateqoriya plitələri.
export const HOME_SECTIONS = [
  { id: 'ticker', name: 'Hərəkətli lent', desc: 'FUTBOL · BASKETBOL · TENNİS… sürüşən başlıq zolağı' },
  { id: 'categories', name: 'Kateqoriyalar', desc: '«Hansı meydanda oynayırsan?» plitələri' },
  { id: 'raqib', name: 'RəqibTap vitrini', desc: 'Son elanlar və «3 addım» bloku' },
  { id: 'showreel', name: 'Showreel', desc: '«Meydana gəl» video bölməsi və Hero-dakı «Showreel-ə bax» düyməsi' },
  { id: 'arenas', name: 'Populyar arenalar', desc: 'Üfüqi sürüşən arena relsi' },
  { id: 'tournaments', name: 'Turnirlər', desc: 'Canlı turnir, növbəti turnir və siyahı' },
  { id: 'leaders', name: 'Reytinq liderləri', desc: 'Podium və ən yaxşı oyunçular' },
  { id: 'active', name: 'Aktiv Həyat', desc: 'Akkordeon və məşqçilər' },
  { id: 'coin', name: 'Coin və Premium', desc: 'Coin tapşırıqları və üzvlük planları' },
  { id: 'business', name: 'MEYD10 Business', desc: 'Bizneslər üçün panel təqdimatı' },
  { id: 'testimonials', name: 'İstifadəçi rəyləri', desc: 'Sürüşən rəy kartları' },
  { id: 'cta', name: 'Final çağırış', desc: '«Meydana çıxmaq üçün səbəb axtarırsan?» bloku' },
];
export const TILE_SIZES = [
  { id: 'normal', name: 'Standart', cols: 1, rows: 1 },
  { id: 'wide', name: 'Enli', cols: 2, rows: 1 },
  { id: 'tall', name: 'Hündür', cols: 1, rows: 2 },
  { id: 'big', name: 'Böyük', cols: 2, rows: 2 },
];
export const TILE_DEFAULT_SIZE = { futbol: 'big', basketbol: 'tall', nerd: 'wide', playstation: 'tall', doyus: 'wide' };
export const catById = (id) => ALL_CATS.find((c) => c.id === id) || { id, name: id, emoji: '✨', img: img('cat-diger') };

export const AREAS = [
  { id: 'sebail', name: 'Səbail', lat: 40.3667, lng: 49.8352 },
  { id: 'nesimi', name: 'Nəsimi', lat: 40.3840, lng: 49.8410 },
  { id: 'yasamal', name: 'Yasamal', lat: 40.3930, lng: 49.8070 },
  { id: 'nerimanov', name: 'Nərimanov', lat: 40.4050, lng: 49.8700 },
  { id: 'nizami', name: 'Nizami', lat: 40.3990, lng: 49.9500 },
  { id: 'xetai', name: 'Xətai', lat: 40.3810, lng: 49.9180 },
  { id: 'binegedi', name: 'Binəqədi', lat: 40.4570, lng: 49.8200 },
  { id: 'sabuncu', name: 'Sabunçu', lat: 40.4420, lng: 49.9500 },
  { id: 'suraxani', name: 'Suraxanı', lat: 40.4200, lng: 50.0000 },
  { id: 'xezer', name: 'Xəzər', lat: 40.4400, lng: 50.0600 },
  { id: 'online', name: 'Online', lat: null, lng: null },
];
export const areaById = (id) => AREAS.find((a) => a.id === id) || { id, name: id };

export const CITIES = ['Bakı', 'Sumqayıt', 'Gəncə', 'Xırdalan', 'Lənkəran'];

export const LEVELS = ['Yeni başlayan', 'Həvəskar', 'Orta', 'Təcrübəli', 'Pro'];

export const LISTING_TYPES = [
  { id: 'reqib', name: 'Rəqib axtarıram' },
  { id: 'yoldas', name: 'Komanda yoldaşı axtarıram' },
  { id: 'komanda', name: 'Komanda rəqib axtarır' },
  { id: 'teskil', name: 'Oyun təşkil edirəm' },
  { id: 'catismir', name: 'Oyunçu çatışmır' },
  { id: 'partnyor', name: 'Oyun partnyoru lazımdır' },
];
export const typeName = (id) => LISTING_TYPES.find((t) => t.id === id)?.name || id;

export const AGE_GROUPS = ['Fərqi yoxdur', '14–18', '18–25', '25–35', '35+'];
export const FORMATS = ['1v1', '2v2', '3x3', '5x5', '7x7', 'Komanda', 'Dostluq oyunu', 'Məşq'];

export const PLANS = [
  {
    id: 'free', name: 'Start', price: 0, coin: 0, tagline: 'Meydana ilk addım',
    features: ['5 aktiv elan', 'RəqibTap axtarışı', 'Arena rezervasiyası', 'Turnir qeydiyyatı', 'Çat və bildirişlər'],
  },
  {
    id: 'pro', name: 'Pro', price: 9.99, coin: 1500, tagline: 'Ciddi oyunçular üçün', popular: true,
    features: ['Limitsiz elan', 'Axtarışda prioritet', 'PRO nişanı profildə', 'Ətraflı statistika', 'Coin bonusları x2', 'Rezervasiyada 10% endirim'],
  },
  {
    id: 'elite', name: 'Elite', price: 19.99, coin: 3000, tagline: 'Komanda və liderlər üçün',
    features: ['Pro-nun hər şeyi', 'Elanlar həmişə önə çıxır', 'Turnirlərdə erkən qeydiyyat', 'Şəxsi menecer dəstəyi', 'Eksklüziv turnirlərə dəvət', 'Ayda 500 bonus coin'],
  },
];

export const TASKS = [
  { id: 'daily', title: 'Gündəlik bonus', text: 'Hər gün daxil ol və bonus götür', reward: 10, repeat: 'daily' },
  { id: 'profile', title: 'Profilini tamamla', text: 'Bio, ərazi və idman növlərini əlavə et', reward: 50 },
  { id: 'first-listing', title: 'İlk elanını yarat', text: 'RəqibTap-da ilk elanını paylaş', reward: 30 },
  { id: 'first-apply', title: 'İlk müraciət', text: 'Bir oyuna müraciət göndər', reward: 20 },
  { id: 'first-booking', title: 'İlk rezervasiya', text: 'Hər hansı arenada yer tut', reward: 40 },
  { id: 'tournament', title: 'Turnirə qoşul', text: 'İstənilən turnirdə qeydiyyatdan keç', reward: 100 },
  { id: 'first-win', title: 'İlk qələbə', text: 'Bir oyunu qazan və nəticəni qeyd et', reward: 75 },
];

export const BOOST_COST = 200;
export const ARENA_PROMO_COST = 300;
export const FREE_LISTING_LIMIT = 5;

export const SERVICES = ['Duş', 'Parkinq', 'Soyunma otağı', 'İşıqlandırma', 'Kafe', 'Wi-Fi', 'İnventar icarəsi', 'Kondisioner', 'Tribuna', 'Məşqçi xidməti'];

export const MEDIA = { img, vid };
