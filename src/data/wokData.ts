export const GENERATED_IMAGES = {
  xiaoLongBao: '/src/assets/images/dish_xiao_long_bao_1796805173717.jpg',
  redOilWontons: '/src/assets/images/dish_red_oil_wontons_1796805154829.jpg',
  kungPaoPrawns: '/src/assets/images/dish_kung_pao_prawns_1796805151622.jpg',
  wokFireBanner: '/src/assets/images/wok_fire_cooking_banner_1796805152408.jpg',
  restaurantInterior: '/src/assets/images/restaurant_interior_ambiance_1796805153671.jpg',
  sichuanRita: '/src/assets/images/cocktail_sichuan_rita_1796805153929.jpg',
  drinkLifestyleToast: '/src/assets/images/drink_champagne_coupe_toast_1796810344255.jpg',
  drinkYuzuSunsetGuest: '/src/assets/images/drink_neon_sour_hand_1796810429590.jpg',
  menuBarRedLantern: '/src/assets/images/restaurant_interior_ambiance_1796805153671.jpg',
  drinkChampagneCoupe: '/src/assets/images/drink_champagne_coupe_toast_1796810344255.jpg',
  drinkOolongFashionedMenu: '/src/assets/images/drink_oolong_fashioned_menu_1796810344019.jpg',
  menuRoastDuckWindow: '/src/assets/images/menu_roast_duck_window_1796810350643.jpg',
  menuNoodlesChopsticks: '/src/assets/images/menu_noodles_chopsticks_1796810423460.jpg',
  drinkNeonSourHand: '/src/assets/images/drink_neon_sour_hand_1796810429590.jpg',
};

export const INGREDIENT_CUTOUTS = {
  truffle: '/src/assets/images/ingredients/cutout_truffle.png',
  ginger: '/src/assets/images/ingredients/cutout_ginger.png',
  scallion: '/src/assets/images/ingredients/cutout_scallion.png',
  chili: '/src/assets/images/ingredients/cutout_chili.png',
  peanuts: '/src/assets/images/ingredients/cutout_peanuts.png',
  sesamePepper: '/src/assets/images/ingredients/cutout_sesame_pepper.png',
  garlic: '/src/assets/images/ingredients/cutout_garlic.png',
  prawns: '/src/assets/images/ingredients/cutout_prawns.png',
};

export interface IngredientAnnotation {
  name: string;
  detail: string;
  cutoutImage: string;
  iconType:
    | 'truffle'
    | 'broth'
    | 'chili'
    | 'sesame'
    | 'prawn'
    | 'cashew'
    | 'scallion'
    | 'peppercorn'
    | 'garlic'
    | 'ginger'
    | 'wrapper'
    | 'noodle'
    | 'duck';
  /** Desktop floating position around the active focal bowl */
  desktopPos: { top: string; left: string };
  rotationDeg?: number;
}

export interface HeroFlavorProfile {
  tagline: string;
  heat: number;
  umami: number;
  sweet: number;
  tang: number;
  smoke: number;
  pairWith: string;
  allergens: string;
}

export interface HeroDish {
  id: string;
  indexLabel: string;
  categoryKicker: string;
  titleWhite: string;
  titleYellow: string;
  subtitle: string;
  description: string;
  price: number; // in INR
  spiceFlames: number; // 1 to 5
  pillTags: string[];
  image: string;
  bgColor: string;
  ringColor: string;
  accentTone: string;
  flavorProfile: HeroFlavorProfile;
  ingredients: IngredientAnnotation[];
}

export const HERO_DISHES: HeroDish[] = [
  {
    id: 'truffle-xlb',
    indexLabel: '01',
    categoryKicker: 'TO START',
    titleWhite: 'TRUFFLE',
    titleYellow: 'XIAO LONG BAO',
    subtitle: 'Hand-Pleated 18-Fold Soup Dumplings',
    description:
      'Delicate soup dumplings filled with rich 12-hour simmered pork collagen broth and aromatic black truffle shavings, steamed in bamboo baskets.',
    price: 585,
    spiceFlames: 1,
    pillTags: ['PORK', 'BLACK TRUFFLE', 'GINGER', 'SPRING ONION'],
    image: GENERATED_IMAGES.xiaoLongBao,
    bgColor: '#7B0828',
    ringColor: '#C2182B',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Earthy, silky, deeply umami',
      heat: 1,
      umami: 5,
      sweet: 2,
      tang: 2,
      smoke: 1,
      pairWith: 'Aged Jasmine Silver Needle',
      allergens: 'Gluten, sesame, soy',
    },
    ingredients: [
      {
        name: 'Black Truffle',
        detail: 'Périgord shavings',
        cutoutImage: INGREDIENT_CUTOUTS.truffle,
        iconType: 'truffle',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -6,
      },
      {
        name: 'Young Ginger',
        detail: 'Julienned threads',
        cutoutImage: INGREDIENT_CUTOUTS.ginger,
        iconType: 'ginger',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 8,
      },
      {
        name: 'Roasted Garlic',
        detail: 'Mellow aromatic',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -4,
      },
      {
        name: 'Toasted Sesame',
        detail: 'Nutty finish',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'sesame',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 5,
      },
      {
        name: 'Spring Onion',
        detail: 'Crisp green bite',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -10,
      },
    ],
  },
  {
    id: 'red-oil-wontons',
    indexLabel: '02',
    categoryKicker: 'TO START',
    titleWhite: 'RED OIL',
    titleYellow: 'WONTONS',
    subtitle: 'Chengdu Street-Style Crimson Parcels',
    description:
      'Silky pork wontons in Sichuan chilli oil and black vinegar, crushed peanuts and toasted sesame.',
    price: 475,
    spiceFlames: 4,
    pillTags: ['PORK & SHRIMP', 'SICHUAN CHILLI OIL', 'CHINKIANG VINEGAR', 'PEANUTS'],
    image: GENERATED_IMAGES.redOilWontons,
    bgColor: '#6D2319',
    ringColor: '#D62828',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Fiery, tangy, nutty',
      heat: 4,
      umami: 4,
      sweet: 2,
      tang: 4,
      smoke: 2,
      pairWith: 'Five-Spice Negroni',
      allergens: 'Gluten, peanut, sesame, soy',
    },
    ingredients: [
      {
        name: 'Red Chili',
        detail: 'Slow heat',
        cutoutImage: INGREDIENT_CUTOUTS.chili,
        iconType: 'chili',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -12,
      },
      {
        name: 'Garlic',
        detail: 'Raw & mellow',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 6,
      },
      {
        name: 'Peanuts',
        detail: 'Roasted crunch',
        cutoutImage: INGREDIENT_CUTOUTS.peanuts,
        iconType: 'cashew',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -5,
      },
      {
        name: 'Sesame',
        detail: 'Toasted nutty',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'sesame',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 4,
      },
      {
        name: 'Scallion',
        detail: 'Fresh bite',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -8,
      },
    ],
  },
  {
    id: 'kung-pao-prawns',
    indexLabel: '03',
    categoryKicker: 'FROM THE WOK',
    titleWhite: 'KUNG PAO',
    titleYellow: 'PRAWNS',
    subtitle: 'High-Flame Wok Hei Tiger Prawns',
    description:
      'Tiger prawns tossed at full flame with dried chillies, roasted cashews and numbing Sichuan pepper.',
    price: 615,
    spiceFlames: 4,
    pillTags: ['TIGER PRAWNS', 'DRIED CHILIES', 'CASHEWS', 'SICHUAN PEPPER'],
    image: GENERATED_IMAGES.kungPaoPrawns,
    bgColor: '#7A351C',
    ringColor: '#E04F26',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Numbing, smoky, sweet-hot',
      heat: 4,
      umami: 4,
      sweet: 3,
      tang: 2,
      smoke: 5,
      pairWith: 'Sichuan Rita',
      allergens: 'Shellfish, tree nuts, soy',
    },
    ingredients: [
      {
        name: 'Tiger Prawns',
        detail: 'Wok-seared',
        cutoutImage: INGREDIENT_CUTOUTS.prawns,
        iconType: 'prawn',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -6,
      },
      {
        name: 'Red Chili',
        detail: 'Facing Heaven',
        cutoutImage: INGREDIENT_CUTOUTS.chili,
        iconType: 'chili',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 10,
      },
      {
        name: 'Cashews',
        detail: 'Golden crunch',
        cutoutImage: INGREDIENT_CUTOUTS.peanuts,
        iconType: 'cashew',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -4,
      },
      {
        name: 'Sichuan Pepper',
        detail: 'Ma-La tingle',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'peppercorn',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 6,
      },
      {
        name: 'Scallion',
        detail: 'Charred green',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -9,
      },
    ],
  },
  {
    id: 'dan-dan-noodles',
    indexLabel: '04',
    categoryKicker: 'NOODLES & RICE',
    titleWhite: 'DAN DAN',
    titleYellow: 'NOODLES',
    subtitle: 'Hand-Pulled Wheat Noodles in Sesame Chili Sauce',
    description:
      'Springy hand-pulled noodles coated in a rich roasted sesame paste, fiery chili oil, minced pork ragu, and crushed peanuts.',
    price: 545,
    spiceFlames: 3,
    pillTags: ['HAND-PULLED NOODLES', 'SESAME PASTE', 'MINCED PORK', 'CHILI OIL'],
    image: '/assets/dishes/dish_noodle_bowl_top.jpg',
    bgColor: '#65051F',
    ringColor: '#C2182B',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Creamy sesame, fiery chili crisp',
      heat: 3,
      umami: 5,
      sweet: 2,
      tang: 3,
      smoke: 2,
      pairWith: 'Smoked Oolong Old Fashioned',
      allergens: 'Gluten, sesame, peanut, soy',
    },
    ingredients: [
      {
        name: 'Sesame & Pepper',
        detail: 'Stone-ground paste',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'sesame',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -5,
      },
      {
        name: 'Red Chili',
        detail: 'Erjingtiao oil',
        cutoutImage: INGREDIENT_CUTOUTS.chili,
        iconType: 'chili',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 8,
      },
      {
        name: 'Crushed Peanuts',
        detail: 'Wok-roasted',
        cutoutImage: INGREDIENT_CUTOUTS.peanuts,
        iconType: 'cashew',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -6,
      },
      {
        name: 'Roasted Garlic',
        detail: 'Aromatic base',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 5,
      },
      {
        name: 'Spring Onion',
        detail: 'Fresh curls',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -7,
      },
    ],
  },
  {
    id: 'cantonese-roast-duck',
    indexLabel: '05',
    categoryKicker: 'FROM THE ROAST',
    titleWhite: 'CANTONESE',
    titleYellow: 'ROAST DUCK',
    subtitle: '48-Hour Jujube Fruitwood Lacquered Duck',
    description:
      'Crisp glass-skin duck roasted over fragrant fruitwood, glazed with five-spice maltose and served with warm steamed pancakes.',
    price: 845,
    spiceFlames: 1,
    pillTags: ['ROAST DUCK', 'FIVE SPICE', 'PLUM SAUCE', 'SCALLION'],
    image: '/assets/dishes/dish_roast_duck_platter.jpg',
    bgColor: '#5B1A12',
    ringColor: '#D97724',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Crisp glass skin, aromatic five-spice',
      heat: 1,
      umami: 5,
      sweet: 4,
      tang: 3,
      smoke: 5,
      pairWith: 'Jasmine Negroni',
      allergens: 'Gluten, soy, sesame',
    },
    ingredients: [
      {
        name: 'Star Anise & Garlic',
        detail: 'Five-spice glaze',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -6,
      },
      {
        name: 'Young Ginger',
        detail: 'Aromatic infusion',
        cutoutImage: INGREDIENT_CUTOUTS.ginger,
        iconType: 'ginger',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 7,
      },
      {
        name: 'Black Truffle',
        detail: 'Reserve jus',
        cutoutImage: INGREDIENT_CUTOUTS.truffle,
        iconType: 'truffle',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -4,
      },
      {
        name: 'Sichuan Spice',
        detail: 'Fruitwood rub',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'peppercorn',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 5,
      },
      {
        name: 'Spring Scallion',
        detail: 'Julienne batons',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -8,
      },
    ],
  },
  {
    id: 'prawn-har-gow',
    indexLabel: '06',
    categoryKicker: 'DIM SUM CRAFT',
    titleWhite: 'CRYSTAL',
    titleYellow: 'PRAWN HAR GOW',
    subtitle: 'Translucent Bamboo-Shoot & Wild Prawn Dumplings',
    description:
      'Delicate crystal-skin dumplings pleated by hand around whole sweet wild prawns, crisp bamboo shoots, and white sesame oil.',
    price: 540,
    spiceFlames: 1,
    pillTags: ['WILD PRAWN', 'BAMBOO SHOOT', 'CRYSTAL SKIN', 'SESAME OIL'],
    image: '/assets/categories/cat_dim_sum.png',
    bgColor: '#7B0828',
    ringColor: '#C2182B',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Sweet sea prawn, delicate snap',
      heat: 1,
      umami: 4,
      sweet: 4,
      tang: 2,
      smoke: 1,
      pairWith: 'Lychee Spritz',
      allergens: 'Shellfish, sesame',
    },
    ingredients: [
      {
        name: 'Wild Prawn',
        detail: 'Whole sea prawns',
        cutoutImage: INGREDIENT_CUTOUTS.prawns,
        iconType: 'prawn',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -5,
      },
      {
        name: 'Young Ginger',
        detail: 'Fine crunchy dice',
        cutoutImage: INGREDIENT_CUTOUTS.ginger,
        iconType: 'ginger',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 6,
      },
      {
        name: 'White Sesame',
        detail: 'Toasted aroma',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'sesame',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -4,
      },
      {
        name: 'Garlic & Anise',
        detail: 'Steamer aromatics',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 5,
      },
      {
        name: 'Spring Onion',
        detail: 'Fresh garnish',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -7,
      },
    ],
  },
  {
    id: 'char-siu-pork-belly',
    indexLabel: '07',
    categoryKicker: 'FROM THE ROAST',
    titleWhite: 'CHAR SIU',
    titleYellow: 'PORK BELLY',
    subtitle: 'Wildflower Honey-Lacquered Roast Pork',
    description:
      'Slow-roasted pork belly lacquered in wildflower honey, five-spice and fermented red bean, charred over fruitwood embers.',
    price: 695,
    spiceFlames: 2,
    pillTags: ['PORK BELLY', 'WILDFLOWER HONEY', 'FIVE SPICE', 'CHARRED SCALLION'],
    image: '/assets/dishes/dish_char_siu_pork.jpg',
    bgColor: '#6D1B14',
    ringColor: '#D97724',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Smoky honey glaze, melt-in-mouth',
      heat: 2,
      umami: 5,
      sweet: 4,
      tang: 2,
      smoke: 5,
      pairWith: 'Smoked Oolong Old Fashioned',
      allergens: 'Soy, sesame',
    },
    ingredients: [
      {
        name: 'Roasted Garlic',
        detail: 'Charred confit',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -6,
      },
      {
        name: 'Young Ginger',
        detail: 'Honey infusion',
        cutoutImage: INGREDIENT_CUTOUTS.ginger,
        iconType: 'ginger',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 7,
      },
      {
        name: 'Five-Spice Sesame',
        detail: 'Toasted crust',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'sesame',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -5,
      },
      {
        name: 'Red Chili',
        detail: 'Warm ember heat',
        cutoutImage: INGREDIENT_CUTOUTS.chili,
        iconType: 'chili',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 6,
      },
      {
        name: 'Spring Onion',
        detail: 'Fresh curls',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -8,
      },
    ],
  },
  {
    id: 'black-pepper-chicken',
    indexLabel: '08',
    categoryKicker: 'FROM THE WOK',
    titleWhite: 'BLACK PEPPER',
    titleYellow: 'WOK CHICKEN',
    subtitle: '900°F Kampot Pepper & Burnt Garlic',
    description:
      'Wok-seared chicken thighs tossed over roaring flames with crushed Kampot black pepper, golden garlic chips and superior oyster jus.',
    price: 645,
    spiceFlames: 3,
    pillTags: ['WOK CHICKEN', 'KAMPOT PEPPER', 'BURNT GARLIC', 'SCALLION'],
    image: '/assets/dishes/dish_black_pepper_chicken.jpg',
    bgColor: '#6E1423',
    ringColor: '#C2182B',
    accentTone: '#FFC928',
    flavorProfile: {
      tagline: 'Bold pepper heat, smoky wok hei',
      heat: 3,
      umami: 5,
      sweet: 2,
      tang: 2,
      smoke: 5,
      pairWith: 'Five-Spice Negroni',
      allergens: 'Soy, sesame, gluten',
    },
    ingredients: [
      {
        name: 'Kampot Pepper',
        detail: 'Crushed peppercorns',
        cutoutImage: INGREDIENT_CUTOUTS.sesamePepper,
        iconType: 'peppercorn',
        desktopPos: { top: '17%', left: '43%' },
        rotationDeg: -5,
      },
      {
        name: 'Burnt Garlic',
        detail: 'Golden chips',
        cutoutImage: INGREDIENT_CUTOUTS.garlic,
        iconType: 'garlic',
        desktopPos: { top: '33%', left: '52%' },
        rotationDeg: 8,
      },
      {
        name: 'Young Ginger',
        detail: 'Wok aromatics',
        cutoutImage: INGREDIENT_CUTOUTS.ginger,
        iconType: 'ginger',
        desktopPos: { top: '50%', left: '55%' },
        rotationDeg: -4,
      },
      {
        name: 'Red Chili',
        detail: 'Seared pods',
        cutoutImage: INGREDIENT_CUTOUTS.chili,
        iconType: 'chili',
        desktopPos: { top: '67%', left: '52%' },
        rotationDeg: 6,
      },
      {
        name: 'Spring Scallion',
        detail: 'Charred batons',
        cutoutImage: INGREDIENT_CUTOUTS.scallion,
        iconType: 'scallion',
        desktopPos: { top: '82%', left: '43%' },
        rotationDeg: -8,
      },
    ],
  },
];

export type TableCategory =
  | 'All'
  | 'Indian Specials'
  | 'Dim Sum'
  | 'From The Wok'
  | 'Roast'
  | 'Noodles & Rice'
  | 'Noodles'
  | 'Rice'
  | 'Desserts'
  | 'Cocktails'
  | 'The Wok Tasting'
  | 'Teas'
  | 'Mocktails';

export interface CravingCategoryItem {
  id: TableCategory;
  label: string;
  image: string;
  cutoutImage: string;
  plateCountLabel: string;
  startingPrice: number;
}

export const CRAVING_CATEGORIES: CravingCategoryItem[] = [
  {
    id: 'Indian Specials',
    label: 'Indian Specials',
    image: '/assets/categories/cat_indian.png',
    cutoutImage: '/assets/categories/cat_indian.png',
    plateCountLabel: '10 PLATES',
    startingPrice: 95,
  },
  {
    id: 'Dim Sum',
    label: 'Dim Sum',
    image: '/assets/categories/cat_dim_sum.png',
    cutoutImage: '/assets/categories/cat_dim_sum.png',
    plateCountLabel: '04 PLATES',
    startingPrice: 390,
  },
  {
    id: 'From The Wok',
    label: 'From the Wok',
    image: '/assets/categories/cat_wok.png',
    cutoutImage: '/assets/categories/cat_wok.png',
    plateCountLabel: '04 PLATES',
    startingPrice: 415,
  },
  {
    id: 'Roast',
    label: 'Roast',
    image: '/assets/categories/cat_roast.png',
    cutoutImage: '/assets/categories/cat_roast.png',
    plateCountLabel: '02 PLATES',
    startingPrice: 695,
  },
  {
    id: 'Noodles',
    label: 'Noodles',
    image: '/assets/categories/cat_noodles.png',
    cutoutImage: '/assets/categories/cat_noodles.png',
    plateCountLabel: '02 PLATES',
    startingPrice: 495,
  },
  {
    id: 'Rice',
    label: 'Rice',
    image: '/assets/categories/cat_rice.png',
    cutoutImage: '/assets/categories/cat_rice.png',
    plateCountLabel: '02 PLATES',
    startingPrice: 455,
  },
  {
    id: 'Cocktails',
    label: 'Cocktails',
    image: '/assets/categories/cat_cocktails.png',
    cutoutImage: '/assets/categories/cat_cocktails.png',
    plateCountLabel: '08 POURS',
    startingPrice: 340,
  },
  {
    id: 'Desserts',
    label: 'Desserts',
    image: '/assets/categories/cat_desserts.png',
    cutoutImage: '/assets/categories/cat_desserts.png',
    plateCountLabel: '03 PLATES',
    startingPrice: 355,
  },
  {
    id: 'The Wok Tasting',
    label: 'The Wok Tasting',
    image: '/assets/categories/cat_tasting.png',
    cutoutImage: '/assets/categories/cat_tasting.png',
    plateCountLabel: '06 COURSES',
    startingPrice: 1690,
  },
];

export interface TableDishItem {
  id: string;
  name: string;
  category: Exclude<TableCategory, 'All'>;
  price: number; // in INR
  description: string;
  portion: string;
  image: string;
  accentColor: string;
  badge?: string;
}

export const TABLE_MENU_DISHES: TableDishItem[] = [
  {
    id: 'truffle-xlb',
    name: 'TRUFFLE XIAO LONG BAO',
    category: 'Dim Sum',
    price: 585,
    description: 'Delicate soup dumplings filled with rich pork broth & black truffle (6 pcs)',
    portion: '6 pcs',
    image: GENERATED_IMAGES.xiaoLongBao,
    accentColor: '#A50036',
    badge: 'Signature',
  },
  {
    id: 'red-oil-wontons',
    name: 'RED OIL WONTONS',
    category: 'Dim Sum',
    price: 475,
    description: 'Silky pork & shrimp wontons in house-infused Sichuan chili oil (8 pcs)',
    portion: '8 pcs',
    image: GENERATED_IMAGES.redOilWontons,
    accentColor: '#C20A48',
    badge: 'Chef Pick',
  },
  {
    id: 'crispy-spring-rolls',
    name: 'CRISPY SPRING ROLLS',
    category: 'Dim Sum',
    price: 390,
    description: 'Golden pastry rolls stuffed with shiitake mushrooms, cabbage & glass noodles',
    portion: '4 pcs',
    image: '/assets/dishes/dish_crispy_spring_rolls.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'prawn-har-gow',
    name: 'PRAWN HAR GOW',
    category: 'Dim Sum',
    price: 540,
    description: 'Translucent crystal dumplings pleated around whole wild sea prawns',
    portion: '4 pcs',
    image: '/assets/categories/cat_dim_sum.png',
    accentColor: '#A50036',
  },
  {
    id: 'kung-pao-prawns',
    name: 'KUNG PAO PRAWNS',
    category: 'From The Wok',
    price: 615,
    description: 'Wok-tossed king prawns with dried chilies, roasted peanuts & Sichuan pepper',
    portion: 'Sharing Plate',
    image: GENERATED_IMAGES.kungPaoPrawns,
    accentColor: '#853C20',
    badge: 'Wok Hei',
  },
  {
    id: 'wok-tossed-pak-choi',
    name: 'WOK TOSSED PAK CHOI',
    category: 'From The Wok',
    price: 525,
    description: 'Tender baby bok choy flash-seared with burnt garlic & superior soy glaze',
    portion: 'Sharing Plate',
    image: GENERATED_IMAGES.wokFireBanner,
    accentColor: '#65051F',
  },
  {
    id: 'black-pepper-chicken',
    name: 'BLACK PEPPER CHICKEN',
    category: 'From The Wok',
    price: 645,
    description: 'Wok-charred chicken thighs glazed in crushed Kampot black pepper & oyster jus',
    portion: 'Sharing Plate',
    image: '/assets/dishes/dish_black_pepper_chicken.jpg',
    accentColor: '#A50036',
  },
  {
    id: 'garlic-broccoli',
    name: 'GARLIC BROCCOLI',
    category: 'From The Wok',
    price: 415,
    description: 'Crisp florets tossed over high flame with golden garlic chips & sesame oil',
    portion: 'Small Plate',
    image: '/assets/dishes/dish_garlic_broccoli.jpg',
    accentColor: '#65051F',
  },
  {
    id: 'dan-dan-noodles',
    name: 'DAN DAN NOODLES',
    category: 'Noodles & Rice',
    price: 545,
    description: 'Hand-pulled wheat noodles in roasted sesame paste, chili oil & minced pork',
    portion: 'Bowl',
    image: '/assets/dishes/dish_noodle_bowl_top.jpg',
    accentColor: '#A50036',
    badge: 'Popular',
  },
  {
    id: 'prawn-wok-fried-rice',
    name: 'PRAWN WOK FRIED RICE',
    category: 'Noodles & Rice',
    price: 625,
    description: 'Smoky jasmine rice tossed with sweet sea prawns, egg & spring onion',
    portion: 'Bowl',
    image: '/assets/dishes/dish_prawn_fried_rice.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'hakka-veg-noodles',
    name: 'HAKKA VEG NOODLES',
    category: 'Noodles & Rice',
    price: 495,
    description: 'High-flame wok noodles tossed with julienned peppers, cabbage & dark soy',
    portion: 'Bowl',
    image: '/assets/dishes/dish_hakka_noodles.jpg',
    accentColor: '#65051F',
  },
  {
    id: 'egg-fried-rice',
    name: 'EGG FRIED RICE',
    category: 'Noodles & Rice',
    price: 455,
    description: 'Classic wok-smoked jasmine rice with free-range egg ribbons & burnt garlic',
    portion: 'Bowl',
    image: '/assets/dishes/dish_noodle_bowl_top.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'cantonese-roast-duck',
    name: 'CANTONESE ROAST DUCK',
    category: 'Roast',
    price: 845,
    description: '48-hour air-dried jujube wood roast duck with steamed pancakes & plum sauce',
    portion: 'Half Duck',
    image: '/assets/dishes/dish_roast_duck_platter.jpg',
    accentColor: '#65051F',
    badge: 'House Icon',
  },
  {
    id: 'char-siu-pork-belly',
    name: 'CHAR SIU PORK BELLY',
    category: 'Roast',
    price: 695,
    description: 'Wildflower honey-lacquered pork belly with charred caramelized edges',
    portion: 'Sharing Plate',
    image: '/assets/dishes/dish_char_siu_pork.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'chicken-biryani',
    name: 'CHICKEN BIRYANI',
    category: 'Indian Specials',
    price: 349,
    description: 'Fragrant saffron-infused aged basmati rice layered with spiced chicken, caramelized onions & fresh mint',
    portion: 'Handi Bowl',
    image: '/assets/dishes/dish_chicken_biryani.jpg',
    accentColor: '#A50036',
    badge: 'Royal Dum',
  },
  {
    id: 'butter-chicken',
    name: 'BUTTER CHICKEN',
    category: 'Indian Specials',
    price: 395,
    description: 'Tandoor-charred chicken tikka simmered in velvety smoked tomato, fenugreek & churned white butter gravy',
    portion: 'Sharing Bowl',
    image: '/assets/dishes/dish_butter_chicken.jpg',
    accentColor: '#C20A48',
    badge: 'Bestseller',
  },
  {
    id: 'paneer-butter-masala',
    name: 'PANEER BUTTER MASALA',
    category: 'Indian Specials',
    price: 325,
    description: 'Soft malai cottage cheese cubes in a silky cashew-tomato makhani reduction finished with kasuri methi',
    portion: 'Sharing Bowl',
    image: '/assets/dishes/dish_paneer_butter_masala.jpg',
    accentColor: '#853C20',
    badge: 'Veg Favourite',
  },
  {
    id: 'tandoori-chicken',
    name: 'TANDOORI CHICKEN',
    category: 'Indian Specials',
    price: 425,
    description: 'Clay-oven roasted chicken marinated 24 hours in Kashmiri chili, hung curd & roasted cumin, served with mint chutney',
    portion: 'Half Platter',
    image: '/assets/dishes/dish_tandoori_chicken.jpg',
    accentColor: '#A50036',
    badge: 'Charcoal Fired',
  },
  {
    id: 'masala-dosa',
    name: 'MASALA DOSA',
    category: 'Indian Specials',
    price: 180,
    description: 'Crisp golden fermented rice-lentil crepe filled with tempered potato masala, served with coconut chutney & sambar',
    portion: 'Classic Roll',
    image: '/assets/dishes/dish_masala_dosa.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'chicken-tikka',
    name: 'CHICKEN TIKKA',
    category: 'Indian Specials',
    price: 345,
    description: 'Succulent boneless chicken morsels skewered over glowing charcoal with black cardamom, ginger & lime',
    portion: '6 Skewered Pcs',
    image: '/assets/dishes/dish_chicken_tikka.jpg',
    accentColor: '#A50036',
  },
  {
    id: 'hyderabadi-mutton-biryani',
    name: 'HYDERABADI MUTTON BIRYANI',
    category: 'Indian Specials',
    price: 449,
    description: 'Slow-cooked kacchi dum goat meat sealed in dough with long-grain basmati, saffron milk & stone-flower spices',
    portion: 'Royal Handi',
    image: '/assets/dishes/dish_mutton_biryani.jpg',
    accentColor: '#65051F',
    badge: 'Nizam Reserve',
  },
  {
    id: 'chilli-paneer',
    name: 'CHILLI PANEER',
    category: 'Indian Specials',
    price: 295,
    description: 'Indo-Chinese wok-tossed crispy cottage cheese with bell peppers, crushed black pepper, green chilies & dark soy',
    portion: 'Wok Plate',
    image: '/assets/dishes/dish_chilli_paneer.jpg',
    accentColor: '#C20A48',
    badge: 'Indo-Wok',
  },
  {
    id: 'garlic-butter-naan',
    name: 'GARLIC BUTTER NAAN',
    category: 'Indian Specials',
    price: 95,
    description: 'Hand-stretched leavened tandoor flatbread brushed with roasted garlic confit, coriander & artisanal butter',
    portion: '2 Cut Wedges',
    image: '/assets/dishes/dish_garlic_butter_naan.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'gulab-jamun',
    name: 'GULAB JAMUN',
    category: 'Indian Specials',
    price: 145,
    description: 'Warm golden khoya dumplings poached in green cardamom & Damascus rose-water saffron syrup, topped with pistachios',
    portion: '3 Warm Spheres',
    image: '/assets/dishes/dish_gulab_jamun.jpg',
    accentColor: '#A50036',
    badge: 'Sweet Classic',
  },
  {
    id: 'coconut-pudding',
    name: 'COCONUT PUDDING',
    category: 'Desserts',
    price: 385,
    description: 'Chilled silky tender coconut pudding topped with toasted coconut flakes',
    portion: 'Dessert',
    image: '/assets/dishes/dish_roast_duck_platter.jpg',
    accentColor: '#A50036',
  },
  {
    id: 'sesame-balls',
    name: 'SESAME BALLS',
    category: 'Desserts',
    price: 355,
    description: 'Warm crispy glutinous rice spheres filled with molten black sesame lava',
    portion: '4 pcs',
    image: '/assets/dishes/dish_sesame_balls.jpg',
    accentColor: '#853C20',
  },
  {
    id: 'mango-pudding',
    name: 'MANGO PUDDING',
    category: 'Desserts',
    price: 395,
    description: 'Alphonso mango pudding served with Pomelo pearls & condensed milk drizzle',
    portion: 'Dessert',
    image: GENERATED_IMAGES.drinkChampagneCoupe,
    accentColor: '#A50036',
  },
  {
    id: 'sichuan-rita-table',
    name: 'SICHUAN RITA',
    category: 'Cocktails',
    price: 650,
    description: 'Reposado tequila infused with Sichuan peppercorn, blood orange & hibiscus',
    portion: 'Coupe',
    image: GENERATED_IMAGES.sichuanRita,
    accentColor: '#A50036',
  },
  {
    id: 'jasmine-silver-tea',
    name: 'JASMINE SILVER NEEDLE POT',
    category: 'Teas',
    price: 380,
    description: 'Hand-rolled Fujian white tea blossoms steeped in a warm cast-iron pot',
    portion: 'Teapot',
    image: GENERATED_IMAGES.menuBarRedLantern,
    accentColor: '#853C20',
  },
  {
    id: 'lychee-rose-cooler',
    name: 'LYCHEE ROSE SPRITZER',
    category: 'Mocktails',
    price: 340,
    description: 'Sparkling poached lychee nectar, crushed shiso leaf & Damascus rose mist',
    portion: 'Highball',
    image: GENERATED_IMAGES.drinkNeonSourHand,
    accentColor: '#C20A48',
  },
];

export interface FeaturedFoodCard {
  id: string;
  name: string;
  badge: string;
  category: string;
  dietary: string;
  ratingLabel: string;
  price: number; // in INR
  originalPrice: number; // in INR
  savingsLabel: string;
  description: string;
  image: string;
}

export const FEATURED_SHOWCASE_CARDS: FeaturedFoodCard[] = [
  {
    id: 'feat-1',
    name: 'DIM SUM PARTY BOX',
    badge: 'CHEF’S PICK',
    category: 'STEAMER',
    dietary: '4 baskets · 2 teas · for 2',
    ratingLabel: '4.9 ★ (128)',
    price: 1690,
    originalPrice: 2180,
    savingsLabel: 'Save ₹490',
    description: 'Truffle Xiao Long Bao, Prawn Har Gow, Red Oil Wontons & Crispy Spring Rolls.',
    image: GENERATED_IMAGES.xiaoLongBao,
  },
  {
    id: 'feat-2',
    name: 'ROAST DUCK FEAST',
    badge: 'SIGNATURE',
    category: 'ROAST',
    dietary: 'Half duck · fried rice · greens',
    ratingLabel: '4.9 ★ (94)',
    price: 2750,
    originalPrice: 3250,
    savingsLabel: 'Save ₹500',
    description: 'Lacquered Cantonese roast duck with 12 steamed pancakes, scallion & plum jus.',
    image: GENERATED_IMAGES.menuRoastDuckWindow,
  },
  {
    id: 'feat-3',
    name: 'WOK & SPRITZ FOR TWO',
    badge: 'DATE NIGHT',
    category: 'WOK',
    dietary: '2 wok mains · 2 cocktails · 1 starter',
    ratingLabel: '4.8 ★ (112)',
    price: 2190,
    originalPrice: 2590,
    savingsLabel: 'Save ₹400',
    description: 'Kung Pao King Prawns, Black Pepper Chicken, Garlic Broccoli & 2 Lychee Spritzes.',
    image: GENERATED_IMAGES.kungPaoPrawns,
  },
  {
    id: 'feat-4',
    name: 'SUNSET TABLE FOR SIX',
    badge: 'GROUP',
    category: 'SHARING',
    dietary: '6 dim sum · 3 wok mains · 4 drinks',
    ratingLabel: '5.0 ★ (64)',
    price: 2990,
    originalPrice: 3450,
    savingsLabel: 'Save ₹460',
    description: 'Hand-pulled Dan Dan Noodles, Red Oil Wontons, Roast Duck & Prawn Wok Fried Rice.',
    image: GENERATED_IMAGES.menuNoodlesChopsticks,
  },
];

export interface GalleryPanelItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  objectPosition: string;
  tag: string;
}

export const GALLERY_PANELS: GalleryPanelItem[] = [
  {
    id: 'gal-1',
    number: '01',
    title: 'ROAST DUCK',
    subtitle: '48-Hour Jujube Fruitwood Roast',
    description:
      'Lacquered amber skin carved tableside with warm handmade pancakes, crisp cucumber batons, and fermented plum reduction.',
    image: GENERATED_IMAGES.menuRoastDuckWindow,
    objectPosition: 'center center',
    tag: 'Roast Counter',
  },
  {
    id: 'gal-2',
    number: '02',
    title: 'WOK FLAME',
    subtitle: '900°F Carbon-Steel Culinary Theater',
    description:
      'Watch our master chefs command roaring custom wok stations, caramelizing aromatics in split seconds to lock in authentic smoky wok hei.',
    image: GENERATED_IMAGES.wokFireBanner,
    objectPosition: 'center center',
    tag: 'Kitchen Theater',
  },
  {
    id: 'gal-3',
    number: '03',
    title: 'DIM SUM CRAFT',
    subtitle: 'Hand-Pleated Every Morning',
    description:
      'From 18-fold Truffle Xiao Long Bao to translucent crystal har gow, every bamboo basket leaves the steamer seconds before reaching your table.',
    image: GENERATED_IMAGES.xiaoLongBao,
    objectPosition: 'center center',
    tag: 'Bamboo Steamers',
  },
  {
    id: 'gal-4',
    number: '04',
    title: 'TEA SERVICE',
    subtitle: 'Ceremonial High-Mountain Infusions',
    description:
      'Rare 15-year aged Yunnan Pu-Erh, Silver Needle Jasmine, and charcoal-roasted Tieguanyin poured tableside from warmed clay teapots.',
    image: GENERATED_IMAGES.menuBarRedLantern,
    objectPosition: 'center center',
    tag: 'Tea Sommelier',
  },
  {
    id: 'gal-5',
    number: '05',
    title: 'THE BAR',
    subtitle: 'Botanical Elixirs & Sichuan Spirits',
    description:
      'Sip Sichuan peppercorn margaritas, clarified jasmine milk punches, and smoked oolong old fashioneds mixed to complement bold wok spices.',
    image: GENERATED_IMAGES.sichuanRita,
    objectPosition: 'center center',
    tag: 'The Lantern Bar',
  },
  {
    id: 'gal-6',
    number: '06',
    title: 'LONG TABLES',
    subtitle: 'Communal Banquet & Late-Night Salon',
    description:
      'Deep burgundy velvet banquettes, hand-woven amber silk lanterns, and dark walnut tables built for celebratory feasts.',
    image: GENERATED_IMAGES.restaurantInterior,
    objectPosition: 'center center',
    tag: 'Main Salon',
  },
];

export interface MenuBookEntry {
  name: string;
  chineseName: string;
  description: string;
  price: number; // in INR
  dietary?: 'veg' | 'non-veg';
  spicy?: boolean;
  tag?: string;
}

export interface MenuBookSpread {
  id: string;
  chapterLabel: string;
  category: string;
  sealChinese: string;
  stampChar: string;
  pageNumberLeft: string;
  pageNumberRight: string;
  headline: string;
  chefNote: string;
  featuredDishName: string;
  featuredDishCaption: string;
  image: string;
  isTastingSpread?: boolean;
  tastingPriceINR?: number;
  items: MenuBookEntry[];
}

export const MENU_BOOK_SPREADS: MenuBookSpread[] = [
  {
    id: 'dim-sum',
    chapterLabel: 'CHAPTER I',
    category: 'Dim Sum',
    sealChinese: '点心',
    stampChar: '点',
    pageNumberLeft: '01',
    pageNumberRight: '02',
    headline: 'DIM SUM',
    chefNote: 'Folded by hand every morning, steamed to order in bamboo baskets',
    featuredDishName: 'Dim Sum',
    featuredDishCaption: 'Hand-pleated soup dumplings & translucent crystal parcels steamed to order.',
    image: GENERATED_IMAGES.xiaoLongBao,
    items: [
      {
        name: 'Truffle Xiao Long Bao',
        chineseName: '黑松露小笼包',
        description: 'Pork collagen soup dumplings, black Périgord truffle, aged vinegar',
        price: 585,
        dietary: 'non-veg',
        tag: 'Signature',
      },
      {
        name: 'Crystal Prawn Har Gow',
        chineseName: '水晶虾饺',
        description: 'Translucent pleated crystal skin, whole wild sea prawns, bamboo shoot',
        price: 540,
        dietary: 'non-veg',
      },
      {
        name: 'Red Oil Wontons',
        chineseName: '红油抄手',
        description: 'Silky pork & prawn parcels bathed in 7-spice roasted Chengdu chili oil',
        price: 475,
        dietary: 'non-veg',
        spicy: true,
      },
      {
        name: 'Golden Pot Stickers',
        chineseName: '脆底锅贴',
        description: 'Pan-seared crisp skirt dumplings with ginger pork & charred scallion',
        price: 465,
        dietary: 'non-veg',
      },
      {
        name: 'Jade Spinach Dumplings',
        chineseName: '翡翠素饺',
        description: 'Spinach crystal wrapper filled with water chestnut, shiitake & truffle oil',
        price: 445,
        dietary: 'veg',
      },
      {
        name: 'Crispy Spring Rolls',
        chineseName: '香脆春卷',
        description: 'Shiitake mushroom, glass noodle & pickled cabbage rolls with black vinegar',
        price: 390,
        dietary: 'veg',
      },
    ],
  },
  {
    id: 'from-the-wok',
    chapterLabel: 'CHAPTER II',
    category: 'From the Wok',
    sealChinese: '镬炒',
    stampChar: '镬',
    pageNumberLeft: '03',
    pageNumberRight: '04',
    headline: 'FROM THE WOK',
    chefNote: 'Full flame, forty seconds, wok hei in every bite',
    featuredDishName: 'From the Wok',
    featuredDishCaption: 'Full flame, forty seconds, wok hei in every bite',
    image: GENERATED_IMAGES.wokFireBanner,
    items: [
      {
        name: 'Kung Pao Prawns',
        chineseName: '宫保大虾',
        description: 'Wild tiger prawns, roasted cashews, Facing Heaven chilies, Sichuan pepper glaze',
        price: 615,
        dietary: 'non-veg',
        spicy: true,
      },
      {
        name: 'Black Pepper Lamb',
        chineseName: '黑椒羊柳',
        description: 'Wok-seared tender lamb fillets, crushed Kampot pepper & charred scallions',
        price: 685,
        dietary: 'non-veg',
        spicy: true,
      },
      {
        name: 'Fire-Tossed Greens',
        chineseName: '蒜蓉上海青',
        description: 'Crisp baby pak choi & broccolini flash-seared with golden burnt garlic chips',
        price: 525,
        dietary: 'veg',
      },
      {
        name: 'Sichuan Hot Pot Tofu',
        chineseName: '麻婆豆腐',
        description: 'Silken tofu simmered in 3-year fermented Pixian chili bean sauce & numbing oil',
        price: 485,
        dietary: 'veg',
        spicy: true,
      },
      {
        name: 'Five-Spice Crispy Squid',
        chineseName: '椒盐鲜鱿',
        description: 'Flash-fried calamari tossed with wok-toasted garlic, green chili & five-spice salt',
        price: 565,
        dietary: 'non-veg',
      },
    ],
  },
  {
    id: 'roast',
    chapterLabel: 'CHAPTER III',
    category: 'Roast',
    sealChinese: '烧味',
    stampChar: '烧',
    pageNumberLeft: '05',
    pageNumberRight: '06',
    headline: 'ROAST',
    chefNote: 'Hung, glazed and roasted in-house, carved at the table',
    featuredDishName: 'Roast',
    featuredDishCaption: 'Hung, glazed and roasted in-house, carved at the table',
    image: GENERATED_IMAGES.menuRoastDuckWindow,
    items: [
      {
        name: 'Cantonese Roast Duck',
        chineseName: '果木烧鸭',
        description: '48-hour air-dried jujube wood roast duck with steamed pancakes & plum jus',
        price: 845,
        dietary: 'non-veg',
        tag: 'House Icon',
      },
      {
        name: 'Char Siu Pork Belly',
        chineseName: '蜜汁叉烧',
        description: 'Caramelized wildflower honey pork belly with charred smoky edges',
        price: 695,
        dietary: 'non-veg',
      },
      {
        name: 'Carving Board For Two',
        chineseName: '烧味双拼',
        description: 'Half Cantonese Roast Duck, Honey Char Siu & Crispy Macau Pork Belly',
        price: 1650,
        dietary: 'non-veg',
      },
      {
        name: 'Five-Spice Crispy Duck Leg',
        chineseName: '香酥鸭腿',
        description: 'Confit duck leg glazed in star-anise maltose with pickled cucumber salad',
        price: 745,
        dietary: 'non-veg',
      },
    ],
  },
  {
    id: 'noodles-and-rice',
    chapterLabel: 'CHAPTER IV',
    category: 'Noodles & Rice',
    sealChinese: '面饭',
    stampChar: '面',
    pageNumberLeft: '07',
    pageNumberRight: '08',
    headline: 'NOODLES & RICE',
    chefNote: 'Pulled, cut and tossed to order',
    featuredDishName: 'Noodles & Rice',
    featuredDishCaption: 'Pulled, cut and tossed to order',
    image: GENERATED_IMAGES.menuNoodlesChopsticks,
    items: [
      {
        name: 'Dan Dan Noodles',
        chineseName: '担担面',
        description: 'Hand-pulled noodles in roasted sesame paste, crimson chili oil & minced pork',
        price: 545,
        dietary: 'non-veg',
        spicy: true,
      },
      {
        name: 'Hand-Pulled Noodle Soup',
        chineseName: '清炖牛肉面',
        description: '12-hour slow-braised brisket broth, bok choy, coriander & hand-pulled ribbons',
        price: 585,
        dietary: 'non-veg',
      },
      {
        name: 'Dry-Fried Ho Fun',
        chineseName: '干炒河粉',
        description: 'Wide rice noodles seared over roaring flame with bean sprouts, chives & dark soy',
        price: 495,
        dietary: 'veg',
      },
      {
        name: 'Prawn Wok Fried Rice',
        chineseName: '鲜虾炒饭',
        description: 'Wok-smoked jasmine rice tossed with sweet sea prawns, egg & burnt garlic',
        price: 625,
        dietary: 'non-veg',
      },
      {
        name: 'Egg Fried Rice',
        chineseName: '黄金蛋炒饭',
        description: 'Classic smoky jasmine rice with free-range golden egg ribbons & scallion',
        price: 455,
        dietary: 'veg',
      },
    ],
  },
  {
    id: 'bar-and-tea',
    chapterLabel: 'CHAPTER V',
    category: 'Bar & Tea',
    sealChinese: '茶酒',
    stampChar: '茶',
    pageNumberLeft: '09',
    pageNumberRight: '10',
    headline: 'BAR & TEA',
    chefNote: 'Cocktails built on Chinese spirits, teas and spice',
    featuredDishName: 'Bar & Tea',
    featuredDishCaption: 'Cocktails built on Chinese spirits, teas and spice',
    image: GENERATED_IMAGES.menuBarRedLantern,
    items: [
      {
        name: 'Smoked Lychee Old Fashioned',
        chineseName: '乌龙荔枝古典',
        description: 'Bourbon, lychee, lapsang souchong smoke, black sugar bitters',
        price: 785,
        dietary: 'veg',
      },
      {
        name: 'Five-Spice Negroni',
        chineseName: '五香尼格罗尼',
        description: 'Silver needle jasmine gin, Campari, sweet vermouth, star anise',
        price: 750,
        dietary: 'veg',
      },
      {
        name: 'Jasmine Gimlet',
        chineseName: '茉莉金蕾特',
        description: 'Jasmine-infused gin, clarifying lime cordial, white blossom mist',
        price: 725,
        dietary: 'veg',
      },
      {
        name: 'Sunset Highball',
        chineseName: '日落嗨棒',
        description: 'Japanese whisky, yuzu citrus, salted plum soda, shiso leaf',
        price: 695,
        dietary: 'veg',
      },
      {
        name: 'Blood Orange Hibiscus',
        chineseName: '血橙木槿花',
        description: 'Zero-proof Sichuan peppercorn distillate, blood orange & hibiscus tonic',
        price: 445,
        dietary: 'veg',
        spicy: true,
      },
      {
        name: 'Iron Goddess Oolong',
        chineseName: '铁观音乌龙',
        description: 'Charcoal-roasted Anxi Tieguanyin steeped tableside in cast iron',
        price: 345,
        dietary: 'veg',
      },
    ],
  },
  {
    id: 'the-wok-tasting',
    chapterLabel: 'CHAPTER VI',
    category: 'Tasting',
    sealChinese: '鍋气宴',
    stampChar: '宴',
    pageNumberLeft: '11',
    pageNumberRight: '12',
    headline: 'THE WOK TASTING',
    chefNote: 'Six signature courses celebrating fire, steam, and Sichuan spice',
    featuredDishName: 'The Wok Tasting',
    featuredDishCaption: 'A curated six-course banquet designed for the whole table to share.',
    image: GENERATED_IMAGES.kungPaoPrawns,
    isTastingSpread: true,
    tastingPriceINR: 2950,
    items: [
      {
        name: 'Course I · Truffle Xiao Long Bao & Prawn Har Gow',
        chineseName: '头盘点心',
        description: 'Steaming bamboo baskets of our signature hand-pleated soup dumplings',
        price: 585,
        dietary: 'non-veg',
      },
      {
        name: 'Course II · Chengdu Red Oil Wontons',
        chineseName: '红油抄手',
        description: 'Silky pork and prawn parcels in aromatic 7-spice chili oil',
        price: 475,
        dietary: 'non-veg',
        spicy: true,
      },
      {
        name: 'Course III · Cantonese Fruitwood Roast Duck',
        chineseName: '果木烧鸭',
        description: 'Carved tableside with warm lotus pancakes, cucumber & fermented plum sauce',
        price: 845,
        dietary: 'non-veg',
      },
      {
        name: 'Course IV · Wok Hei Kung Pao King Prawns',
        chineseName: '宫保大虾',
        description: 'Flash-seared over 900°F flames with cashews and Facing Heaven chilies',
        price: 615,
        dietary: 'non-veg',
        spicy: true,
      },
      {
        name: 'Course V · Dan Dan Hand-Pulled Noodles & Mango Pudding',
        chineseName: '担担面与甜品',
        description: 'Sesame chili ribbons followed by chilled Alphonso mango pomelo pudding',
        price: 430,
        dietary: 'non-veg',
      },
    ],
  },
];

export interface DrinkCardItem {
  id: string;
  number: string;
  name: string;
  tagline: string;
  topTag?: string;
  notes: string;
  price: number; // in INR
  rotationDeg: number;
  offsetYClass: string;
  image: string;
  objectPosition?: string;
}

export const DRINK_CARDS: DrinkCardItem[] = [
  {
    id: 'drink-1',
    number: '01',
    name: 'SICHUAN RITA',
    tagline: 'TEQUILA · BLOOD ORANGE · SICHUAN PEPPER',
    topTag: 'HOUSE SIGNATURE POUR',
    notes: 'Reposado tequila infused with toasted Hanyuan peppercorn & tart crimson hibiscus.',
    price: 650,
    rotationDeg: -2.2,
    offsetYClass: '-translate-y-2',
    image: GENERATED_IMAGES.sichuanRita,
    objectPosition: 'center center',
  },
  {
    id: 'drink-2',
    number: '02',
    name: 'NEON SOUR',
    tagline: 'GIN · YUZU · CLARIFIED OSMANTHUS FOAM',
    notes: 'Electric Japanese yuzu citrus shaken with botanical gin and silky osmanthus foam.',
    price: 680,
    rotationDeg: 1.8,
    offsetYClass: 'translate-y-5',
    image: GENERATED_IMAGES.drinkNeonSourHand,
    objectPosition: 'center center',
  },
  {
    id: 'drink-3',
    number: '03',
    name: 'JASMINE NEGRONI',
    tagline: 'JASMINE GIN · CAMPARI · SWEET VERMOUTH',
    topTag: 'JASMINE GIN · CAMPARI · VERMOUTH',
    notes: 'Floral cold-brewed jasmine pearls rounding out bittersweet Italian aperitivo.',
    price: 690,
    rotationDeg: -1.8,
    offsetYClass: '-translate-y-5',
    image: GENERATED_IMAGES.drinkLifestyleToast,
    objectPosition: '25% center',
  },
  {
    id: 'drink-4',
    number: '04',
    name: 'OOLONG FASHIONED',
    tagline: 'CHARCOAL OOLONG · SMALL-BATCH BOURBON',
    notes: 'Smoky roasted Tieguanyin tea reduction stirred over a hand-carved crystal ice sphere.',
    price: 720,
    rotationDeg: 2.1,
    offsetYClass: 'translate-y-6',
    image: GENERATED_IMAGES.drinkOolongFashionedMenu,
    objectPosition: 'center center',
  },
  {
    id: 'drink-5',
    number: '05',
    name: 'YUZU SUNSET',
    tagline: 'JUNMAI DAIGINJO · BLOOD PEACH · SHISO',
    notes: 'Crisp sake layered with sun-ripened white peach nectar and crushed red shiso leaf.',
    price: 640,
    rotationDeg: -1.5,
    offsetYClass: '-translate-y-6',
    image: GENERATED_IMAGES.drinkYuzuSunsetGuest,
    objectPosition: 'center center',
  },
  {
    id: 'drink-6',
    number: '06',
    name: 'LYCHEE SPRITZ',
    tagline: 'EMPRESS LYCHEE · PROSECCO BRUT · ROSE',
    topTag: 'SPARKLING APERITIF',
    notes: 'Effervescent and fragrant with whole poached lychee fruit and Damascus rose mist.',
    price: 620,
    rotationDeg: 1.9,
    offsetYClass: 'translate-y-4',
    image: GENERATED_IMAGES.drinkLifestyleToast,
    objectPosition: '70% 60%',
  },
  {
    id: 'drink-7',
    number: '07',
    name: 'GOLDEN COUPE',
    tagline: 'AGED JAPANESE WHISKY · GINGER · 24K LEAF',
    topTag: 'AGED WHISKY & GINGER',
    notes: 'Velvety Nikka Coffey Malt balanced with Canton ginger liqueur and aromatic plum bitters.',
    price: 790,
    rotationDeg: -2.0,
    offsetYClass: '-translate-y-4',
    image: GENERATED_IMAGES.drinkChampagneCoupe,
    objectPosition: 'center 45%',
  },
  {
    id: 'drink-8',
    number: '08',
    name: 'CHAMPAGNE RAIN',
    tagline: 'VINTAGE BLANC DE BLANCS · KUMQUAT CORDIAL',
    topTag: 'BY THE GLASS OR THE BOTTLE',
    notes: 'Chilled French grower champagne awakened with bright house-candied kumquat zest.',
    price: 850,
    rotationDeg: 1.6,
    offsetYClass: 'translate-y-3',
    image: GENERATED_IMAGES.drinkChampagneCoupe,
    objectPosition: 'center 20%',
  },
];

export interface PromoBannerItem {
  id: string;
  scriptKicker: string;
  mainTitle: string;
  subTitle: string;
  description: string;
  priceINR: number;
  schedule: string;
  image: string;
  bgGradient: string;
}

export const PROMO_BANNERS: PromoBannerItem[] = [
  {
    id: 'promo-special',
    scriptKicker: "Today's",
    mainTitle: 'SPECIAL',
    subTitle: 'Wok-Charred Kung Pao King Prawns',
    description: 'Seared over 900°F flames with Facing Heaven chilies, roasted cashews & numbing Sichuan glaze.',
    priceINR: 615,
    schedule: 'Chef’s Daily Feature · Limited Plates',
    image: GENERATED_IMAGES.kungPaoPrawns,
    bgGradient: 'from-[#8B0028] via-[#A50036] to-[#4A0316]',
  },
  {
    id: 'promo-dimsum',
    scriptKicker: 'Hand-Folded',
    mainTitle: 'DIM SUM',
    subTitle: 'Unlimited Bamboo Steamer Brunch',
    description: 'Ninety minutes of endless Truffle Xiao Long Bao, Prawn Har Gow & Chengdu Red Oil Wontons.',
    priceINR: 1850,
    schedule: 'Sat & Sun · 12:00 PM – 04:00 PM',
    image: GENERATED_IMAGES.xiaoLongBao,
    bgGradient: 'from-[#9A0532] via-[#750425] to-[#3B0212]',
  },
  {
    id: 'promo-roast',
    scriptKicker: 'Carved for you',
    mainTitle: 'ROAST DUCK',
    subTitle: '48-Hour Jujube Fruitwood Peking Duck',
    description: 'Crisp lacquered skin carved tableside with handmade lotus pancakes, scallion & plum jus.',
    priceINR: 1650,
    schedule: 'Available Daily · Whole & Half Carve',
    image: GENERATED_IMAGES.menuRoastDuckWindow,
    bgGradient: 'from-[#7A1812] via-[#9E0B2E] to-[#3A0511]',
  },
  {
    id: 'promo-duck-night',
    scriptKicker: 'Every Friday',
    mainTitle: 'DUCK NIGHT',
    subTitle: 'Whole Roast Duck + Two Sichuan Ritas',
    description: 'Kick off the weekend with our signature fruitwood roast duck paired with two craft cocktails.',
    priceINR: 2450,
    schedule: 'Fridays · 07:00 PM Onwards',
    image: GENERATED_IMAGES.kungPaoPrawns,
    bgGradient: 'from-[#65051F] via-[#A50036] to-[#2B020C]',
  },
];

export interface EventMoodCard {
  id: string;
  title: string;
  schedule: string;
  moodTag: string;
  description: string;
  image: string;
  highlight: string;
}

export const EVENT_MOODS: EventMoodCard[] = [
  {
    id: 'mood-1',
    title: 'SUNSET SESSIONS',
    schedule: 'TUE – FRI · 05:00 PM – 07:30 PM',
    moodTag: 'Golden Hour Dim Sum & Aperitifs',
    description: 'Truffle Xiao Long Bao flights and Sichuan Ritas by the sea under warm lantern light.',
    image: GENERATED_IMAGES.restaurantInterior,
    highlight: '2 Cocktails + Dim Sum Basket · ₹1,450',
  },
  {
    id: 'mood-2',
    title: 'AFTER WORK',
    schedule: 'MON – THU · 06:00 PM – 09:00 PM',
    moodTag: 'Small Plates & Craft Pours',
    description: 'Unwind with Red Oil Wontons, Crispy Spring Rolls, and smoked Oolong Old Fashioneds.',
    image: GENERATED_IMAGES.sichuanRita,
    highlight: 'Bar Tapas Pairing · ₹950',
  },
  {
    id: 'mood-3',
    title: 'SLOW SUNDAYS',
    schedule: 'SUNDAYS · 12:00 PM – 04:30 PM',
    moodTag: 'Lazy-Susan Dim Sum & Roast Feast',
    description: 'Endless steaming bamboo baskets, tableside roast duck carving, and Lychee Spritzes.',
    image: GENERATED_IMAGES.xiaoLongBao,
    highlight: 'Unlimited Brunch Feast · ₹1,850',
  },
  {
    id: 'mood-4',
    title: 'BURN THE BAR',
    schedule: 'FRI & SAT · 09:30 PM – LATE',
    moodTag: 'Vinyl Selectors & High-Flame Wok',
    description: 'Late-night vinyl sets beside the glowing cocktail bar with full midnight dim sum service.',
    image: GENERATED_IMAGES.wokFireBanner,
    highlight: 'Live DJ & Midnight Menu',
  },
  {
    id: 'mood-5',
    title: 'CHEF’S CHOICE',
    schedule: 'NIGHTLY · EMPEROR TABLE',
    moodTag: 'Six-Course Wok Hei Tasting',
    description: 'Our master chef’s curated progression of dim sum, fruitwood duck, and king prawns.',
    image: GENERATED_IMAGES.kungPaoPrawns,
    highlight: 'Tasting Menu · ₹2,950 / Guest',
  },
  {
    id: 'mood-6',
    title: 'DATE NIGHT',
    schedule: 'EVERY EVENING · VELVET BOOTHS',
    moodTag: 'Candlelight & Silk Lanterns',
    description: 'Intimate two-guest tasting progression with Champagne Rain welcome pours.',
    image: GENERATED_IMAGES.drinkLifestyleToast,
    highlight: 'Couple’s Feast · ₹3,450',
  },
];
