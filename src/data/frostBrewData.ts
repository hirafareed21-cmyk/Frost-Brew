import snowflakeLatteImg from '../assets/images/fb_snowflake_latte_1797515082041.jpg';
import winterMochaImg from '../assets/images/fb_winter_mocha_chocolate_1797515084402.jpg';
import cinnamonCappuccinoImg from '../assets/images/artisan_winter_latte_1797513350416.jpg';
import caramelSnowBrewImg from '../assets/images/fb_caramel_cinnamon_1797515085489.jpg';
import classicHotChocolateImg from '../assets/images/pastel_cocoa_window_1797674559650.jpg';
import meltedChocolatePourImg from '../assets/images/melted_chocolate_pour_macro_1797516661313.jpg';
import vanillaColdBrewImg from '../assets/images/vanilla_cold_brew_ice_1797516657208.jpg';
import espressoBeansImg from '../assets/images/real_espresso_beans_slate_1797514185152.jpg';
import nordicBeansRoasterImg from '../assets/images/pastel_beans_jars_1797674560765.jpg';
import pouroverSteamImg from '../assets/images/real_pourover_steam_1797514184513.jpg';
import roasteryInteriorImg from '../assets/images/pastel_cafe_interior_1797674508760.jpg';
import winterSpecialsImg from '../assets/images/fb_winter_specials_cookies_1797515086745.jpg';
import cabinExteriorImg from '../assets/images/pastel_village_cabin_1797674509768.jpg';
import snowfallLedgeImg from '../assets/images/frost_brew_real_snowfall_ledge_1797516274780.jpg';
import alpineForestDeerImg from '../assets/images/real_alpine_forest_deer_1797514187015.jpg';

export type CoffeeSize = 'Small' | 'Regular' | 'Large';

export interface MenuCoffeeItem {
  id:
    | 'snowflake-latte'
    | 'winter-mocha'
    | 'cinnamon-cappuccino'
    | 'caramel-snow-brew'
    | 'classic-hot-chocolate'
    | 'vanilla-cold-brew';
  name: string;
  description: string;
  tastingNotes: string;
  basePrice: number;
  image: string;
  imageAlt: string;
  liquidColor: string;
  foamColor: string;
  prepSteps: string[];
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  spanClass: string;
}

export interface CustomerTestimonial {
  id: string;
  name: string;
  visitContext: string;
  quote: string;
  rating: number;
}

export const SIZE_PRICE_DELTA: Record<CoffeeSize, number> = {
  Small: -0.75,
  Regular: 0,
  Large: 0.95,
};

export const MENU_COFFEES: MenuCoffeeItem[] = [
  {
    id: 'snowflake-latte',
    name: 'Snowflake Latte',
    description: 'Creamy espresso with steamed milk and delicate vanilla notes.',
    tastingNotes: 'Creamy Espresso · Steamed Milk · Delicate Vanilla',
    basePrice: 6.25,
    image: snowflakeLatteImg,
    imageAlt: 'Snowflake Latte with delicate white microfoam rosetta in stoneware cup',
    liquidColor: '#765B4B',
    foamColor: '#FAF6F0',
    prepSteps: [
      'Fresh espresso extracting with velvety crema',
      'Steamed milk pouring from brushed steel pitcher',
      'Silky milk marbling into espresso roast',
      'Hand-poured latte rosetta forming cleanly',
      'Warm winter steam rising above the cup',
    ],
  },
  {
    id: 'winter-mocha',
    name: 'Winter Mocha',
    description: 'Rich chocolate blended with freshly brewed espresso.',
    tastingNotes: 'Melted Dark Chocolate · Fresh Espresso · Whipped Cream',
    basePrice: 6.5,
    image: winterMochaImg,
    imageAlt: 'Winter Mocha topped with whipped cream and fine chocolate shavings',
    liquidColor: '#382A25',
    foamColor: '#FAF6F0',
    prepSteps: [
      'Thick melted chocolate pouring into warm ceramic cup',
      'Fresh dark espresso uniting with cocoa base',
      'Steamed milk swirling chocolate & coffee together',
      'Whipped cream swirl & dark chocolate flakes',
      'Rich chocolate drizzle & warm rising steam',
    ],
  },
  {
    id: 'cinnamon-cappuccino',
    name: 'Cinnamon Cappuccino',
    description: 'Smooth cappuccino topped with cinnamon.',
    tastingNotes: 'Classic Espresso · Thick Microfoam · Ground Cinnamon',
    basePrice: 5.5,
    image: cinnamonCappuccinoImg,
    imageAlt: 'Smooth Cinnamon Cappuccino crowned with dense microfoam',
    liquidColor: '#382A25',
    foamColor: '#EAE3D9',
    prepSteps: [
      'Double espresso pouring smoothly into cup',
      'Hot steamed milk uniting with espresso crema',
      'Velvet microfoam rising gently above the rim',
      'Ground cinnamon dusting softly across foam',
      'Finished cappuccino steaming in cabin light',
    ],
  },
  {
    id: 'caramel-snow-brew',
    name: 'Caramel Snow Brew',
    description: 'Creamy caramel coffee with a velvety finish.',
    tastingNotes: 'Smooth Coffee · Velvet Milk · Slow Caramel Finish',
    basePrice: 6.25,
    image: caramelSnowBrewImg,
    imageAlt: 'Caramel Snow Brew layered inside clear café glass beside winter pine',
    liquidColor: '#765B4B',
    foamColor: '#EAE3D9',
    prepSteps: [
      'Clear café glass placed on brown wooden counter',
      'Smooth coffee pouring evenly into glass',
      'Velvety milk layering slowly downward',
      'Warm brown caramel drizzling across white foam',
      'Silky layered finish ready to sip',
    ],
  },
  {
    id: 'classic-hot-chocolate',
    name: 'Classic Hot Chocolate',
    description: 'Rich, warm chocolate topped with whipped cream.',
    tastingNotes: 'Melted Chocolate · Steamed Milk · Whipped Cream',
    basePrice: 5.95,
    image: meltedChocolatePourImg,
    imageAlt: 'Classic Hot Chocolate poured from stoneware jug with glossy chocolate ripples',
    liquidColor: '#382A25',
    foamColor: '#FAF6F0',
    prepSteps: [
      'Rich melted chocolate pouring with circular ripples',
      'Steamed milk folding gently into cocoa',
      'Velvet chocolate swirls forming across surface',
      'Whipped cream crown & dark cocoa flakes',
      'Delicate warm steam rising into chilly air',
    ],
  },
  {
    id: 'vanilla-cold-brew',
    name: 'Vanilla Cold Brew',
    description: 'Smooth coffee with a subtle vanilla sweetness.',
    tastingNotes: 'Slow-Brewed Coffee · Clear Ice · Vanilla Cream',
    basePrice: 5.75,
    image: vanillaColdBrewImg,
    imageAlt: 'Vanilla Cold Brew over clear ice cubes with swirling vanilla milk ribbons',
    liquidColor: '#382A25',
    foamColor: '#EAE3D9',
    prepSteps: [
      'Crystal-clear ice cubes dropping into tall glass',
      'Slow-brewed cold coffee pouring over ice',
      'Silky vanilla milk cascading in marbled ribbons',
      'Fine condensation droplets beading on chilled glass',
      'Smooth Vanilla Cold Brew ready to enjoy',
    ],
  },
];

export const STORY_MEDIA = {
  baristaFireplace: roasteryInteriorImg,
  roastedBeans: nordicBeansRoasterImg,
  beansBackdrop: espressoBeansImg,
  pouroverBackdrop: pouroverSteamImg,
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'g-1',
    title: 'Hot Chocolate by Pastel Village Window',
    category: 'Snow-Covered Windows',
    image: classicHotChocolateImg,
    imageAlt: 'White snowflake ceramic mug of hot chocolate with marshmallows beside frosted window overlooking pastel snowy village',
    spanClass: 'md:col-span-2 md:row-span-2',
  },
  {
    id: 'g-2',
    title: 'Coffee Cups Surrounded by Snow',
    category: 'Winter Outdoors',
    image: snowfallLedgeImg,
    imageAlt: 'Steaming espresso cup resting on fresh crystalline snow overlooking evening lights',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'g-3',
    title: 'Close-Up Latte Art',
    category: 'Latte Art',
    image: snowflakeLatteImg,
    imageAlt: 'Velvety latte art poured in a ceramic cup beside frosty window',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'g-4',
    title: 'Pastel Café Kitchen & Village View',
    category: 'Cozy Café Interior',
    image: roasteryInteriorImg,
    imageAlt: 'Pastel mint and blush-pink café kitchen with coffee jars, hanging mugs, espresso machine, and frosted window overlooking snowy village',
    spanClass: 'md:col-span-2 md:row-span-1',
  },
  {
    id: 'g-5',
    title: 'Pastel Coffee Bean Jars',
    category: 'Coffee Beans',
    image: nordicBeansRoasterImg,
    imageAlt: 'Glass jars filled with roasted espresso beans topped with pastel mint and blush-pink lids beside steaming coffee',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'g-6',
    title: 'Melted Chocolate Pouring',
    category: 'Winter Chocolate',
    image: meltedChocolatePourImg,
    imageAlt: 'Glossy dark melted chocolate pouring into ceramic cup by snowy window',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'g-7',
    title: 'Freshly Brewed Espresso',
    category: 'Espresso Craft',
    image: espressoBeansImg,
    imageAlt: 'Double espresso crema beside whole roasted coffee beans on slate',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'g-8',
    title: 'Pastel River & Village Cabin',
    category: 'Snowy Village View',
    image: cabinExteriorImg,
    imageAlt: 'Pastel sky-blue and blush-pink alpine café cabin beside arched wooden bridge over shimmering blue river',
    spanClass: 'md:col-span-2 md:row-span-1',
  },
  {
    id: 'g-9',
    title: 'Two Mugs & Fresh Cookies',
    category: 'Winter Treat',
    image: winterSpecialsImg,
    imageAlt: 'Two coffee mugs with freshly baked powdered cookies on snow-covered table',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'g-10',
    title: 'Quiet Forest Trail Visitor',
    category: 'Winter Wildlife',
    image: alpineForestDeerImg,
    imageAlt: 'Realistic woodland deer standing calmly in snow-covered pine forest',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
];

export const TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 't-1',
    name: 'Clara Lindqvist',
    visitContext: 'Winter Morning Guest',
    quote: 'The perfect place to enjoy a warm coffee on a cold day. The atmosphere is beautiful.',
    rating: 5,
  },
  {
    id: 't-2',
    name: 'Henrik Solberg',
    visitContext: 'Cabin Regular',
    quote: 'Absolutely loved the hot chocolate. Every detail feels thoughtfully prepared.',
    rating: 5,
  },
  {
    id: 't-3',
    name: 'Maren Takahashi',
    visitContext: 'Weekend Visitor',
    quote: 'Beautiful café, great coffee, and an experience worth coming back for.',
    rating: 5,
  },
];

export const CABIN_MEDIA = {
  insideCabin: roasteryInteriorImg,
  winterSpecials: winterSpecialsImg,
  cabinExterior: cabinExteriorImg,
};

export const CAFE_INFO = {
  brandName: 'FROST & BREW',
  addressPlaceholder: '[Cabin Address Placeholder — 18 Pine Hollow Trail]',
  cityPlaceholder: '[Alpine Village District · Winter Square]',
  hoursPlaceholder: '[Opening Hours Placeholder: Mon–Sun 7:00 AM – 9:00 PM]',
  phonePlaceholder: '[Phone Placeholder: +1 (000) 010-2026]',
  emailPlaceholder: '[Email Placeholder: hello@frostandbrew.example]',
  instagramHandle: '@frostandbrew',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  tiktokUrl: 'https://tiktok.com',
};
