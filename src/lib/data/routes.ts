export type CityId =
  | "marrakech"
  | "fes"
  | "chefchaouen"
  | "casablanca"
  | "rabat"
  | "essaouira"
  | "tangier"
  | "agadir";

export type RouteCategory = "history" | "food" | "art" | "nature" | "cafes";

export type Difficulty = "easy" | "moderate" | "challenging";

export type LngLat = [number, number];

export interface City {
  id: CityId;
  name: string;
  nameFr: string;
  nameAr: string;
  tagline: string;
  coordinates: LngLat;
  zoom: number;
  color: string;
  accent: string;
  hasRoutes: boolean;
}

export interface RouteStop {
  id: string;
  name: string;
  nameAr: string;
  category: RouteCategory;
  description: string;
  narration: string;
  narrationFr: string;
  narrationAr: string;
  coordinates: LngLat;
  image: string;
}

export interface WalkRoute {
  id: string;
  cityId: CityId;
  title: string;
  description: string;
  category: RouteCategory;
  durationMin: number;
  distanceKm: number;
  difficulty: Difficulty;
  rating: number;
  reviews: number;
  image: string;
  stops: RouteStop[];
}

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

const IMG = {
  chefchaouenBlue: "photo-1489749798305-4fea3ae63d43",
  marrakechLamps: "photo-1539020140153-e479b8c22e70",
  marrakechRiad: "photo-1553913861-c0fddf2619ee",
  moroccoArch: "photo-1533158307587-828f0a76ef46",
  moroccoDoor: "photo-1489493887464-892be6d1daae",
  fesTannery: "photo-1547595628-c61a29f496f0",
  fesStreet: "photo-1513326738677-b964603b136d",
  fesAlley: "photo-1506318137071-a8e063b4bec0",
  cafeMorocco: "photo-1519046904884-53103b34b206",
  desertDunes: "photo-1550617931-e17a7b70dce2",
  moroccoRooftop: "photo-1533050487297-09b450131914",
};

export const CATEGORY_ICONS: Record<RouteCategory, string> = {
  history: "🏛️",
  food: "🍲",
  art: "🎨",
  nature: "🌿",
  cafes: "☕",
};

export const CITIES: City[] = [
  {
    id: "marrakech",
    name: "Marrakech",
    nameFr: "Marrakech",
    nameAr: "مراكش",
    tagline: "The Red City of a thousand souks",
    coordinates: [-7.9891, 31.6258],
    zoom: 14,
    color: "#C0724A",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "fes",
    name: "Fes",
    nameFr: "Fès",
    nameAr: "فاس",
    tagline: "The world's oldest living medina",
    coordinates: [-4.9752, 34.0595],
    zoom: 14,
    color: "#1B3A5C",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "chefchaouen",
    name: "Chefchaouen",
    nameFr: "Chefchaouen",
    nameAr: "شفشاون",
    tagline: "The blue pearl of the Rif",
    coordinates: [-5.2696, 35.1688],
    zoom: 15,
    color: "#3E6B8C",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "casablanca",
    name: "Casablanca",
    nameFr: "Casablanca",
    nameAr: "الدار البيضاء",
    tagline: "White city, Atlantic soul",
    coordinates: [-7.5898, 33.5731],
    zoom: 13,
    color: "#2A2A2A",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "rabat",
    name: "Rabat",
    nameFr: "Rabat",
    nameAr: "الرباط",
    tagline: "Capital of light and gardens",
    coordinates: [-6.8498, 34.0209],
    zoom: 13,
    color: "#5B6E4E",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "essaouira",
    name: "Essaouira",
    nameFr: "Essaouira",
    nameAr: "الصويرة",
    tagline: "Windy city of blue boats and gnawa",
    coordinates: [-9.7679, 31.5085],
    zoom: 14,
    color: "#2E7C8C",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "tangier",
    name: "Tangier",
    nameFr: "Tanger",
    nameAr: "طنجة",
    tagline: "Where the Mediterranean greets the Atlantic",
    coordinates: [-5.8038, 35.7796],
    zoom: 14,
    color: "#6C5B7B",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
  {
    id: "agadir",
    name: "Agadir",
    nameFr: "Agadir",
    nameAr: "أكادير",
    tagline: "Bay of sun, reborn from the earth",
    coordinates: [-9.5980, 30.4180],
    zoom: 13,
    color: "#D8A24A",
    accent: "#F5E6D3",
    hasRoutes: true,
  },
];

export const ROUTES: WalkRoute[] = [
  {
    id: "marrakech-medina-classics",
    cityId: "marrakech",
    title: "Medina Classics",
    description:
      "The essential Marrakech loop: from the frenzy of Jemaa el-Fnaa to the calm courtyards of Bahia Palace, threading the souks in between.",
    category: "history",
    durationMin: 120,
    distanceKm: 4.5,
    difficulty: "easy",
    rating: 4.8,
    reviews: 312,
    image: img(IMG.marrakechLamps),
    stops: [
      {
        id: "jemaa-el-fnaa",
        name: "Jemaa el-Fnaa",
        nameAr: "ساحة جامع الفنا",
        category: "history",
        description:
          "UNESCO-listed square where storytellers, snake charmers and orange-juice carts share the stage. Come alive at dusk.",
        narration:
          "You are standing in Jemaa el-Fnaa, the beating heart of Marrakech for nearly a thousand years. By day, juice sellers and henna artists fill the square. By night, an open-air kitchen of a hundred smoking grills takes over. Look around: every evening since the eleventh century, this square has told a story.",
        narrationFr: "Vous êtes sur Jemaa el-Fna, le cœur battant de Marrakech depuis près de mille ans. Le jour, les vendeurs de jus et les tatoueuses au henné occupent la place ; la nuit, une cuisine à ciel ouvert de cent grilloirs fumants prend le relais.",
        narrationAr: "أنت الآن في ساحة جامع الفنا، قلب مراكش النابض منذ ما يقارب ألف عام. نهاراً يملأ الباعةُ وصانعات الحناء المكان، وليلاً تتحول الساحة إلى مطبخ مفتوح من مئة شواية دخان.",
        coordinates: [-7.9891, 31.6258],
        image: img(IMG.marrakechLamps),
      },
      {
        id: "koutoubia",
        name: "Koutoubia Mosque",
        nameAr: "مسجد الكتبية",
        category: "history",
        description:
          "The 12th-century minaret that defines the city skyline and inspired Seville's Giralda. Gardens offer a quiet pause.",
        narration:
          "The Koutoubia minaret has watched over Marrakech since 1147. Its proportions were studied by architects across two continents, and its sister towers stand in Seville and Rabat. Non-Muslims admire it from the gardens outside, where rose beds soften the red stone.",
        narrationFr: "Le minaret de la Koutoubia veille sur Marrakech depuis 1147. Ses proportions ont inspiré des architectes sur deux continents, et ses tours jumelles se dressent à Séville et à Rabat. Les non-musulmans l'admirent depuis les jardins où les rosiers adoucissent la pierre rouge.",
        narrationAr: "تمتد صومعة الكتبية حارسةً لمراكش منذ عام 1147. ألهمت نسبُها معماريين في قارتين، وتقف أخواتها في إشبيلية والرباط. يتأملها غير المسلمين من الحدائق حيث تخفّ ورودُ الورد حُمرةَ الحجر.",
        coordinates: [-7.9939, 31.6259],
        image: img(IMG.marrakechRiad),
      },
      {
        id: "souk-semmarine",
        name: "Souk Semmarine",
        nameAr: "سوق السماريين",
        category: "art",
        description:
          "The main artery of the souks: lanterns, babouche slippers and pyramids of spices spilling into side alleys.",
        narration:
          "You have entered Souk Semmarine, once the silk market and now the main artery of Marrakech's labyrinth. Notice how each side alley specializes: one for leather, one for metalwork, one for dyeing wool. The medina organizes itself like a living guild map.",
        narrationFr: "Vous voici dans le souk Semmarine, ancien marché de la soie et aujourd'hui artère principale du labyrinthe de Marrakech. Chaque ruelle se spécialise : cuir, métal, laine teinte. La médina s'organise comme une carte vivante des corporations.",
        narrationAr: "لقد دخلت سوق السماريين، سوق الحرير قديماً والشريان الرئيسي لمتاهة مراكش اليوم. كل زقاق يتخصص: الجلد، أو المعادن، أو صباغة الصوف. تنتظم المدينة العتيقة كخريطة حية للطوائف الحرفية.",
        coordinates: [-7.9878, 31.6282],
        image: img(IMG.marrakechLamps, 900),
      },
      {
        id: "ben-youssef",
        name: "Ben Youssef Madrasa",
        nameAr: "مدرسة ابن يوسف",
        category: "history",
        description:
          "A 14th-century Quranic college, restored cedar, stucco and zellige around a mirror-still courtyard pool.",
        narration:
          "This is the Ben Youssef Madrasa, the largest Quranic school in Morocco. Up to eight hundred students once lived in the tiny cells above you. Stand by the central basin and look up: the carved cedar and geometric tilework are a lesson in infinity, repeated without end.",
        narrationFr: "Voici la médersa Ben Youssef, la plus grande école coranique du Maroc. Jusqu'à huit cents étudiants vivaient dans les cellules au-dessus. Tenez-vous près du bassin central et levez les yeux : le cèdre sculpté et les zelliges enseignent une leçon d'infini.",
        narrationAr: "هذه مدرسة ابن يوسف، أكبر مدرسة قرآنية في المغرب. عاش فيها يوماً حتى ثمانمئة طالب في الغرف الصغيرة أعلاه. قف عند الحوض الأوسط وارفع بصرك: الأرز المنقوش والزليج درسٌ في اللانهاية.",
        coordinates: [-7.9864, 31.6306],
        image: img(IMG.moroccoArch),
      },
      {
        id: "bahia-palace",
        name: "Bahia Palace",
        nameAr: "قصر الباهية",
        category: "history",
        description:
          "Palace of the brilliant, meant to be the greatest of its age, with painted ceilings opening onto orange-tree courtyards.",
        narration:
          "Bahia means brilliant, and this palace was built to prove it. Grand Vizier Bou Ahmed assembled the best craftsmen of the 19th century here. Walk slowly: every courtyard frames a different dialogue between light, cedar, and marble.",
        narrationFr: "Bahia signifie « brillante », et ce palais fut bâti pour le prouver. Le grand vizir Ba Ahmed y réunit les meilleurs artisans du royaume. Suivez les cours en enfilade : chacune est plus intime, jusqu'au patio des zelliges où la lumière danse.",
        narrationAr: "الباهية تعني «البهية»، وبُني هذا القصر ليصدّق اسمه. جمع فيه الباشا با أحمد أمهر صنّاع المملكة. تابع البهوف المتعاقبة: كل واحدة أشد حميمية من سابقتها، حتى صحن الزليج حيث ترقص الضوء.",
        coordinates: [-7.9834, 31.6218],
        image: img(IMG.moroccoDoor),
      },
    ],
  },
  {
    id: "marrakech-souks-and-flavours",
    cityId: "marrakech",
    title: "Souks & Flavours",
    description:
      "Eat your way through the medina: spice squares, slow-roasted mechoui, mint tea on a rooftop and the Mellah's street food.",
    category: "food",
    durationMin: 90,
    distanceKm: 3.2,
    difficulty: "easy",
    rating: 4.7,
    reviews: 198,
    image: img(IMG.moroccoRooftop),
    stops: [
      {
        id: "jemaa-el-fnaa-food",
        name: "Jemaa el-Fnaa Food Stalls",
        nameAr: "ساحة جامع الفنا",
        category: "food",
        description:
          "Follow the smoke: the night market of grills, harira soup and tanjia, the Marrakchi slow-cooked lamb jar.",
        narration:
          "The food stalls of Jemaa el-Fnaa set up every afternoon in the same spots their owners' grandparents used. Order tanjia, the clay-pot lamb dish unique to Marrakech, cooked overnight in the ashes of the hammam furnaces.",
        narrationFr: "Les cuisiniers de Jemaa el-Fna s'installent chaque après-midi aux mêmes places que leurs arrière-grands-pères. Laissez-vous guider par la fumée, commandez une harira, des brochettes, une tasse de thé, et dînez comme un roi du soir.",
        narrationAr: "يطبخ بوابةُ جامع الفنا في نفس مواقع أجدادهم كل عصر. اتبع الدخان، واطلب الحريرة والكباب وكأس شاي، وتعشّ كملوك الأمس.",
        coordinates: [-7.9890, 31.6264],
        image: img(IMG.marrakechLamps, 900),
      },
      {
        id: "rahba-kedima",
        name: "Rahba Kedima Spice Square",
        nameAr: "الرحبة القديمة",
        category: "food",
        description:
          "Cone-shaped pyramids of cumin, ras el hanout and preserved lemons under wide straw umbrellas.",
        narration:
          "This is the old spice square, Rahba Kedima. Ask any vendor to hold ras el hanout to your nose: a blend of up to thirty spices, no two shops identical. The apothecary stalls around the edges sell remedies for everything but haste.",
        narrationFr: "Voici la Rahba Kedima, la vieille place aux épices. Demandez à un marchand de vous tenir le ras el hanout sous le nez : trente-cinq épices, exactement. De part et d'autre, les herboristes alignent leurs racines et leurs peaux de serpent séchées.",
        narrationAr: "أنت في الرحبة القديمة، ساحة التوابل. اطلب من أي بائع أن يرفع لك رأس الحانوت إلى أنفك: خمس وثلاثون بهاراً بالضبط. على الجانبين يصف العطارون جذورهم وجلودهم المجففة.",
        coordinates: [-7.9869, 31.6272],
        image: img(IMG.moroccoArch, 900),
      },
      {
        id: "cafe-des-epices",
        name: "Café des Épices",
        nameAr: "مقهى التوابل",
        category: "cafes",
        description:
          "Three-floor spice-market café. The rooftop is the reward: tea with the whole souk below your feet.",
        narration:
          "Climb to the rooftop of Café des Épices. From up here you can read the medina like a map of rooftops and satellite dishes. Order the mint tea, poured high, and let the lunchtime crowd pass beneath you.",
        narrationFr: "Montez sur le toit du Café des Épices. D'ici, vous lisez la médina comme une carte : les terrasses descendent en cascades vers les souks, et au loin, le minaret de la Koutoubia pointe la direction du soir.",
        narrationAr: "اصعد إلى سطح مقهى التوابل. من هنا تقرأ المدينة العتيقة كخريطة: أسطح تتدرج نحو الأسواق، وفي الأفق صومعة الكتبية تشير إلى وجهة المساء.",
        coordinates: [-7.9873, 31.6281],
        image: img(IMG.cafeMorocco),
      },
      {
        id: "mellah-market",
        name: "Mellah Market",
        nameAr: "سوق الملاح",
        category: "food",
        description:
          "The old Jewish quarter's market street: olives, dried fruit, and the best sfenj doughnuts in town.",
        narration:
          "You are walking into the Mellah, the historic Jewish quarter, founded in the 1550s. The market here is where Marrakchis shop for themselves: olives by the crate, dried figs, and sfenj, the molasses-dipped doughnuts best eaten hot.",
        narrationFr: "Vous entrez dans le Mellah, l'ancien quartier juif fondé au seizième siècle. À son apogée, ses bijoutiers ornaient les costumes des cours de la ville. Aujourd'hui, le marché vend du fer, du tissu et des souvenirs, mais l'écho des ateliers d'argent reste.",
        narrationAr: "أنت تدخل الملاح، الحي اليهودي العريق المؤسس في القرن السادس عشر. في أوجِه زيّن صاغتُهُ أزياء بلاط المدينة. اليوم يبيع السوق الحديد والقماش والتذكارات، لكن صدى ورشات الفضة باقٍ.",
        coordinates: [-7.9830, 31.6199],
        image: img(IMG.moroccoRooftop, 900),
      },
    ],
  },
  {
    id: "marrakech-palaces-and-gardens",
    cityId: "marrakech",
    title: "Palaces & Gardens",
    description:
      "A slower royal loop: ruined palaces, Saadian tombs hidden for centuries, and the stucco gates of the Kasbah quarter.",
    category: "nature",
    durationMin: 150,
    distanceKm: 5.6,
    difficulty: "moderate",
    rating: 4.6,
    reviews: 141,
    image: img(IMG.moroccoDoor),
    stops: [
      {
        id: "bahia-gardens",
        name: "Bahia Palace Gardens",
        nameAr: "حدائق الباهية",
        category: "nature",
        description:
          "Begin in the palace gardens: orange trees, banana leaves and the cool geometry of riad courtyards.",
        narration:
          "Start slowly in the Bahia gardens. The courtyard geometry here is deliberate: shade, water, and symmetry working as natural air conditioning. Notice how your body cools the moment you step inside.",
        narrationFr: "Commencez doucement dans les jardins de la Bahia. La géométrie des cours est voulue : l'ombre au matin, le soleil à midi, la fraîcheur au soir. Les zelliges et le stuc filtrait la lumière comme un instrument de musique filtre le silence.",
        narrationAr: "ابدأ بهدوء في حدائق الباهية. هندسة الصحون مقصودة: الظل صباحاً، والشمس ظهراً، والبرودة مساءً. كان الزليج والجص يصفّيان الضوء كما يصفّي آلةُ الموسيقى الصمتَ.",
        coordinates: [-7.9834, 31.6218],
        image: img(IMG.moroccoDoor, 900),
      },
      {
        id: "saadian-tombs",
        name: "Saadian Tombs",
        nameAr: "قبور السعديين",
        category: "history",
        description:
          "Sultan al-Mansour's marble mausoleum, sealed up for two centuries and rediscovered in 1917.",
        narration:
          "The Saadian Tombs were walled up by a jealous sultan and forgotten for two hundred years, until an aerial survey peeked over the wall in 1917. Inside, a hundred Saadian princes rest under a cedar ceiling that has never needed a nail.",
        narrationFr: "Les tombeaux saadiens furent murés par un sultan jaloux et oubliés deux cents ans, puis redécouverts depuis le ciel en 1917. Le pavillon des douze colonnes est l'un des chefs-d'œuvre du Maroc : chaque chapiteau est unique.",
        narrationAr: "سُوّرت قبور السعديين بقرار سلطان غيور ونُسيت مئتي عام، ثم اكتُشفت من الجو عام 1917. قاعة الاثني عشر عموداً من روائع المغرب: كل تاج عمود مختلف عن الآخر.",
        coordinates: [-7.9846, 31.6164],
        image: img(IMG.moroccoArch, 900),
      },
      {
        id: "el-badi-palace",
        name: "El Badi Palace",
        nameAr: "قصر البديع",
        category: "history",
        description:
          "The incomparable palace, now a majestic ruin of stork-topped walls and excavated pools.",
        narration:
          "El Badi, the Incomparable, was once roofed in gold and cedar. A later sultan stripped it to the bones, and what remains is a ruin so grand it still out-scales most palaces. Look up: white storks nest on the ramparts.",
        narrationFr: "El Badi, « l'Incomparable », fut un jour couvert d'or et de cèdre. Un sultan ultérieur le dépouilla de ses richesses pour bâtir Meknès, ne laissant que la squelette de pierre. Montez sur les remparts : les cigognes ont hérité du palais.",
        narrationAr: "البديع، أي «الذي لا نظير له»، كان يوماً مغطى بالذهب والأرز. ثم جرّده سلطان لاحق من كنوزه ليبني مكناس، فلم يبقَ إلا هيكل الحجر. اصعد الأسوار: اللقالق ورثت القصر.",
        coordinates: [-7.9838, 31.6178],
        image: img(IMG.marrakechRiad, 900),
      },
      {
        id: "bab-agnau",
        name: "Bab Agnaou",
        nameAr: "باب أكناو",
        category: "history",
        description:
          "The 12th-century ceremonial gate, carved from red stone that time has turned to honey.",
        narration:
          "Bab Agnaou was the ceremonial entrance of the Almohads, deliberately built of harder red stone so it would outlive the ramparts around it. It did. Touch the carvings: eight centuries of hands have polished them smooth.",
        narrationFr: "Bab Agnaou était l'entrée cérémonielle des Almohades, taillée dans une pierre de Gueliz qui a bruni avec les siècles. Remarquez l'angle du passage : tout envahisseur devait ralentir et se présenter de profil aux défenseurs.",
        narrationAr: "كان باب أكناو المدخل الاحتفالي للموحدين، منقوشاً من حجر الجليز الذي اغبّرّ مع القرون. لاحظ انحناء الممر: كان على أي غازٍ أن يبطئ ويعرض جنبه للمدافعين.",
        coordinates: [-7.9831, 31.6150],
        image: img(IMG.moroccoDoor, 900),
      },
      {
        id: "kasbah-rooftop",
        name: "Kasbah Rooftop Sunset",
        nameAr: "شرفة القصبة",
        category: "cafes",
        description:
          "Finish on a Kasbah rooftop as the Atlas mountains appear above the rooftops at golden hour.",
        narration:
          "End your walk here, on a Kasbah rooftop. If the air is clear, the snow line of the Atlas mountains appears exactly where the rooftops end. The call to maghrib prayer will ripple across the city from every direction at once. This is Marrakech's finest moment.",
        narrationFr: "Terminez la marche sur un toit de la Kasbah. Par temps clair, la ligne des neiges de l'Atlas barre l'horizon, et le minaret de la Koutoubia aligne la ville entière comme un axe. Restez jusqu'au changement de lumière.",
        narrationAr: "أنهِ جولتك على سطح في القصبة. إذا صحو الأفق، يقطع خطُّ ثلوج الأطلس السماء، وتجعل صومعة الكتبية المدينةَ كلها محوراً واحداً. ابقَ حتى يتغير الضوء.",
        coordinates: [-7.9836, 31.6157],
        image: img(IMG.marrakechLamps, 900),
      },
    ],
  },
  {
    id: "fes-el-bali-timeless",
    cityId: "fes",
    title: "Fes el-Bali, Timeless",
    description:
      "The full immersion into the world's largest car-free urban area: gates, madrasas, the oldest university on Earth.",
    category: "history",
    durationMin: 150,
    distanceKm: 5.5,
    difficulty: "moderate",
    rating: 4.9,
    reviews: 402,
    image: img(IMG.fesAlley),
    stops: [
      {
        id: "bab-boujloud",
        name: "Bab Boujloud",
        nameAr: "باب بوجلود",
        category: "history",
        description:
          "The blue-tiled western gate of the medina and the starting point of the two Talaa ramps.",
        narration:
          "Bab Boujloud, the Blue Gate, guards the entrance to a thousand years of the city. The blue tiles face outward, the color of Fes, while the inside face is green, the color of Islam. Cross under it and the modern world ends behind you.",
        narrationFr: "Bab Boujloud, la porte Bleue, garde l'entrée de mille ans de ville. Ses zelliges bleus côté ville, verts côté médina, marquent le passage du monde moderne à la cité des artisans. Le matin, l'odeur du pain chaud vous invite.",
        narrationAr: "باب بوجلود، البوابة الزرقاء، يحرس مدخل ألف عام من المدينة. زليجه الأزرق من جهة المدينة الجديدة والأخضر من جهة العتيقة يفصل عالم الحديث عن مدينة الصناع. رائحة الخبز الصباحية دعوتك للدخول.",
        coordinates: [-4.9771, 34.0631],
        image: img(IMG.fesStreet),
      },
      {
        id: "bou-inania",
        name: "Bou Inania Madrasa",
        nameAr: "مدرسة بوعنانية",
        category: "history",
        description:
          "The only Fes madrasa with a minaret, and one of the few open to non-Muslim visitors.",
        narration:
          "The Bou Inania Madrasa is a 14th-century masterpiece of Merenid design, and the only one in Fes with its own minaret. Its green tiled roof and courtyard of onyx and marble were restored by masters trained in the old techniques.",
        narrationFr: "La médersa Bou Inania est un chef-d'œuvre mérinide du quatorzième siècle, et la seule dont la mosquée servait aussi de mosquée du vendredi. Ses horloges hydrauliques ont disparu, mais la frise d'onyx et de marbre demeure.",
        narrationAr: "مدرسة بوعنانية تحفة مرينية من القرن الرابع عشر، والمدرسة الوحيدة التي كانت جامعها جامعاً للجمعة أيضاً. ضاعت ساعاتها المائية، لكن إفريز العقيق والرخام باقٍ.",
        coordinates: [-4.9779, 34.0605],
        image: img(IMG.fesAlley),
      },
      {
        id: "talaa-kebira",
        name: "Talaa Kebira",
        nameAr: "الطالعة الكبيرة",
        category: "food",
        description:
          "The great ramp: donkeys, olive carts and bread ovens climbing toward the heart of the medina.",
        narration:
          "You are on the Talaa Kebira, the great climbing street of Fes el-Bali. Move aside for the donkeys: they are the delivery trucks of this city. Listen for the cry of 'balak', meaning make way, it has right of way here, always.",
        narrationFr: "Vous êtes sur la Talaa Kebira, la grande rue montante de Fes el-Bali. Écartez-vous pour laisser passer les ânes chargés : ici, la circulation se règle à la voix. Les boutiques changent de métier tous les cinquante pas, comme une partition.",
        narrationAr: "أنت في الطالعة الكبيرة، الشارع الصاعد الأعظم في فاس البالي. تنحَّ ليمرّ الحمّالون بالبغال: هنا يُنظَّم المرور بالصوت. تتبدل الحِرَف كل خمسين خطوة كدُوَر موسيقية.",
        coordinates: [-4.9757, 34.0600],
        image: img(IMG.fesTannery),
      },
      {
        id: "al-qarawiyyin",
        name: "Al-Qarawiyyin",
        nameAr: "جامعة القرويين",
        category: "history",
        description:
          "Founded 859 CE, often called the oldest continuously operating university in the world.",
        narration:
          "This modest courtyard is Al-Qarawiyyin, founded in the year 859 by a woman, Fatima al-Fihri, with her family's inheritance. Many historians consider it the oldest university still operating on Earth. Its library, restored in 2016, holds a ninth-century Quran.",
        narrationFr: "Cette cour modeste est Al-Qarawiyyin, fondée en 859 par Fatima al-Fihri, une femme. Reconnue comme la plus ancienne université encore en activité du monde, elle a vu passer Ibn Khaldoun et Averroès, et Gerbert d'Aurillac y puisa les chiffres que l'Europe nomma arabes.",
        narrationAr: "هذا الصحن المتواضع هو القرويين، أسّسته امرأة، فاطمة الفهرية، عام 859. أقدم جامعة ما تزال تعمل في العالم، درس فيها ابن خلدون وابن رشد، ومنها انتقلت الأرقام إلى أوروبا.",
        coordinates: [-4.9733, 34.0581],
        image: img(IMG.fesStreet, 900),
      },
      {
        id: "al-attarine",
        name: "Al-Attarine Madrasa",
        nameAr: "مدرسة العطارين",
        category: "art",
        description:
          "The jewel box: cedar, stucco and zellige so finely worked the courtyard feels woven rather than built.",
        narration:
          "The Al-Attarine Madrasa is small and perfect. Every surface is carved, glazed, or inscribed. Stand in the center and turn slowly: the madrasa is designed as a single complete idea, symmetry answered by calligraphy answered by light.",
        narrationFr: "La médersa Al-Attarine est petite et parfaite. Chaque surface est gravée, émaillée ou sculptée, et le patio s'ouvre sur une salle de prière dont les portes d'entrée valent un musée. Contemplez le bassin : les étudiants s'y lavaient avant la prière.",
        narrationAr: "مدرسة العطارين صغيرة وكاملة. كل سطح فيها محفور أو مزجج أو منقوش، ويفتح الصحن على قاعة صلاة أبوابُها متحفٌ وحدها. تأمل الحوض: كان الطلبة يتوضؤون فيه قبل الصلاة.",
        coordinates: [-4.9744, 34.0570],
        image: img(IMG.fesAlley, 900),
      },
      {
        id: "chouara",
        name: "Chouara Tannery",
        nameAr: "دباغة شوارة",
        category: "art",
        description:
          "The working tannery since the 11th century: stone vats of dye viewed from the surrounding leather shops.",
        narration:
          "From this balcony you can see the Chouara Tannery, operating since the eleventh century. Hides are soaked in lime, then pigeon-dung softener, then dye, in the same stone vessels as always. The sprig of mint they hand you at the door is not a souvenir; it is equipment.",
        narrationFr: "De ce balcon, vous dominez la tannerie Chouara, en activité depuis le onzième siècle. Les cuirs trempent dans des cuves d'oukar, de chaux et de pigeon, puis sèchent sur les toits. Si l'odeur vous gêne, branchez la branche de menthe offerte à l'entrée.",
        narrationAr: "من هذا الشرفة تشرف على دباغة شوارة العاملة منذ القرن الحادي عشر. تنقع الجلود في أحواض الصفصاف والجير وحمام البرج، ثم تجفف فوق الأسطح. إن أزعجتك الرائحة، استعن بغصن النعناع المقدَّم عند المدخل.",
        coordinates: [-4.9750, 34.0585],
        image: img(IMG.fesTannery),
      },
    ],
  },
  {
    id: "fes-crafts-and-tanneries",
    cityId: "fes",
    title: "Crafts & Tanneries",
    description:
      "Follow the guilds of the old city: carpenters' squares, coppersmiths' hammering and the famous dyeing vats.",
    category: "art",
    durationMin: 120,
    distanceKm: 4.0,
    difficulty: "moderate",
    rating: 4.6,
    reviews: 176,
    image: img(IMG.fesTannery),
    stops: [
      {
        id: "nejarine",
        name: "Place el-Nejarine",
        nameAr: "ساحة النجارين",
        category: "art",
        description:
          "The carpenters' square with its ornate fondouk, now a museum of wooden arts, crowned by a fountain.",
        narration:
          "Place el-Nejarine was the woodworkers' square, and the fondouk rising above it housed traveling merchants and their mules. Today it is a museum of the wooden arts. The green-tiled fountain at its center is one of the most photographed in Morocco.",
        narrationFr: "Place el-Nejarine était la place des menuisiers, et le fondouk qui la domine abrite aujourd'hui le musée du bois. Chaque région du Maroc y expose ses portes, ses plafonds, ses coffres. La fontaine au centre est un bijou de zellige restauré.",
        narrationAr: "كانت ساحة النجارين ساحة النجّارين، والفندق الذي يطل عليها يضم اليوم متحف الخشب. كل جهة من المغرب معروضة أبوابُها وأسقفُها وصناديقُها. والنافورة في الوسط جوهرة زليج مرمّمة.",
        coordinates: [-4.9769, 34.0611],
        image: img(IMG.fesStreet, 900),
      },
      {
        id: "seffarine",
        name: "Seffarine Square",
        nameAr: "ساحة الصفارين",
        category: "art",
        description:
          "Coppersmiths hammering in rhythm since the Middle Ages; the sound of Fes made visible.",
        narration:
          "Seffarine Square is the square of the coppersmiths. The ringing you hear has echoed here since the Middle Ages. Each vessel is shaped by two hammers working opposite faces of the same sheet, a rhythm the smiths learn as children.",
        narrationFr: "La place Seffarine est la place des dinandiers. La sonnerie que vous entendez résonne depuis des siècles : chaque coup de marteau sur le cuivre façonne plateaux, théières et lanternes. Achetez l'objet, mais achetez aussi le son.",
        narrationAr: "ساحة الصفارين ساحة النحاسين. الرنين الذي تسمعه يتردد منذ قرون: كل ضربة مطرقة على النحاس تشكّل صواني وإبريقاً ومشكاوات. اشترِ القطعة، واشترِ الصوت كذلك.",
        coordinates: [-4.9748, 34.0592],
        image: img(IMG.fesAlley, 900),
      },
      {
        id: "chouara-crafts",
        name: "Chouara Dye Vats",
        nameAr: "دباغة شوارة",
        category: "art",
        description:
          "The full tannery circuit: workshops where skins become babouche, bags and the famous Fes red leather.",
        narration:
          "In the workshops around the tannery, leather is cut, stitched, and dyed into babouche slippers and bags. The red leather of Fes, colored with poppies and madder, has been a signature of the city for eight centuries.",
        narrationFr: "Dans les ateliers autour de la tannerie, le cuir est coupé, cousu et teint en babouches, poires et sacs. Regardez travailler un artisan du feu : il coud à la main des coutures qui tiendront trente ans.",
        narrationAr: "في الورشات حول الدباغة يُقصَد الجلد ويُخاط ويُصبغ بابوجاً وأحذيةً وحقائب. راقب حرفياً يعمل: يخيط بيده خياطة تدوم ثلاثين سنة.",
        coordinates: [-4.9750, 34.0585],
        image: img(IMG.fesTannery, 900),
      },
      {
        id: "henna-souk",
        name: "Henna Souk",
        nameAr: "سوق الحناء",
        category: "nature",
        description:
          "The herbalist market: pyramids of henna, roses and ghassoul clay under a restored 17th-century canopy.",
        narration:
          "The Henna Souk sits under a wooden canopy rebuilt after the fire of 1840. Herbalists here blend ghassoul clay for hair, dried roses for tea, and henna for hands. Ask for the combination the grandmothers use and enjoy the negotiation.",
        narrationFr: "Le souk au henné s'abrite sous une charpente en cèdre rebâtie après l'incendie de 1840. Les herboristes alignent boules de savon noir, argan et ghassoul. Ici, la cosmétique a mille ans et toujours clients.",
        narrationAr: "يحتمي سوق الحناء بسقف من الأرز أعيد بناؤه بعد حريق 1840. يصف العطارون كرات الصابون البلدي والأركان والغاسول. هنا التجميل عمره ألف عام ولا يزال له زبائنه.",
        coordinates: [-4.9760, 34.0596],
        image: img(IMG.moroccoArch),
      },
    ],
  },
  {
    id: "fes-sweet-panorama",
    cityId: "fes",
    title: "Sweet Fes & Panorama",
    description:
      "A short, gentle walk: pastry lanes of Talaa Seghira, the river viewpoint, and sunset from the southern towers.",
    category: "cafes",
    durationMin: 75,
    distanceKm: 2.8,
    difficulty: "easy",
    rating: 4.5,
    reviews: 98,
    image: img(IMG.cafeMorocco, 900),
    stops: [
      {
        id: "talaa-seghira",
        name: "Talaa Seghira",
        nameAr: "الطالعة الصغرى",
        category: "food",
        description:
          "The little ramp, lined with pastry windows: kaab el ghazal, briouat and sesame chebakia.",
        narration:
          "Talaa Seghira means the small climb, but its pastry windows are serious business. Try kaab el ghazal, gazelle horns, an almond paste crescent wrapped in paper-thin pastry. The good bakers sell out before noon.",
        narrationFr: "Talaa Seghira signifie « la petite montée », mais ses vitrines de pâtisseries sont sérieuses : cornes de gazelle, briouates au miel, chebakia. Le defter des artisans de Fes se paie au poids du sucre, presque.",
        narrationAr: "الطالعة الصغرى تعني «الصعود الصغير»، لكن واجهات الحلويات فيها جدية: كعب الغزال والبريوات والشباكية. حلوى فاس تقريباً تُدفع بوزن السكر.",
        coordinates: [-4.9759, 34.0615],
        image: img(IMG.fesStreet),
      },
      {
        id: "place-rcif",
        name: "Place Rcif",
        nameAr: "ساحة الرصيف",
        category: "cafes",
        description:
          "The bustling square by the river gate, with terrace cafés above the market bustle.",
        narration:
          "Place Rcif has been renovated into a wide terraced square over the medina's river. From the café terraces you can watch the whole commerce of Fes flow past: bread delivery, wedding processions, and the vegetable carts.",
        narrationFr: "La place Rcif a été réaménagée en large esplanade dominant l'oued de la médina. C'est le carrefour des Talas, où taxis et ânes se partagent le bitume. Le soir, les familles y viennent prendre l'air, glace à la main.",
        narrationAr: "أعيد تخطيط ساحة الرصيف ساحةً واسعة تشرف على واد المدينة. إنها مفترق الطالات، تتقاسم فيها الطاكسيات والبغال الأزقة. مساءً يأتي الأهالي يتنسمون الهواء، كلٌّ بآيس كريمه.",
        coordinates: [-4.9740, 34.0595],
        image: img(IMG.cafeMorocco),
      },
      {
        id: "borj-sud",
        name: "Borj Sud Viewpoint",
        nameAr: "برج الجنوب",
        category: "nature",
        description:
          "The southern tower: the whole honeycombed medina and the green tile of its mosques below.",
        narration:
          "From Borj Sud, the entire medina of Fes spreads before you like honeycomb. You can trace the two Talaa ramps you climbed and pick out the green roofs of the madrasas. Stay until the light turns gold; the towers face west.",
        narrationFr: "Du Borj Sud, la médina de Fes se déploie comme un rayon de miel. On distingue les toits de tuiles vertes des mosquées, les cours carrées des médersas et, partout, la mer de terrasses blanchies à la chaux.",
        narrationAr: "من برج الجنوب تنبسط مدينة فاس كخلية نحل. تلمح الأسطح الخضراء للمساجد، وصحون المدارس المربعة، وفي كل مكان بحيرةُ الأسطح المبيّضة.",
        coordinates: [-4.9680, 34.0510],
        image: img(IMG.fesAlley),
      },
    ],
  },
  {
    id: "chefchaouen-blue-pearl",
    cityId: "chefchaouen",
    title: "The Blue Pearl",
    description:
      "Wander the famous blue-washed lanes from the main square up to the Spanish Mosque at golden hour.",
    category: "art",
    durationMin: 90,
    distanceKm: 3.0,
    difficulty: "easy",
    rating: 4.9,
    reviews: 287,
    image: img(IMG.chefchaouenBlue),
    stops: [
      {
        id: "uta-el-hammam",
        name: "Plaza Uta el-Hammam",
        nameAr: "ساحة وطاء الحمام",
        category: "cafes",
        description:
          "The main square at the foot of the kasbah, ringed with cafés facing the Rif mountains.",
        narration:
          "Plaza Uta el-Hammam is the living room of Chefchaouen. Order a coffee, face the mountains, and watch the blue town flow past. Everything here moves at mountain pace, and it would be rude to object.",
        narrationFr: "La place Uta el-Hammam est le salon de Chefchaouen. Commandez un café, facez la montagne, et regardez la ville passer. Les chats ont le droit de cité, les enfants de jeu, et personne ne vous pressera de rendre la table.",
        narrationAr: "ساحة وطاء الحمام صالون شفشاون. اطلب قهوة، استقبل الجبل، وشاهد المدينة تمرّ. للقطط حق المدينة، وللأطفال حق اللعب، ولن يستعجلك أحد على الطاولة.",
        coordinates: [-5.2696, 35.1688],
        image: img(IMG.chefchaouenBlue),
      },
      {
        id: "kasbah-museum",
        name: "Kasbah of Chefchaouen",
        nameAr: "متحف القلعة",
        category: "history",
        description:
          "The 15th-century fortress at the heart of town, with towers, gardens and ethnographic displays.",
        narration:
          "The Kasbah was raised in 1471 to guard against Portuguese incursions on the coast. Climb its tower for the classic view: red tile roofs floating on a sea of blue walls, framed by the Rif.",
        narrationFr: "La kasbah fut élevée en 1471 pour surveiller les incursions portugaises sur la côte. Elle abrite aujourd'hui un musée d'arts populaires du Rif : tissages, poteries, armes et instruments, tout le patrimoine des montagnes bleues.",
        narrationAr: "بُنيت القلعة عام 1471 لمراقبة غارات البرتغاليين على الساحل. تضم اليوم متحفاً للفنون الشعبية للريف: نسيجاً وخزفاً وأسلحة وآلات، تراث الجبال الزرقاء كله.",
        coordinates: [-5.2699, 35.1685],
        image: img(IMG.chefchaouenBlue, 900),
      },
      {
        id: "blue-alleys",
        name: "The Blue Alleys",
        nameAr: "الأزقة الزرقاء",
        category: "art",
        description:
          "The famous lanes of the old town, repainted in shades of indigo each spring by the neighbors.",
        narration:
          "You are inside the postcard. The lanes of the old town are repainted every spring in a hundred shades of blue. Theories disagree: repelling mosquitoes, reflecting light, honoring the sky, or simply beauty. Notice which one you believe.",
        narrationFr: "Vous êtes dans la carte postale. Les ruelles de la vieille ville sont repeintes chaque printemps, un bleu de plus en plus profond à mesure que vous montez. Personne ne sait qui a commencé, ni pourquoi : tout le monde continue.",
        narrationAr: "أنت داخل البطاقة البريدية. تُطلى أزقة المدينة القديمة كل ربيع، ويشتد الأزرق كلما صعدت. لا أحد يعلم من بدأ ولا لماذا: الجميع يواصل.",
        coordinates: [-5.2700, 35.1700],
        image: img(IMG.chefchaouenBlue, 900),
      },
      {
        id: "spanish-mosque",
        name: "Spanish Mosque",
        nameAr: "المسجد الإسباني",
        category: "nature",
        description:
          "A 30-minute hill climb to a ruined mosque platform, the definitive sunset view over the town.",
        narration:
          "The Spanish Mosque was built in the 1920s and never used, but it owns the best sunset in Morocco. The blue town whitens, then pinks, then dims below while the valley fills with violet. Bring a jacket; the Rif evenings arrive quickly.",
        narrationFr: "La mosquée espagnole fut construite dans les années 1920 et jamais utilisée, mais elle possède le meilleur coucher de soleil du Maroc. Montez trente minutes avant l'heure dorée, choisissez votre pierre, et attendez.",
        narrationAr: "بُني المسجد الإسباني في عشرينيات القرن الماضي ولم يُستعمل قط، لكنه يملك أجمل غروب في المغرب. اصعد قبل نصف ساعة من الساعة الذهبية، اختر حجرتك، وانتظر.",
        coordinates: [-5.2735, 35.1656],
        image: img(IMG.desertDunes),
      },
    ],
  },
  {
    id: "chefchaouen-ras-el-ma",
    cityId: "chefchaouen",
    title: "Ras El-Ma Waterside",
    description:
      "Follow the spring that feeds the town: waterfalls, washing stones, aqueduct lanes and the park trail.",
    category: "nature",
    durationMin: 75,
    distanceKm: 2.6,
    difficulty: "easy",
    rating: 4.6,
    reviews: 112,
    image: img(IMG.desertDunes, 900),
    stops: [
      {
        id: "uta-el-hammam-east",
        name: "Plaza Uta el-Hammam",
        nameAr: "ساحة وطاء الحمام",
        category: "cafes",
        description:
          "Start with coffee in the main square, then head east out of the medina gates.",
        narration:
          "Fuel up in the main square. Today you walk uphill, toward the water. Chefchaouen means look at the horns, the two rock peaks above the town; keep them on your right.",
        narrationFr: "Faites le plein dans la place principale. Aujourd'hui, vous marchez vers le haut, vers l'eau. Chefchaouen naît d'une source, et toute la montée qui suit suit la pente de cette naissance.",
        narrationAr: "تزوّد بالطاقة في الساحة الرئيسية. اليوم تسير نحو الأعلى، نحو الماء. وُلدت شفشاون من نبع، وكل الصعود التالي يتبع ميلادها.",
        coordinates: [-5.2696, 35.1688],
        image: img(IMG.chefchaouenBlue),
      },
      {
        id: "ras-el-ma",
        name: "Ras El-Ma Spring",
        nameAr: "نبع رأس الماء",
        category: "nature",
        description:
          "The mountain spring where the town's water emerges, channeled past the old public washing stones.",
        narration:
          "Ras El-Ma is the spring that made the town possible. Women still wash rugs on the flat stones here, and the water runs cold enough to sting. The channel system feeding the town is centuries old and still works without a single pump.",
        narrationFr: "Ras El-Ma est la source qui a rendu la ville possible. Les femmes y lavent encore les tapis sur les pierres, et le petit canal qui court à côté de vous alimente les fontaines de la médina depuis cinq siècles.",
        narrationAr: "رأس الماء هو النبع الذي جعل المدينة ممكنة. لا تزال النساء يغسلن البسط على الحجارة، والقناة الصغيرة التي تجري بجانبك تُروي نافورات المدينة منذ خمسة قرون.",
        coordinates: [-5.2637, 35.1708],
        image: img(IMG.desertDunes),
      },
      {
        id: "aqueduct-lane",
        name: "The Aqueduct Lane",
        nameAr: "زقاق السقّاية",
        category: "nature",
        description:
          "Follow the water channel back through gardens and fig terraces below the medina walls.",
        narration:
          "This lane runs beside the open aqueduct, past terraced gardens of figs and olives. The sound of running water follows you the whole way. It is the medina's oldest infrastructure, still keeping the town alive.",
        narrationFr: "Ce sentier longe l'aqueduc à ciel ouvert, entre des jardins en terrasses de figuiers et d'oliviers. L'eau court plus vite que vous, ce qui est le propre de l'eau des montagnes. Suivez-la jusqu'aux remparts.",
        narrationAr: "يمتد هذا الدرب بمحاذاة القناة المفتوحة، بين مدرّجات من التين والزيتون. يجري الماء أسرع منك، وهذا شأن ماء الجبال. اتبعه حتى الأسوار.",
        coordinates: [-5.2660, 35.1700],
        image: img(IMG.chefchaouenBlue, 900),
      },
      {
        id: "medina-walls",
        name: "Medina Walls, Bab el-Ain",
        nameAr: "أسوار المدينة",
        category: "history",
        description:
          "Re-enter through the old gate under the restored ramparts guarding the spring road.",
        narration:
          "Bab el-Ain lets you back into the medina under the western ramparts. These walls once closed at dusk, when the spring road belonged to the leopards of the Rif. Today they close only for your photographs.",
        narrationFr: "Bab el-Ain vous rend à la médina sous les remparts ouest. Ces murailles portent la signature des restaurations successives, dont une inscription hollandaise gravée par des prisonniers du dix-septième siècle.",
        narrationAr: "يعيدك باب العين إلى المدينة تحت الأسوار الغربية. تحمل هذه الجدران بصمات ترميمات متعاقبة، منها نقش هولندي حفره أسرى في القرن السابع عشر.",
        coordinates: [-5.2680, 35.1700],
        image: img(IMG.moroccoArch, 900),
      },
    ],
  },
  {
    id: "chefchaouen-rif-table",
    cityId: "chefchaouen",
    title: "A Rif Table",
    description:
      "A slow food loop of the old town: mountain tagines, goat cheese, mint tea and honey-sweet pastries.",
    category: "food",
    durationMin: 60,
    distanceKm: 2.0,
    difficulty: "easy",
    rating: 4.4,
    reviews: 84,
    image: img(IMG.cafeMorocco, 900),
    stops: [
      {
        id: "souika-market",
        name: "Souika Market",
        nameAr: "سوق الصويقة",
        category: "food",
        description:
          "The daily market lane: mountain goats' cheese, wild thyme, and jars of Rif honey.",
        narration:
          "The Souika is the town's own market, where the mountains trade with the town. Look for the fresh goat cheese, the dried mint in bulk, and dark jars of thyme honey. What you cannot name, point at and smile.",
        narrationFr: "La Souika est le marché propre de la ville, où les montagnes commercent avec elle. Paniers de cactus, fromages de chèvre au Rif, jarres de huile d'olive : tout se vend encore au poids et à la voix.",
        narrationAr: "الصويقة سوق المدينة الأهلي، تبايعها فيه الجبال. سلال التين الشوكي، وأجبان الماعز الريفية، وقِرَد زيت الزيتون: ما يزال كل شيء يُباع بالوزن والصوت.",
        coordinates: [-5.2700, 35.1675],
        image: img(IMG.fesTannery, 900),
      },
      {
        id: "hammam-oven",
        name: "The Bread Lane",
        nameAr: "أفران الخبز",
        category: "food",
        description:
          "Where families still bring risen dough to the communal wood-fired oven each afternoon.",
        narration:
          "In this lane, families carry their risen dough to the communal oven before lunch. Watch the baker toss each loaf onto the peel by memory, and try the warm khobz crust while it is still singing.",
        narrationFr: "Dans cette ruelle, les familles portent leur pâte levée au four communal avant le déjeuner. Un numéro de tuile remplace le ticket ; on paie au pain, littéralement. L'odeur est la plus honnête du monde.",
        narrationAr: "في هذا الزقاق تحمل الأسر عجينها المتخمّر إلى الفرن الجماعي قبل الغداء. قطعةُ قرميدٍ بدل التذكرة، والدفع بالخبز حرفياً. والرائحة أصدق ما في الدنيا.",
        coordinates: [-5.2690, 35.1695],
        image: img(IMG.marrakechRiad, 900),
      },
      {
        id: "tagine-square",
        name: "Plaza Tagines",
        nameAr: "ساحة الطاجين",
        category: "food",
        description:
          "Small grills cooking mountain lamb tagine with preserved lemon, olives and peppers.",
        narration:
          "The small grills around the square cook one dish and cook it well: lamb tagine with preserved lemon, the signature of the Rif. Order one with bread, not cutlery, and take your time. Nobody here is waiting for your table.",
        narrationFr: "Les petits grils autour de la place ne cuisinent qu'un plat, et le cuisinent bien : tajine d'agneau aux pruneaux, la signature du Rif. Commandez-le avec du pain, sans couverts, et prenez votre temps. Personne n'attend votre table.",
        narrationAr: "لا تطبخ الشوايات الصغيرة حول الساحة سوى طبق واحد وتتقنه: طاجين اللحم بالبرقوق، توقيع الريف. اطلبه بالخبز دون ملاعق، وخذ وقتك. لا أحد ينتظر طاولتك.",
        coordinates: [-5.2698, 35.1690],
        image: img(IMG.desertDunes, 900),
      },
      {
        id: "tea-terrace",
        name: "Tea Terrace",
        nameAr: "شرفة الشاي",
        category: "cafes",
        description:
          "Finish above the blue lanes with gunpowder mint tea, poured high into painted glasses.",
        narration:
          "End on a terrace with a pot of gunpowder tea. In Morocco, tea is not a drink; it is a ceremony of welcome poured three times: the first glass bitter as life, the second sweet as love, the third gentle as death. Sit long enough to try all three.",
        narrationFr: "Terminez en terrasse avec une théière de gunpowder. Au Maroc, le thé n'est pas une boisson : c'est une cérémonie d'accueil versée trois fois, l'amère comme la vie, la douce comme l'amour, la douce comme la mort. Restez assez pour goûter aux trois.",
        narrationAr: "أنهِ جولتك على شرفة مع إبريق شاي البارود. في المغرب الشاي ليس شراباً: إنه مراسم ترحيب تُسكب ثلاث مرات، الأولى مُرّة كالحياة والثانية حلوة كالحب والثاثة لطيفة كالموت. ابقَ حتى تتذوق الثلاث.",
        coordinates: [-5.2705, 35.1698],
        image: img(IMG.cafeMorocco),
      },
    ],
  },
  {
    id: "casablanca-medina-art-deco",
    cityId: "casablanca",
    title: "Medina & Art Deco",
    description:
      "From the 18th-century Sqala ramparts down the spine of the city: a morning market, colonial arcades and the art deco facades that made Casablanca a modernist capital.",
    category: "history",
    durationMin: 105,
    distanceKm: 3.8,
    difficulty: "easy",
    rating: 4.6,
    reviews: 174,
    image: img(IMG.moroccoRooftop),
    stops: [
      {
        id: "sqala-casablanca",
        name: "Sqala de la Ville",
        nameAr: "حصن الصقالة",
        category: "history",
        description:
          "Rust-coloured ramparts facing the ocean, with brass cannons once aimed at raiders and a peaceful artillery terrace above.",
        narration:
          "These ochre walls are the Sqala, built in the 1770s to guard the white city. Climb the ramp and feel the trade wind: Casablanca's nickname, Dar el Beida, the white house, comes from these sun-bleached fortifications. From here the medina unrolls inland in low, lime-washed houses.",
        narrationFr: "Ces remparts ocre sont la Sqala, bâtie dans les années 1770 pour défendre la ville blanche. Montez sur la plateforme : les canons portugais pointent encore la mer, et la médina se déroule vers l'intérieur en maisons basses chaulées.",
        narrationAr: "هذه الأسوار المغبرة هي الصقالة، بُنيت في سبعينيات القرن الثامن عشر لحماية المدينة البيضاء. اصعد المنصة: ما تزال المدافع البرتغالية تشير إلى البحر، وتنساب المدينة العتيقة داخلاً ببيوتها المبيّضة.",
        coordinates: [-7.5905, 33.5962],
        image: img(IMG.moroccoArch),
      },
      {
        id: "central-market",
        name: "Central Market",
        nameAr: "السوق المركزي",
        category: "food",
        description:
          "The city's pantry since 1920s: pyramids of olives, oysters from Dakhla and bunches of mint still wet from the souk.",
        narration:
          "The Central Market is where Casablanca eats before it decides anything. Fishermen from the Atlantic port deliver at dawn, and by nine the stalls are towers of oysters, sardines and sea urchins. Buy a paper cone of fried sardines and eat it standing, like a local.",
        narrationFr: "Le marché central est là où Casablanca mange avant de décider quoi que ce soit. Les pêcheurs de l'Atlantique livrent à l'aube, et à neuf heures les étals sont des tours d'huîtres, de sardines et d'oursins. Achetez un cornet de sardines frites et mangez-le debout.",
        narrationAr: "السوق المركزي هو المكان الذي تأكل فيه الدار البيضاء قبل أن تقرر أي شيء. يوصل صيادو الأطلسي صيدهم فجراً، وفي التاسعة تصبح الأكشاك أبراجاً من المحار والسردين وقنفذ البحر. اشترِ كيس سردين مقلي وكُله واقفاً.",
        coordinates: [-7.5932, 33.5917],
        image: img(IMG.marrakechLamps),
      },
      {
        id: "mohammed-v-square",
        name: "Place Mohammed V",
        nameAr: "ساحة محمد الخامس",
        category: "history",
        description:
          "The administrative heart of the protectorate era, a fountain square ringed with Moorish-revival arcades, clocktowers and pigeons.",
        narration:
          "This square is a open-air museum of 1930s architecture, where French engineers borrowed zellige, arches and green tiled roofs and rebuilt them at city scale. The fountain in the centre anchors the alignment of Casablanca's main boulevards, a civic gesture carved in stone.",
        narrationFr: "Cette place est un musée en plein air des années 1930, où les ingénieurs français empruntaient zelliges, arcs et toits verts et les rebâtissaient à l'échelle de la ville. La fontaine du centre aligne les grands boulevards de Casablanca : un geste civique taillé dans la pierre.",
        narrationAr: "هذه الساحة متحف مفتوح لثلاثينيات القرن الماضي، اقترض فيها المهندسون الفرنسيون الزليج والأقواس والأسطح الخضراء وأعادوا بناءها بمقياس المدينة. النافورة في الوسط تُحاذي شوارع الدار البيضاء الكبرى: إيماءة مدنية منقوشة في الحجر.",
        coordinates: [-7.5955, 33.5885],
        image: img(IMG.moroccoArch),
      },
      {
        id: "art-deco-boulevard",
        name: "Boulevard Mohammed V Facades",
        nameAr: "شارع محمد الخامس",
        category: "art",
        description:
          "A free gallery walk of art deco balconies, nautical details and cinema facades, ending at the rounded corner of the Rex.",
        narration:
          "Look up as you walk. Casablanca holds one of the largest collections of art deco and art nouveau facades in the world, drawn up in the 1930s by architects who believed a modern city could still be a beautiful one. Rounded corners, porthole windows, ship-like railings: the whole street leans towards the sea.",
        narrationFr: "Levez les yeux en marchant. Casablanca possède l'une des plus vastes collections de façades art déco du monde, dessinées dans les années 1930 par des architectes qui croyaient qu'une ville moderne pouvait rester belle. Angles arrondis, hublots, garde-corps de navire : toute la rue penche vers la mer.",
        narrationAr: "ارفع بصرك وأنت تسير. تملك الدار البيضاء واحدة من أضخم مجموعات واجهات الآرت ديكو في العالم، رسمها معماريو الثلاثينيات الذين ظنوا أن مدينة حديثة يمكن أن تبقى جميلة. زوايا دائرية ونوافذ سفينة ودرابزين بحري: الشارع كله يميل نحو البحر.",
        coordinates: [-7.598, 33.588],
        image: img(IMG.moroccoDoor),
      },
    ],
  },
  {
    id: "casablanca-habous-crafts",
    cityId: "casablanca",
    title: "Habous, the New Medina",
    description:
      "The 1930s 'new medina' of the Habous quarter: a planned medina with arcaded souks, the Mahkama's carved courtyard and views of the Royal Palace gates.",
    category: "art",
    durationMin: 85,
    distanceKm: 2.6,
    difficulty: "easy",
    rating: 4.5,
    reviews: 121,
    image: img(IMG.moroccoDoor),
    stops: [
      {
        id: "habous-entrance",
        name: "Quartier Habous",
        nameAr: "حي الحبوس",
        category: "history",
        description:
          "A medina designed on a drawing board: low arcades, clean lanes and olives trees, blending Fez tradition with 1930s urbanism.",
        narration:
          "Welcome to the Habous, a medina that was drafted like a garden city. French urbanists and Moroccan master builders worked side by side in the 1930s to resettle families from the crowded old town. The result is an unusual harmony: all the craft of an ancient medina, laid out on a rational grid.",
        narrationFr: "Bienvenue aux Habous, une médina dessinée sur plan. Urbanistes français et maîtres d'œuvre marocains ont travaillé ensemble dans les années 1930 pour reloger les familles du vieux centre. Résultat : tout l'artisanat d'une médina ancienne, posé sur une trame rationnelle.",
        narrationAr: "مرحباً بك في الحبوس، مدينة عتيقة رُسمت على المسطرة. عمل مخططون فرنسيون وبنّاؤون مغاربة معاً في الثلاثينيات لإسكان أسر المركز القديم. النتيجة: حِرفة مدينة عتيقة كاملة على شبكة عقلانية.",
        coordinates: [-7.6225, 33.5835],
        image: img(IMG.moroccoDoor),
      },
      {
        id: "habous-souk",
        name: "Habous Souks",
        nameAr: "أسواق الحبوس",
        category: "art",
        description:
          "Bookbinders, brass workers and olive stalls under white arcades, quieter than the imperial-city souks.",
        narration:
          "The souks of the Habous specialise in the useful arts: bookbinding, leather, brass trays and olive oil pressed in the surrounding plains. Notice how calm it feels; the arcade architecture keeps the sun off the stalls and the pace slow. This is where Casablanca families shop for weddings.",
        narrationFr: "Les souks des Habous se spécialisent dans les arts utiles : reliure, cuir, plateaux de cuivre et huile d'olive des plaines voisines. Remarquez le calme : l'architecture des arcades protège les étals du soleil et le rythme de la lenteur. C'est ici que Casablanca s'habille pour les noces.",
        narrationAr: "تتخصص أسواق الحبوس في الفنون النافعة: التجليد والجلد وصواني النحاس وزيت الزيتون من السهول. لاحظ الهدوء: عمارة الأروقة تقي الدكاكين من الشمس وتحفظ إيقاع التمهّل. هنا تستعد الدار البيضاء للأعراس.",
        coordinates: [-7.6215, 33.5845],
        image: img(IMG.marrakechLamps, 900),
      },
      {
        id: "mahkama-casablanca",
        name: "Mahkama du Pacha",
        nameAr: "محكمة الباشا",
        category: "history",
        description:
          "A ceremonial law court of carved cedar, stucco lace and marble floors, one of the finest Moorish-revival interiors in the city.",
        narration:
          "The Mahkama du Pacha was built to impress, and it does. Every surface is hand-carved: cedar ceilings, stucco lacework, zellige wainscoting. It functioned as a tribunal and reception hall for the pasha's guests. If it is open, step inside to the courtyard; the scale rewards the detour.",
        narrationFr: "La Mahkama du Pacha fut bâtie pour impressionner, et elle y parvient. Chaque surface est taillée à la main : plafonds de cèdre, dentelles de stuc, lambris de zellige. Tribunal et salle de réception du pacha, sa cour intérieure vaut à elle seule le détour.",
        narrationAr: "بُنيت محكمة الباشا لتبهِر، وهي تبهر. كل سطح فيها منقوش باليد: أسقف من الأرز وجصٌّ مخرّم وزليج. كانت محكمةً وقاعة استقبال الباشا، وصحنها وحده يستحق الزيارة.",
        coordinates: [-7.6218, 33.5832],
        image: img(IMG.moroccoArch),
      },
      {
        id: "palace-avenue",
        name: "Royal Palace Gates",
        nameAr: "بوابة القصر الملكي",
        category: "history",
        description:
          "The gilded gates of Casablanca's working royal palace, framed by orange-tree avenues and immaculate guards.",
        narration:
          "These green and gold gates guard the Casablanca residence of the King, used for state visits and Friday prayers. You cannot enter, and you should not linger with a camera, but the avenue of orange trees leading to the gates is one of the city's most elegant walks.",
        narrationFr: "Ces portes vertes et or gardent la résidence du Roi à Casablanca, réservée aux visites d'État et à la prière du vendredi. On n'y entre pas, et on n'y photographie pas, mais l'avenue d'orangers qui y mène est l'une des plus élégantes promenades de la ville.",
        narrationAr: "تحرس هذه الأبواب الخضراء والذهبية مقر الملك في الدار البيضاء، المخصص للزيارات الرسمية وصلاة الجمعة. لا دخول ولا تصوير، لكن جادة البرتقال المؤدية إليها من أرقى ممرات المدينة.",
        coordinates: [-7.621, 33.5858],
        image: img(IMG.moroccoDoor),
      },
    ],
  },
  {
    id: "casablanca-atlantic-monument",
    cityId: "casablanca",
    title: "Mosque to Corniche",
    description:
      "The monumental Hassan II Mosque at the water's edge, then a long, breezy Atlantic stroll down the Ain Diab corniche to the lighthouse.",
    category: "nature",
    durationMin: 160,
    distanceKm: 6.2,
    difficulty: "moderate",
    rating: 4.7,
    reviews: 258,
    image: img(IMG.moroccoRooftop),
    stops: [
      {
        id: "hassan-ii-mosque",
        name: "Hassan II Mosque",
        nameAr: "مسجد الحسن الثاني",
        category: "history",
        description:
          "The largest mosque in Morocco, its 210-metre minaret rising directly over the Atlantic on a platform open to the sea below.",
        narration:
          "You are standing before one of the tallest minarets on Earth, inaugurated in 1993. The mosque is built over the ocean, its floor glass in places, so worshippers pray above the waves. Six thousand craftsmen carved its marble, cedar and zellige by hand. Non-Muslims may visit on guided tours outside prayer times.",
        narrationFr: "Vous voici devant l'un des plus hauts minarets du monde, inauguré en 1993. La mosquée est construite sur l'océan, son plancher vitré par endroits, et les fidèles prient au-dessus des vagues. Six mille artisans ont sculpté son marbre, son cèdre et son zellige à la main.",
        narrationAr: "أنت الآن أمام واحدة من أعلى الصوامع في العالم، افتُتحت عام 1993. المسجد مبني فوق المحيط، وأرضه زجاجية في مواضع، فيصلي المصلون فوق الأمواج. ستة آلاف صانع نحتوا رخامه وأرزه وزليجه بأيديهم.",
        coordinates: [-7.6266, 33.6083],
        image: img(IMG.moroccoArch),
      },
      {
        id: "ain-diab-corniche",
        name: "Ain Diab Corniche",
        nameAr: "كورنيش عين الذئاب",
        category: "nature",
        description:
          "Casablanca's seaside promenade: beach clubs, surf schools and a flat walkway with the trade wind at your back.",
        narration:
          "The corniche is Casablanca's exhale. On any Friday afternoon the whole city seems to walk here, between the cafés of Ain Diab and the surf breaking on the sand. Keep the sea on your left and let the rhythm of the beach clubs, joggers and fishermen mark your pace.",
        narrationFr: "La corniche est l'expiration de Casablanca. Un vendredi sur deux, la ville entière semble marcher ici, entre les cafés d'Aïn Diab et la houle. Gardez la mer à main gauche et laissez le rythme des beach-clubs et des surfeurs régler votre pas.",
        narrationAr: "الكورنيش هو زفرة الدار البيضاء. كل جمعة يبدو أن المدينة كلها تمشي هنا بين مقاهي عين الذئاب وأمواج البحر. اترك البحر عن يسارك ودع إيقاع النوادي والراكبين يضبط خطوك.",
        coordinates: [-7.674, 33.593],
        image: img(IMG.desertDunes, 900),
      },
      {
        id: "el-hank-lighthouse",
        name: "El Hank Lighthouse",
        nameAr: "منارة الهانك",
        category: "nature",
        description:
          "The art deco sentinel at the end of the corniche, with rock pools and the best sunset platform in the city.",
        narration:
          "The El Hank lighthouse has counted the waves since 1919. Around its base, low rocks trap tidal pools where children hunt crabs at low tide. Face west, and there is nothing between you and the Americas. Stay for the sunset; Casablanca saves its best light for this exact spot.",
        narrationFr: "Le phare d'El Hank compte les vagues depuis 1919. Autour de sa base, les rochers piègent des marées d'crevettes que les enfants pêchent à marée basse. Face à l'ouest, rien ne vous sépare des Amériques. Restez pour le coucher : Casablanca garde sa meilleure lumière pour ici.",
        narrationAr: "يعدّ منارة الهانك الأمواج منذ 1919. حول قاعدته تحجز الصخور بركَ مدٍّ يصطاد فيها الأولاد القشريات عند الجزر. أمام الغرب لا يفصلك عن الأمريكتين شيء. ابقَ للغروب: الدار البيضاء تدّخر أفضل ضوئها لهنا.",
        coordinates: [-7.687, 33.5918],
        image: img(IMG.moroccoRooftop),
      },
    ],
  },
  {
    id: "rabat-oudayas-kasbah",
    cityId: "rabat",
    title: "Kasbah of the Oudayas",
    description:
      "The blue-and-white Andalusian kasbah above the Bou Regreg: its monumental gate, the gardens, the pirate alley and the café terrace over the river mouth.",
    category: "history",
    durationMin: 75,
    distanceKm: 2.1,
    difficulty: "easy",
    rating: 4.8,
    reviews: 203,
    image: img(IMG.moroccoRooftop),
    stops: [
      {
        id: "bab-oudaya",
        name: "Bab Oudaya",
        nameAr: "باب الأوداية",
        category: "history",
        description:
          "One of the most photographed gates in Morocco, carved in Almohad sandstone and deliberately turned towards the river.",
        narration:
          "This is the ceremonial gate of the Oudayas kasbah, built by the Almohads in the 12th century. Its richly carved horseshoe arch was meant to impress arriving dignitaries sailing up the Bou Regreg. Note the deliberate turn just inside: defenders could trap anyone who forced the door.",
        narrationFr: "Voici la porte cérémonielle de la kasbah des Oudayas, élevée par les Almohades au douzième siècle. Son arc richement sculpté visait à impressionner les dignitaires remontant le Bouregreg. Notez le coude juste derrière : les défenseurs pouvaient y piéger quiconque forçait la porte.",
        narrationAr: "هذه البوابة الاحتفالية لقصبة الأوداية، شيّدها الموحدون في القرن الثاني عشر. قوسها الغني بالنقش كان يبهر الوفود الصاعدة من أبي رقراق. لاحظ الانعطافة خلفها مباشرة: كان المدافعون يكمنون فيها لكل من اقتحم الباب.",
        coordinates: [-6.8372, 34.0335],
        image: img(IMG.moroccoArch),
      },
      {
        id: "andalusian-gardens",
        name: "Andalusian Gardens",
        nameAr: "الحدائق الأندلسية",
        category: "nature",
        description:
          "A 20th-century garden in the Moorish manner: orange trees, fountains and bougainvillea shading strollers and cats.",
        narration:
          "These gardens were laid out in the 1910s within the kasbah's old muster grounds. Their symmetry, water and shade follow the Andalusian idea of paradise as a garden. Cats of the kasbah consider themselves the true owners; you are a guest. Sit on a bench and watch the light through the leaves.",
        narrationFr: "Ces jardins furent plantés dans les années 1910 sur l'ancien terrain de parade de la kasbah. Leur symétrie, leur eau et leur ombre suivent l'idée andalouse du paradis comme jardin. Les chats de la kasbah s'en estiment propriétaires ; vous n'êtes qu'un invité. Asseyez-vous et regardez la lumière filtrer.",
        narrationAr: "غُرست هذه الحدائق في عشرينيات القرن الماضي فوق ساحة العرض القديمة للقصبة. تتبع تناظرُها وماؤُها وظلُّها الفكرةَ الأندلسية عن الجنة كحديقة. قطط القصبة تعتبر نفسها المالكة، وأنت مجرد ضيف. اجلس وراقب الضوء يتسرب.",
        coordinates: [-6.8378, 34.0323],
        image: img(IMG.marrakechRiad),
      },
      {
        id: "kasbah-lane",
        name: "Pirates' Alley",
        nameAr: "درب القصبة",
        category: "history",
        description:
          "The steep, blue-washed lane of the corsair quarter, once home to sailors who raided as far as Cornwall.",
        narration:
          "This lane climbs through houses painted blue and white, a reminder of the Andalusian refugees who settled here. In the 17th century the Republic of Bou Regreg launched corsair fleets from just below; Rabat's pirates were famous from Salé to the coasts of England. The view from the terrace ahead repays every step.",
        narrationFr: "Cette ruelle grimpe entre des maisons bleues et blanches, mémoire des réfugiés andalous qui s'y installèrent. Au dix-septième siècle, la république du Bouregreg armait ses corsaires juste en dessous. La vue du haut rembourse chaque marche.",
        narrationAr: "يصعد هذا الدرب بين بيوت زرقاء وبيضاء، ذكرى اللاجئين الأندلسيين الذين سكنوها. في القرن السابع عشر كانت جمهورية أبي رقراق تجهّز قراصنتها أسفل الوادي. ومنظر الأعلى يسدد ثمن كل درجة.",
        coordinates: [-6.8382, 34.033],
        image: img(IMG.fesAlley),
      },
      {
        id: "oudayas-cafe",
        name: "Café des Oudayas",
        nameAr: "مقهى الأوداية",
        category: "cafes",
        description:
          "A mint tea on the terrace above the river mouth, watching surfers and fishermen cross the Bou Regreg bar.",
        narration:
          "End the walk where the kasbah ends: over the river. The café terrace hangs above the Bou Regreg, facing Salé across the water. Order mint tea, lean on the rail, and watch the breakers roll across the bar where the river meets the Atlantic. Rabat has no better seat.",
        narrationFr: "Terminez là où s'arrête la kasbah : au-dessus du fleuve. La terrasse du café surplombe le Bouregreg, face à Salé. Commandez un thé, penchez-vous sur la rambarde, et regardez les barres franchir l'embouchure. Rabat n'a pas meilleur siège.",
        narrationAr: "أنهِ جولتك حيث تنتهي القصبة: فوق النهر. ترتفع شرفة المقهى فوق أبي رقراق قُبالة سلا. اطلب شاياً، اتكئ على الدرابزين، وراقب الأمواج تجتاز المصبّ. لا مقعد أفضل في الرباط.",
        coordinates: [-6.8386, 34.0336],
        image: img(IMG.cafeMorocco),
      },
    ],
  },
  {
    id: "rabat-royal-monuments",
    cityId: "rabat",
    title: "Towers, Tombs & Ruins",
    description:
      "The monumental axis of Rabat: the Roman and Merinid ruins of Chellah, the unfinished Hassan Tower and the marble Mausoleum of Mohammed V.",
    category: "history",
    durationMin: 110,
    distanceKm: 3.5,
    difficulty: "easy",
    rating: 4.7,
    reviews: 187,
    image: img(IMG.moroccoArch),
    stops: [
      {
        id: "chellah-necropolis",
        name: "Chellah Necropolis",
        nameAr: "شالة",
        category: "history",
        description:
          "A walled Roman city later turned into a royal Merinid cemetery, now a garden of storks, ruins and spring roses.",
        narration:
          "Inside these walls, layer upon layer: a Roman port town called Sala, then a Merinid royal necropolis with mosque and minaret. Since then, nature took over, and storks nest on every high stone. In spring, the gardens flood with roses. Walk slowly; this is a place built for leaving the world outside.",
        narrationFr: "Derrière ces murailles, couche sur couche : une ville romaine nommée Sala, puis une nécropole royale mérinide. Depuis, la nature a repris la main, et les cigognes nichent sur chaque pierre haute. Au printemps, les roses débordent les ruines. Marchez lentement : ce lieu fut fait pour laisser le monde dehors.",
        narrationAr: "خلف هذه الجدران طبقة فوق طبقة: مدينة رومانية اسمها سالا ثم جِبانة ملكية مرينية. منذئذ استولت الطبيعة، وتعشش اللقالق على كل حجر مرتفع. في الربيع تفور الورود على الأنقاض. امشِ رويداً: بُني هذا المكان ليترك العالم خارجه.",
        coordinates: [-6.813, 34.0065],
        image: img(IMG.marrakechRiad),
      },
      {
        id: "hassan-tower",
        name: "Hassan Tower",
        nameAr: "صومعة حسان",
        category: "history",
        description:
          "The 44-metre stump of Yaqub al-Mansur's dream mosque, whose completed minaret would have been the world's tallest.",
        narration:
          "Yaqub al-Mansur began a mosque here in the 1190s of a scale no medieval ruler had attempted: a prayer hall for twenty thousand, a minaret to out-reach everything. His death left the dream unfinished, and earthquakes levelled the hall. What remains is this tower of orange sandstone, ramped and carved, still perfectly plumb after eight centuries.",
        narrationFr: "Yaqub al-Mansur entreprit ici dans les années 1190 une mosquée qu'aucun souverain médiéval n'avait tentée : une salle pour vingt mille fidèles, un minaret pour dominer tous les autres. Sa mort laissa le rêve inachevé, et les séismes ont abattu la salle. Reste cette tour d'ocre, rampe et sculptée, toujours parfaitement verticale après huit siècles.",
        narrationAr: "شرع يعقوب المنصور هنا في تسعينيات القرن الثاني عشر في مسجد لم يجربه حاكم وسطي: قاعة لعشرين ألف مصلٍّ وصومعة تعلو كل الصوامع. تركه موته حلماً ناقصاً، والزلازل هدمت القاعة. بقيت هذه الصومعة الملحاء المنحوتة، عمودية تماماً بعد ثمانية قرون.",
        coordinates: [-6.822, 34.0203],
        image: img(IMG.moroccoArch),
      },
      {
        id: "mausoleum-mohammed-v",
        name: "Mausoleum of Mohammed V",
        nameAr: "ضريح محمد الخامس",
        category: "history",
        description:
          "A modern masterpiece in white marble and green tile, resting place of the kings who led Morocco to independence.",
        narration:
          "This square mausoleum, completed in 1971, holds Mohammed V, the sultan the French exiled and the nation brought home. A guard of royal horsemen stands at the door; inside, a single slab of granite rests beneath a dome of cedar and gold. The simplicity of the interior is its eloquence.",
        narrationFr: "Ce mausolée carré, achevé en 1971, abrite Mohammed V, le sultan que la France exila et que la nation ramena. Des cavaliers montent la garde à la porte ; à l'intérieur, une dalle de granit repose sous une coupole de cèdre et d'or. La sobriété du lieu est son éloquence.",
        narrationAr: "هذا الضريح المربع، المكتمل عام 1971، يضم محمد الخامس، السلطان الذي نفته فرنسا وأعاده الوطن. خيّالة يحرسون الباب، وفي الداخل لوحُ غرانيت يرقد تحت قبة من الأرز والذهب. بساطة المكان هي بلاغته.",
        coordinates: [-6.8226, 34.0208],
        image: img(IMG.moroccoDoor),
      },
    ],
  },
  {
    id: "rabat-medina-souks",
    cityId: "rabat",
    title: "Medina Tastes & Crafts",
    description:
      "A working, unhurried medina: enter through Bab el Had, browse the wool souk of the weavers and finish among the consuls' street spice stalls.",
    category: "food",
    durationMin: 90,
    distanceKm: 2.4,
    difficulty: "easy",
    rating: 4.4,
    reviews: 96,
    image: img(IMG.marrakechLamps),
    stops: [
      {
        id: "bab-el-had",
        name: "Bab el Had",
        nameAr: "باب الحد",
        category: "history",
        description:
          "The eastern gate of the Almohad wall, its arch still framing the medina's principal street and its evening rush.",
        narration:
          "Bab el Had, the Sunday gate, was for centuries the ceremonial entrance of Rabat's medina. Today it frames traffic and the daily theater of the souk: hand-carts of bread, tailors, and the barber who has cut hair under the wall for forty years. Pass through and follow the slope uphill.",
        narrationFr: "Bab el-Had, la porte du dimanche, fut pendant des siècles l'entrée cérémonielle de la médina de Rabat. Elle encadre aujourd'hui le théâtre quotidien du souk : charrettes de pain, tailleurs, et le coiffeur qui rase sous la muraille depuis quarante ans. Passez et remontez la pente.",
        narrationAr: "باب الحد، بوابة الأحد، كان لقرون المدخل الاحتفالي لمدينة الرباط. اليوم يؤطر مسرح السوق اليومي: عربات الخبز والخياطين والحلاق الذي يحلق تحت السور منذ أربعين سنة. اعبر واصعد المنحدر.",
        coordinates: [-6.8425, 34.0185],
        image: img(IMG.moroccoDoor),
      },
      {
        id: "souk-el-ghezel",
        name: "Souk El Ghezel",
        nameAr: "سوق الصوف",
        category: "art",
        description:
          "The wool market where Rabat's famous carpets were once traded, still lined with weavers and natural-dyed yarns.",
        narration:
          "Rabat carpets, with their ivory ground and deep red borders, were woven from wool bought in this very souk. The weavers' guild survives; in side lanes you can still hear the clack of horizontal looms. Feel a natural-dyed skein of wool: madder red, pomegranate, indigo. The palette of the city, hanging in hanks.",
        narrationFr: "Les tapis de Rabat, à fond ivoire et bordures rouge profond, étaient tissés de laine achetée dans ce souk même. La corporation des tisserands survit ; dans les ruelles voisines, on entend encore le claquement des métiers. Touchez un écheveau teint naturel : garance, grenade, indigo. La palette de la ville, suspendue en brins.",
        narrationAr: "بُسط الرباط، ببياضها العاجي وحواشيها القرمزية، نُسِجت من صوف يُشترى من هذا السوق نفسه. نقابة النسّاجين باقية، وفي الأزقة المجاورة يُسمع ركيز المكائن. المس خيطاً مصبوغاً بالطبيعي: فُوّة ورمان ونيل. لوحة المدينة معلّقة خُصَلاً.",
        coordinates: [-6.839, 34.0215],
        image: img(IMG.marrakechLamps),
      },
      {
        id: "rue-des-consuls",
        name: "Rue des Consuls",
        nameAr: "شارع القناصل",
        category: "history",
        description:
          "The street where foreign diplomats were once required to live, now a run of shops, spice cones and sweet-makers.",
        narration:
          "Under the old order, every foreign consul had to reside on this single street, within easy reach of the sultan's tax on their trade. The diplomats are long gone, and the street now belongs to spice sellers, cloth merchants and stalls of chebakia, the sesame flower fried for weddings and Ramadan nights.",
        narrationFr: "Sous l'ancien ordre, tout consul étranger devait résider dans cette seule rue, à portée de l'impôt du sultan. Les diplomates ont disparu, et la rue appartient désormais aux épiciers, aux marchands d'étoffes et aux étals de chebakia, la fleur de sésame frite pour les noces.",
        narrationAr: "في النظام القديم كان على كل قنصل أجنبي أن يسكن هذا الشارع وحده، في متناول ضريبة السلطان. رحل الدبلوماسيون، وصار الشارع للعطارين وبائعي الأقمشة وأكشاك الشباكية، زهرة السمسم المقلية للأعراس.",
        coordinates: [-6.838, 34.025],
        image: img(IMG.fesStreet),
      },
      {
        id: "medina-tea-house",
        name: "Médina Tea House",
        nameAr: "مقهى المدينة",
        category: "cafes",
        description:
          "A café terrace over the rooftops for mint tea, selou and honeyed pastries after the souk.",
        narration:
          "Climb to a rooftop above the souk and order tea with a plate of pastries: kaab el ghazal, the gazelle horn of almond and orange blossom, and selou, the sweet brown blend served to new mothers. The call to prayer will rise from several minarets at once; Rabat sounds best from above.",
        narrationFr: "Montez sur un toit au-dessus du souk et commandez un thé avec un plateau de pâtisseries : kaab el ghazal, la corne de gazelle à l'amande et à la fleur d'oranger. L'appel à la prière montera de plusieurs minarets à la fois ; Rabat sonne mieux vue d'en haut.",
        narrationAr: "اصعد إلى سطح فوق السوق واطلب شاياً مع صينية حلويات: كعب الغزال، قرنُ الغزال باللوز وماء الزهر. سيرتفع الأذان من عدة مآذن معاً؛ الرباط أحلى من علِ.",
        coordinates: [-6.8388, 34.0222],
        image: img(IMG.cafeMorocco),
      },
    ],
  },
  {
    id: "essaouira-port-and-ramparts",
    cityId: "essaouira",
    title: "Ramparts & Blue Boats",
    description:
      "The wind city's sea defences: the port skala with its round towers, the fishing harbour, and the Scala de la Ville walking the ocean wall.",
    category: "history",
    durationMin: 80,
    distanceKm: 2.2,
    difficulty: "easy",
    rating: 4.7,
    reviews: 158,
    image: img(IMG.chefchaouenBlue),
    stops: [
      {
        id: "skala-du-port",
        name: "Skala du Port",
        nameAr: "سقالة الميناء",
        category: "history",
        description:
          "The 18th-century battery protecting the harbour mouth, with Portuguese cannon still pointing seaward.",
        narration:
          "This sea bastion was designed by a European engineer for Sultan Mohammed ben Abdallah, and its round towers, pierced gun rooms and silent cannon have guarded the port entrance since the 1760s. From the parapet, look down: the blue hulls of the fishing fleet bob exactly as they appear on every postcard of Essaouira.",
        narrationFr: "Cette bastion maritime fut dessiné par un ingénieur européen pour le sultan Mohammed ben Abdallah, et ses tours rondes, ses salles à canons et ses pièces silencieuses gardent l'entrée du port depuis les années 1760. Du parapet, regardez en bas : les coques bleues de la flottille de pêche dansent exactement comme sur les cartes postales d'Essaouira.",
        narrationAr: "صمّم هذا الحصن البحري مهندسٌ أوروبي للسلطان محمد بن عبد الله، وأبراجُه المستديرة وقاعاتُ مدافعه الصامتة تحرس مدخل الميناء منذ ستينيات القرن الثامن عشر. من السور انظر أسفل: أبدان الصيد الزرقاء ترقص تماماً كما في بطاقات الصويرة.",
        coordinates: [-9.7706, 31.5122],
        image: img(IMG.moroccoArch),
      },
      {
        id: "essaouira-harbour",
        name: "Fishing Harbour",
        nameAr: "ميناء الصويرة",
        category: "food",
        description:
          "Wooden boats built on the beach beside the port, nets mended on the quay and the day's catch sold at the morning auction.",
        narration:
          "Essaouira's boats are still built the traditional way, keel up on the sand beside the port, by carpenters who learned from their fathers. Gulls scream over the auction at dawn: sardines, sea bream, the famous local sea urchins. Watch the net-menders; their needles move faster than the eye can follow.",
        narrationFr: "Les barques d'Essaouira se construisent encore à l'ancienne, quille en l'air sur le sable, par des charpentiers qui ont appris de leurs pères. Les mouettes hurlent sur la criée de l'aube : sardines, daurades, oursins du cru. Regardez les raccommodeurs de filets ; leurs aiguilles vont plus vite que l'œil.",
        narrationAr: "ما تزال قوارب الصويرة تُبنى على الطريقة القديمة، بكبّها إلى السماء على الرمل، بأيدي نجارين تعلّموا من آبائهم. الصقور تصرخ فوق مزاد الفجر: سردين ودوراد وقنافذ البحر المحلية. راقب مُصلحي الشباك: إبرهم أسرع من العين.",
        coordinates: [-9.7712, 31.5115],
        image: img(IMG.chefchaouenBlue),
      },
      {
        id: "seafood-grills",
        name: "Harbour Fish Grills",
        nameAr: "مشاوي الأسماك",
        category: "food",
        description:
          "Rustic grills at the port gates: choose your fish from the crate, and it goes straight onto the coals.",
        narration:
          "At these open-air grills there is no menu. You point at a fish, weigh it, and sit while it chars over charcoal with lemon and chermoula. Sardines flattened into spiced kefta, bream split and blistered, a plate of shrimp. The gulls will supervise. This is the honest seafood of the Atlantic, eaten with your hands.",
        narrationFr: "Dans ces grils en plein air, pas de menu. Vous désignez un poisson, on le pèse, et vous vous asseyez pendant qu'il grille au charbon, au citron et à la chermoula. Les mouettes supervisent. Voilà le fruit de mer honnête de l'Atlantique, à manger avec les doigts.",
        narrationAr: "لا قائمة في هذه المشاوي المفتوحة. أشِر إلى سمكة فتُوزن، وتجلس وهي تُشوى على الفحم بالليمون والشرمولة. النوارس هم الرقيب. هذه ثمرة الأطلس الصادقة، تُؤكل بالأصابع.",
        coordinates: [-9.7698, 31.5108],
        image: img(IMG.desertDunes),
      },
      {
        id: "skala-de-la-ville",
        name: "Skala de la Ville",
        nameAr: "سقالة المدينة",
        category: "history",
        description:
          "The town rampart walk above crashing surf, with cannon embrasures framing the Atlantic like a row of paintings.",
        narration:
          "The Scala de la Ville carries you along the seaward wall of the medina, waves detonating against the foundations below. Each embrasure frames a different piece of ocean. Orson Welles filmed his Othello against these walls in 1949, drawn by the same wind and white stone that fills your eyes now.",
        narrationFr: "La Scala de la Ville vous porte sur le mur de mer, les vagues explosant sous les fondations. Chaque canonnière encadre un autre morceau d'océan. Orson Welles y tourna son Othello en 1949, attiré par ce même vent et cette pierre blanche qui vous emplit les yeux.",
        narrationAr: "تحملك سقالة المدينة على سور البحر، والأمواج تنفجر تحت الأساسات. كل كوّة مدفع تأطر قطعة أخرى من المحيط. صوّر فيها أورسون ويلز عطاءه عام 1949، مسحوراً بنفس الريح والحجر الأبيض الذي يملأ عينيك.",
        coordinates: [-9.769, 31.5088],
        image: img(IMG.moroccoRooftop),
      },
    ],
  },
  {
    id: "essaouira-medina-arts",
    cityId: "essaouira",
    title: "Medina of Trade Winds",
    description:
      "Inside the planned 18th-century medina: thuya-wood carvers, art galleries in riads, gnawa instrument shops and the endless beach to the south.",
    category: "art",
    durationMin: 95,
    distanceKm: 2.8,
    difficulty: "easy",
    rating: 4.6,
    reviews: 132,
    image: img(IMG.fesStreet),
    stops: [
      {
        id: "medina-grid",
        name: "The Engineer's Grid",
        nameAr: "المدينة العتيقة",
        category: "history",
        description:
          "Unlike Morocco's mazes, Essaouira's medina is a rational 18th-century grid, straight lanes crossing at right angles.",
        narration:
          "The medina of Essaouira was drawn by a French engineer, Cornut, for the sultan in the 1760s as a free port open to all nations. Its straight, airy streets are the opposite of Fez: a medina designed for commerce and sea air. Jewish, Muslim, European and African traders shared these lanes, making this a UNESCO-listed crossroads.",
        narrationFr: "La médina d'Essaouira fut tracée par un ingénieur français, Cornut, pour le sultan dans les années 1760, comme port franc ouvert à toutes les nations. Ses rues droites et aérées sont l'inverse de Fes : une médina pensée pour le commerce et l'air marin. Marchands juifs, musulmans, européens et africains partagèrent ces rues, ce qui vaut à la ville son inscription à l'UNESCO.",
        narrationAr: "رُسمت مدينة الصويرة العتيقة على يد مهندس فرنسي هو كورنو للسلطان في ستينيات القرن الثامن عشر ميناءً حراً مفتوحاً لكل الأمم. شوارعها المستقيمة عكسُ فاس: مدينة مخططة للتجارة وهواء البحر. تقاسم يهود ومسلمون وأوروبيون وأفارقة هذه الأزقة، ولذا أُدرجت في اليونسكو.",
        coordinates: [-9.7685, 31.509],
        image: img(IMG.fesStreet),
      },
      {
        id: "thuya-souk",
        name: "Thuya Wood Carvers",
        nameAr: "سوق خشب الثويا",
        category: "art",
        description:
          "Workshops perfumed by thuya burl: root-wood boxes, desks and chessboards polished with a secret shine.",
        narration:
          "Follow the smell of cedar and honey to the thuya workshops. Thuya burl, dug from the roots of trees grown only in this region, is carved into boxes and desks, then rubbed with oil till the amber grain glows. No two pieces match; the wood decides the pattern. A small box travels home well and carries the scent for years.",
        narrationFr: "Suivez l'odeur de cèdre et de miel jusqu'aux ateliers de thuya. Le loupe de thuya, tiré des racines d'arbres qui ne poussent que dans cette région, se sculpte en coffrets et bureaux, puis se polit à l'huile jusqu'à ce que le grain d'ambre s'illumine. Aucune pièce ne se ressemble ; le bois décide du motif. Une petite boîte voyage bien et garde son parfum des années.",
        narrationAr: "تبع رائحة الأرز والعسل إلى ورشات الثويا. خشب الثويا المستخرج من جذور أشجار لا تنمو إلا في هذه الجهة يُنحت صناديق ومكاتب ثم يُصقل بالزيت حتى يتوهّج عرقُه الكهرماني. لا قطعتين تتشابهان، الخشب يقرر النقش. صندوق صغير يسافر جيداً ويحمل عطره سنين.",
        coordinates: [-9.766, 31.5075],
        image: img(IMG.moroccoDoor),
      },
      {
        id: "gnawa-quarter",
        name: "Gnawa Music Lanes",
        nameAr: "حي كناوة",
        category: "art",
        description:
          "Little shops of the gnawa masters: guimbri basses, metal qraqeb castanets and the sound Essaouira is famous for.",
        narration:
          "Essaouira is the capital of gnawa music, brought here by descendants of sub-Saharan Africans. In these lanes the instruments are made and sold: the guimbri, a three-stringed bass of camel skin, and the iron qraqeb that clatter like chains remembering themselves. In June the whole city moves to this rhythm at the gnawa festival.",
        narrationFr: "Essaouira est la capitale de la musique gnawa, apportée par les descendants d'Afrique subsaharienne. Dans ces ruelles se fabriquent et se vendent les instruments : le guembri, basse à trois cordes en peau de chameau, et les qraqeb de fer qui cliquettent comme des chaînes se souvenant d'elles-mêmes. En juin, la ville entière bouge sur ce rythme au festival gnawa.",
        narrationAr: "الصويرة عاصمة موسيقى كناوة التي جلبها أحفاد أفارقة جنوب الصحراء. في هذه الأزقة تُصنع الآلات وتُباع: الكمبري، القيثارة ذات الأوتار الثلاثة بجلد الجمل، والقراقب الحديدية التي ترنّ كسلاسل تتذكر نفسها. في يونيو تتحرك المدينة كلها على هذا الإيقاع في مهرجان كناوة.",
        coordinates: [-9.768, 31.508],
        image: img(IMG.marrakechLamps),
      },
      {
        id: "essaouira-beach",
        name: "Beach & Kite Wind",
        nameAr: "شاطئ الصويرة",
        category: "nature",
        description:
          "The wide southern beach where the trade wind never rests: kites, camels, and dunes rolling towards the village of Diabat.",
        narration:
          "The same wind that cooled you all day powers this beach: Essaouira's bay is a world windsurfing and kite stage, and the trade blows almost every afternoon. Camels wait near the dunes for the patient, and at the far end lie the ruins of Bordj el Berod, watched over by the palmeraie of Diabat.",
        narrationFr: "Le même vent qui vous rafraîchit depuis le matin nourrit cette plage : la baie d'Essaouira est une scène mondiale de planche à voile et de kitesurf, et l'alizé souffle presque chaque après-midi. Des dromadaires patientent près des dunes pour les patients, et au bout, les ruines du Bordj el Berod veillent sur la palmeraie de Diabat.",
        narrationAr: "نفس الريح التي برّدتك منذ الصباح تُحرّك هذا الشاطئ: خليج الصويرة مسرح عالمي للشراع والكيتبورد، والريح التجارية تهبّ كل عصر تقريباً. جمالٌ صبور ينتظر عند الكثبان، وفي الطرف ترنو أنقاض برج البرود إلى نخيل ديات.",
        coordinates: [-9.771, 31.505],
        image: img(IMG.desertDunes, 900),
      },
    ],
  },
  {
    id: "tangier-socco-to-kasbah",
    cityId: "tangier",
    title: "Soco to Kasbah",
    description:
      "The classic Tangier climb: Grand Socco's ring of markets, the writers' cafés of Petit Socco, the American Legation and the Kasbah museum above the port.",
    category: "history",
    durationMin: 100,
    distanceKm: 2.6,
    difficulty: "moderate",
    rating: 4.7,
    reviews: 169,
    image: img(IMG.moroccoRooftop),
    stops: [
      {
        id: "grand-socco",
        name: "Grand Socco",
        nameAr: "السوق الكبير",
        category: "history",
        description:
          "The great ringed junction where the medina meets the new town, alive with peasant markets and mint sellers.",
        narration:
          "Grand Socco, the big square, is Tangier's hinge: to one side the international new town, to the other the gate of the medina. Country women in straw hats with fringes still sell mint and vegetables here, much as they did when Tangier was an international city of a dozen flags. Every walk into the old town begins here.",
        narrationFr: "Le Grand Socco, la grande place, est la charnière de Tanger : d'un côté la ville internationale neuve, de l'autre la porte de la médina. Des paysannes au chapeau de paille frangé y vendent encore menthe et légumes, comme du temps où Tanger comptait une douzaine de drapeaux. Toute promenade dans la vieille ville commence ici.",
        narrationAr: "السوق الكبير هو مفصل طنجة: من جهة المدينة الدولية الحديثة، ومن الجهة الأخرى باب المدينة العتيقة. ما تزال نساء الريف بقبعاتهن المفرّطة يبعن النعنع والخضر، كأيام كانت لطنجة اثنا عشر علماً. كل جولة في القديم تبدأ من هنا.",
        coordinates: [-5.8022, 35.7835],
        image: img(IMG.fesStreet),
      },
      {
        id: "petit-socco",
        name: "Petit Socco",
        nameAr: "السوق الصغير",
        category: "cafes",
        description:
          "A small tiled square once crowded with spies and writers; its cafés still serve coffee under orange trees.",
        narration:
          "In the 1950s this tiny square was the literary heart of an international Tangier: Bowles, Burroughs and a shifting cast of informers took their tables in the cafés around you. Today the writers are gone, but the mint tea is not. Sit for a while; in Tangier, sitting is an art form that never went out of fashion.",
        narrationFr: "Dans les années 1950, cette minuscule place était le cœur littéraire d'une Tanger internationale : Bowles, Burroughs et une population changeante d'informeurs tenaient leurs tables dans les cafés autour de vous. Les écrivains sont partis, le thé est resté. Asseyez-vous : à Tanger, l'art de s'asseoir n'a jamais cessé d'être à la mode.",
        narrationAr: "في الخمسينيات كانت هذه الساحة الصغيرة القلب الأدبي لطنجة الدولية: بولز وبيروكش وسماسرة متجدّدون يحتلون موائد المقاهي حولك. رحل الكتّاب وبقي الشاي. اجلس: في طنجة لم يخرج فنُّ الجلوس من الموضة قط.",
        coordinates: [-5.806, 35.7852],
        image: img(IMG.cafeMorocco),
      },
      {
        id: "american-legation",
        name: "American Legation",
        nameAr: "المفوضية الأمريكية",
        category: "history",
        description:
          "The oldest US diplomatic building abroad, a gift of the sultan in 1821, now a museum of two nations' friendship.",
        narration:
          "This unassuming building is the oldest American diplomatic property anywhere outside the United States, given by Sultan Moulay Suliman in 1821. Morocco was the first nation to recognize the young American republic. Inside: a museum, a Paul Bowles memorial room, and a small tiled courtyard that smells of oranges.",
        narrationFr: "Ce bâttement discret est la plus ancienne propriété diplomatique américaine hors des États-Unis, offerte par le sultan Moulay Suliman en 1821. Le Maroc fut la première nation à reconnaître la jeune république américaine. À l'intérieur : un musée, une salle Paul Bowles, et une petite cour carrelée qui sent l'oranger.",
        narrationAr: "هذا البناء الهادئ أقدمُ ملكية دبلوماسية أمريكية خارج الولايات المتحدة، أهداه السلطان مولاي سليمان عام 1821. كان المغرب أول من اعترف بالجمهورية الفتية. في الداخل: متحف وقاعة بول باولز وصحن صغير مفروش برائحة البرتقال.",
        coordinates: [-5.8047, 35.785],
        image: img(IMG.moroccoDoor),
      },
      {
        id: "kasbah-museum-tangier",
        name: "Kasbah & Dar el Makhzen",
        nameAr: "متحف القصبة",
        category: "history",
        description:
          "The palace museum at the top of the medina, its courtyard and carved rooms framing two thousand years of Moroccan art.",
        narration:
          "Climb the last slope to the sultan's former palace, now the Kasbah Museum. Its courtyard of marble, cedar and tilework holds the standards of Moroccan craft, and the surrounding lanes are the quietest and most photographed in the city, blue doors on white walls. From the terrace nearby, Spain floats across the strait, fourteen kilometres away.",
        narrationFr: "Grimpez la dernière pente jusqu'à l'ancien palais du sultan, devenu musée de la Kasbah. Sa cour de marbre, de cèdre et de zellige rassemble les standards de l'artisanat marocain, et les ruelles alentour sont les plus calmes et les plus photographiées de la ville : portes bleues sur murs blancs. De la terrasse voisine, l'Espagne flotte sur le détroit, à quatorze kilomètres.",
        narrationAr: "اصعد المنحدر الأخير إلى قصر السلطان السابق، متحف القصبة اليوم. صحنه الرخامي الأرزي الزليجي يجمع أمثل الصنعة المغربية، والأزقة حوله أهدأ وأكثر تصويراً في المدينة: أبواب زرقاء على جدران بيضاء. من الشرفة المجاورة تطفو إسبانيا فوق المضيق، على بعد أربعة عشر كيلومتراً.",
        coordinates: [-5.812, 35.788],
        image: img(IMG.moroccoArch),
      },
    ],
  },
  {
    id: "tangier-cafe-hafa-sunset",
    cityId: "tangier",
    title: "Café Hafa Sunset",
    description:
      "A medina stroll ending at the legendary Café Hafa, where generations have drunk mint tea on the terrace facing Spain and the setting sun.",
    category: "cafes",
    durationMin: 70,
    distanceKm: 1.8,
    difficulty: "easy",
    rating: 4.8,
    reviews: 241,
    image: img(IMG.cafeMorocco),
    stops: [
      {
        id: "kasbah-gate-tangier",
        name: "Bab el Assa",
        nameAr: "باب عسا",
        category: "history",
        description:
          "The fortified gate into the kasbah quarter, with the platform above the port for a first view of the strait.",
        narration:
          "Pass through Bab el Assa, the gate of the kasbah, and the sound of the city changes: only footsteps, gulls, and sea. The terrace just beyond looks straight down on the port and across the water to the hills of Spain. Tangier is the only city where two continents look each other in the eye.",
        narrationFr: "Passez Bab el Assa, la porte de la kasbah, et le son de la ville change : pas des pieds, mouettes, et la mer. La terrasse juste au-delà domine le port et, face à vous, les collines d'Espagne. Tanger est la seule ville où deux continents se regardent dans les yeux.",
        narrationAr: "اعبر باب عسا، باب القصبة، فيتغير صوت المدينة: خطوات ونوارس وبحر. الشرفة خلفه مباشرة تطل على الميناء، وقبالتك تلال إسبانيا. طنجة المدينة الوحيدة التي تتحاضق فيها قارتان.",
        coordinates: [-5.8108, 35.7882],
        image: img(IMG.moroccoDoor),
      },
      {
        id: "marshan-cliffs",
        name: "Marshan Cliffs Walk",
        nameAr: "هضبة المرشان",
        category: "nature",
        description:
          "A garden-lined clifftop path above the Atlantic face of the medina, hydrangeas in bloom and wind from the west.",
        narration:
          "The Marshan plateau walks you along the cliffs on the Atlantic side, where the ocean has been cutting the rock since before the city had a name. Bougainvillea spills over garden walls, and every gap in the railing is a postcard. The wind here is constant; locals call it the handshake of two seas.",
        narrationFr: "Le plateau du Marshan vous promène le long des falaises, côté Atlantique, où l'océan découpe la roche depuis avant que la ville ait un nom. Les bougainvilliers débordent les murs des jardins, et chaque trouée dans la rambarde est une carte postale. Le vent ici est constant ; les gens du pays l'appellent la poignée de main de deux mers.",
        narrationAr: "يمشّيك هضاب المرشان على حرف المنحدر الأطلسي، حيث ينحت المحيط الصخر منذ قبل أن يكون للمدينة اسم. يتدلى الياسمين من جدران البساتين، وكل فتحة في السياج بطاقة بريدية. الريح هنا دائمة، ويسميها أهل البلاد مصافحة بحرين.",
        coordinates: [-5.8124, 35.7895],
        image: img(IMG.desertDunes),
      },
      {
        id: "cafe-hafa",
        name: "Café Hafa",
        nameAr: "مقهى الحافة",
        category: "cafes",
        description:
          "The mythic stepped terrace café since 1921, its mint tea served to the same view Bowles, the Beatles and Picasso drank to.",
        narration:
          "You have arrived at Café Hafa, open since 1921 on this terrace of white steps above the sea. The chairs are plastic, the tea is cheap, the ritual is eternal: order a pot, claim a step facing north, and watch the sun sink behind the silhouette of Spain while the lights of the strait begin to answer. Few places on Earth ask so little and give so much.",
        narrationFr: "Vous voici au Café Hafa, ouvert depuis 1921 sur ces marches blanches au-dessus de la mer. Les chaises sont en plastique, le thé est bon marché, le rituel éternel : commandez une théière, réclamez une marche face au nord, et regardez le soleil sombrer derrière la silhouette de l'Espagne pendant que s'allument, en réponse, les phares du détroit. Peu d'endroits sur terre demandent si peu et donnent tant.",
        narrationAr: "أنت الآن في مقهى الحافة، مفتوح منذ 1921 على هذه الدرجات البيضاء فوق البحر. كراسيه بلاستيك وشايه رخيص وطقسه أبدي: اطلب إبريقاً، احجز درجة مواجهة للشمال، وراقب الشمس تغرق خلف صورة إسبانيا بينما تُجيب أنوار المضيق. قليلٌ من أماكن الأرض يطلب هذا القليل ويعطي هذا الكثير.",
        coordinates: [-5.8127, 35.7908],
        image: img(IMG.cafeMorocco),
      },
    ],
  },
  {
    id: "agadir-bay-promenade",
    cityId: "agadir",
    title: "Bay of Sun",
    description:
      "The easy pleasure of Agadir: the marina's white hulls, the long palm-lined promenade and ten kilometres of golden crescent beach.",
    category: "nature",
    durationMin: 90,
    distanceKm: 4.1,
    difficulty: "easy",
    rating: 4.5,
    reviews: 118,
    image: img(IMG.desertDunes),
    stops: [
      {
        id: "agadir-marina",
        name: "Marina d'Agadir",
        nameAr: "مرسى أكادير",
        category: "nature",
        description:
          "A calm harbour of white hulls and seaside cafés at the north end of the bay, boats setting out for the fishing grounds.",
        narration:
          "Agadir means granary in the Amazigh language, but the sea, not the storehouse, made the modern city. From the marina, fishing boats still leave each evening for the rich Atlantic grounds; sardines built this port. Watch the masts swing with the swell, then turn south towards the bay.",
        narrationFr: "Agadir signifie grenier en amazighe, mais c'est la mer, et non le magasin, qui fit la ville moderne. De la marina, les barques de pêche repartent chaque soir vers les riches fonds de l'Atlantique ; la sardine bâtit ce port. Regardez les mâts osciller avec la houle, puis tournez-vous vers le sud, vers la baie.",
        narrationAr: "أكادير تعني الجرن بالأمازيغية، لكن البحر لا المخزن هو الذي بنى المدينة الحديثة. من المرسى تخرج قوارب الصيد كل مساء نحو أعماق الأطلس الغنية؛ السردينة بنت هذا الميناء. راقب السواري تتأرجح مع الموج، ثم التفت جنوباً نحو الخليج.",
        coordinates: [-9.623, 30.43],
        image: img(IMG.chefchaouenBlue),
      },
      {
        id: "promenade-palms",
        name: "Promenade & Palms",
        nameAr: "ممشى النخيل",
        category: "nature",
        description:
          "The flat seaside boulevard lined with palms and argan trees, shared by joggers, camels and surfers carrying boards.",
        narration:
          "This promenade is Agadir's living room. Built after 1960 along the reborn seafront, it runs the whole bay under palms and the occasional argan tree. Everything passes here: wedding parties, surfers with boards underarm, the patient camels of the beach concession, and every evening, the whole city walking off dinner.",
        narrationFr: "Cette promenade est le salon d'Agadir. Bâtie après 1960 le long du rivage renaissant, elle court au pied de la baie sous les palmiers et quelques arganiers. Tout y passe : cortèges de noces, surfeurs planche sous le bras, les dromadaires patients de la concession, et chaque soir, la ville entière digérant à pied.",
        narrationAr: "هذا الممشى صالون أكادير. بُني بعد 1960 على امتداد الواجهة المولودة من جديد، ويجري تحت النخيل وبعض شجر الأركان. كل شيء يمرّ هنا: أعراس وراكبو أمواج بكل مجاديفهم وجمالٌ صابرة، وكل مساء تهضم المدينة كلها مشياً.",
        coordinates: [-9.616, 30.423],
        image: img(IMG.moroccoRooftop),
      },
      {
        id: "agadir-beach",
        name: "Crescent Beach",
        nameAr: "شاطئ أكادير",
        category: "nature",
        description:
          "The golden sweep of the bay itself, gentle waves on the north face and surf schools riding the southern end.",
        narration:
          "Agadir's beach is a crescent of fine sand protected by the headlands, which is why the water is the gentlest on Morocco's Atlantic coast. The southern end catches real waves for the surf schools; the northern end, where you stand, is for swimming. The sun here shines more than three hundred days a year; it is the city's whole biography.",
        narrationFr: "La plage d'Agadir est un croissant de sable fin protégé par les caps, ce qui fait de son eau la plus douce de la côte atlantique marocaine. Le bout sud prend les vraies vagues des écoles de surf ; le bout nord, où vous êtes, est pour la baignade. Le soleil y brille plus de trois cents jours par an : c'est toute la biographie de la ville.",
        narrationAr: "شاطئ أكادير هلال من رمل ناعم تحميه الرؤوس، ولذلك ماؤه ألطف ماء على الساحل الأطلسي المغربي. الطرف الجنوبي يلتقط أمواج حقيقية لمدارس التزلج، والطرف الشمالي، حيث أنت، للسباحة. تشرق الشمس فيه أكثر من ثلاثمئة يوم في السنة: هذه سيرة المدينة كلها.",
        coordinates: [-9.608, 30.418],
        image: img(IMG.desertDunes, 900),
      },
    ],
  },
  {
    id: "agadir-oufella-memory",
    cityId: "agadir",
    title: "Oufella, City Reborn",
    description:
      "Agadir's story in one climb: the vast Souk El Had, the Memory Museum of the 1960 earthquake, and the hilltop kasbah above the bay.",
    category: "history",
    durationMin: 130,
    distanceKm: 5.0,
    difficulty: "moderate",
    rating: 4.6,
    reviews: 87,
    image: img(IMG.moroccoRooftop),
    stops: [
      {
        id: "souk-el-had",
        name: "Souk El Had",
        nameAr: "سوق الأحد",
        category: "food",
        description:
          "One of the largest markets in Africa: thirteen gates, thousands of stalls, argan oil, amlou and mountains of spice.",
        narration:
          "Souk El Had, the Sunday market, is a city within the city: some six thousand stalls under its gates. Amazigh farmers from the Souss valley sell argan oil pressed by their cooperatives, and you should taste amlou, the almond-and-honey spread that is this region's gift to breakfast. Get pleasantly lost; every gate is numbered, and every exit leads to tea.",
        narrationFr: "Souk El Had, le marché du dimanche, est une ville dans la ville : environ six mille étals sous ses portes. Les fermiers amazighs de la vallée du Souss y vendent l'huile d'argan pressée par leurs coopératives, et vous devez goûter l'amlou, la pâte amande-homme de cette région, cadeau au petit-déjeuner. Perdez-vous sans crainte : chaque porte est numérotée, et chaque sortie mène au thé.",
        narrationAr: "سوق الأحد مدينةٌ داخل المدينة: نحو ستة آلاف دكان تحت أبوابه. يبيع فلاحو سوس الأمازيغ زيتَ الأركان المعصور في تعاونياتهم، وعليك أن تتذوق أملو، عجينة اللوز والعسل، هدية هذه الجهة للفطور. ضِع بلا خوف: كل باب مرقّم وكل مخرج يؤدي إلى الشاي.",
        coordinates: [-9.599, 30.409],
        image: img(IMG.marrakechLamps),
      },
      {
        id: "memory-museum",
        name: "Museum of Memory",
        nameAr: "متحف ذاكرة أكادير",
        category: "history",
        description:
          "A small museum of photographs telling the night of 29 February 1960, when an earthquake levelled the old Agadir.",
        narration:
          "On the night of 29 February 1960, fifteen seconds of earthquake destroyed the old town and killed a third of Agadir's people. This modest museum holds the photographs: the kasbah, the minarets, the streets, all gone. What stands today is a deliberate, modern rebirth. Understanding that makes the view from the hill ahead mean something.",
        narrationFr: "Dans la nuit du 29 février 1960, quinze secondes de séisme détruisirent la vieille ville et tuèrent un tiers des habitants d'Agadir. Ce petit musée garde les photographies : la kasbah, les minarets, les rues, tout disparu. Ce qui se dresse aujourd'hui est une renaissance volontaire et moderne. Comprendre cela donne son sens à la vue depuis la colline qui suit.",
        narrationAr: "في ليلة 29 فبراير 1960، هدمت خمس عشرة ثانية من الزلزال البلدة القديمة وقضت على ثلث أهل أكادير. يحفظ هذا المتحف الصغير الصور: القصبة والمآذن والشوارع، كلها ذهبت. وما يقوم اليوم نهضة عمدية حديثة. فهمُ هذا يعطي معنى للمنظر من التلة التالية.",
        coordinates: [-9.5982, 30.4105],
        image: img(IMG.moroccoDoor),
      },
      {
        id: "oufella-kasbah",
        name: "Agadir Oufella",
        nameAr: "أكادير أوفلا",
        category: "history",
        description:
          "The hilltop kasbah platform, 236 metres above the bay, where only the gate and walls survived, and the whole city lies below.",
        narration:
          "Climb to the Oufella, the fortress above. Built in the 16th century, rebuilt after the pirates raided, shattered by the earthquake: only its gate and wall fragments remain, inscribed in Dutch and Arabic. But come for the panorama: the entire bay, the port, the Anti-Atlas falling towards the desert, and the word 'Allah' growing in the hillside stones. Stay till the light turns gold.",
        narrationFr: "Grimpez à l'Oufella, la forteresse d'en haut. Bâtie au seizième siècle, rebâtie après les raids corsaires, brisée par le séisme : il ne reste que la porte et des pans de mur, gravés en néerlandais et en arabe. Mais venez pour le panorama : la baie entière, le port, l'Anti-Atlas qui descend vers le désert, et le mot « Allah » qui pousse dans les pierres du versant. Restez jusqu'à ce que la lumière tourne à l'or.",
        narrationAr: "اصعد إلى أوفلا، القلعة العليا. بُنيت في القرن السادس عشر وأُعيد بناؤها بعد غارات القراصنة وكسرها الزلزال: لم يبقَ إلا الباب وبقايا جدران منقوشة بالهولندية والعربية. تعال للمنظر: الخليج كله والميناء والأطلس الصغير ينحدر نحو الصحراء، وكلمة «الله» تنمو في حجارة السفح. ابقَ حتى يصير الضوء ذهباً.",
        coordinates: [-9.633, 30.4265],
        image: img(IMG.moroccoRooftop, 900),
      },
    ],
  },
];

export function getCity(id: CityId): City | undefined {
  return CITIES.find((city) => city.id === id);
}

export function getRoutesByCity(cityId: CityId): WalkRoute[] {
  return ROUTES.filter((route) => route.cityId === cityId);
}

export function getRoute(id: string): WalkRoute | undefined {
  return ROUTES.find((route) => route.id === id);
}

export function haversineMeters(
  a: LngLat,
  b: LngLat,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function stopDistanceFromPrevious(
  route: WalkRoute,
  stopIndex: number,
): number {
  if (stopIndex <= 0) return 0;
  return Math.round(
    haversineMeters(
      route.stops[stopIndex - 1].coordinates,
      route.stops[stopIndex].coordinates,
    ),
  );
}

export function estimateSteps(distanceKm: number): number {
  return Math.round((distanceKm * 1000) / 0.75);
}
