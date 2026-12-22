import heroTruckNight from '../assets/images/hero_truck_night_1797902488463.jpg';
import trompoCloseup from '../assets/images/trompo_closeup_1797902490257.jpg';
import tacosPlate from '../assets/images/tacos_plate_1797902489743.jpg';
import salsaBar from '../assets/images/salsa_bar_1797902491298.jpg';
import nightPrep from '../assets/images/night_prep_1797902505242.jpg';
import vampiroTaco from '../assets/images/vampiro_taco_1797902507946.jpg';
import aguaFresca from '../assets/images/agua_fresca_1797902529734.jpg';
import cateringTier1 from '../assets/images/catering_tier_1_1797902508519.jpg';
import cateringTier2 from '../assets/images/catering_tier_2_1797902508866.jpg';
import cateringTier3 from '../assets/images/catering_tier_3_1797902509446.jpg';

export type ViewMode = 'home' | 'catering';

export interface TruckStory {
  id: string;
  indexLabel: string;
  title: string;
  tag: string;
  price: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
  detailSummary: string;
  rows: Array<{ label: string; value: string }>;
  isHeroTruck?: boolean;
}

export interface CateringTier {
  id: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  objectPosition: string;
  alt: string;
  title: string;
  price: string;
  priceNote: string;
  description: string;
  items: string[];
  buttonLabel: string;
  featured?: boolean;
}

export interface LocationStop {
  id: string;
  day: string;
  /** JavaScript Date.getDay() indices (0=Sun .. 6=Sat) when this stop is active. */
  weekdays: number[];
  hours: string;
  neighborhood: string;
  address: string;
}

export const BRAND_NAME = 'Brasa Adobada';

export const HERO_COPY = {
  headlineLines: ['FIRE', 'CHARRED', 'ADOBADA'] as const,
  // TODO(owner-confirm): Hero says 8 PM — 2 AM while LOCATIONS lists Wed–Thu 1 AM, Fri–Sat 2:30 AM, Sun 12 AM.
  eyebrow: 'NIGHT SERVICE · 8 PM — 2 AM',
  currency: '$',
  price: '14',
  // TODO(owner-confirm): Confirm whether roja salsa wording should be "smoked salsa roja" or "roasted chile de árbol roja".
  body: 'Three hand-pressed corn tortillas stacked with wood-fired adobada sliced straight from the vertical trompo, roasted pineapple, white onion, cilantro, and smoked salsa roja.',
  primaryCta: 'Order pickup',
  secondaryCta: 'Catering tiers',
};

export const STORIES: TruckStory[] = [
  {
    id: 'night-truck',
    indexLabel: '01 / 07',
    title: 'The Night Truck',
    // TODO(owner-confirm): Reconcile Downtown 8 PM — 2 AM tag with LOCATIONS schedule below.
    tag: '8 PM — 2 AM · DOWNTOWN',
    price: '$14',
    image: heroTruckNight,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Open Brasa Adobada food truck at night with neon signs and smoke rising from the grill',
    detailSummary:
      'Matte-black service window parked on open asphalt after dark. The neon stays lit until the last cut leaves the vertical spit, with oak smoke drifting straight from the plancha.',
    isHeroTruck: true,
    rows: [
      { label: 'Service', value: 'Wednesday — Sunday, 8:00 PM to 2:00 AM' },
      { label: 'Fire', value: 'Vertical gas-assisted trompo finished over oak embers' },
      { label: 'Window', value: 'Walk-up counter, pre-order pickup shelf' },
      { label: 'Payment', value: 'Card, tap, and exact cash accepted' },
    ],
  },
  {
    id: 'vertical-trompo',
    indexLabel: '02 / 07',
    title: 'El Trompo',
    tag: '24-HOUR ADOBO MARINADE',
    // TODO(owner-confirm): Single taco is $4 (3×$4=$12) vs Taco Trio plate at $14. Confirm pricing difference.
    price: '$4',
    image: trompoCloseup,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Shaved wood-fired adobada rotating on the vertical trompo under charred pineapple',
    detailSummary:
      'Thinly sliced pork shoulder steeped overnight in toasted guajillo, dried pasilla, charred garlic, Mexican oregano, and citrus vinegar. Stacked by hand beneath a fresh pineapple crown.',
    rows: [
      { label: 'Chiles', value: 'Guajillo, pasilla, chile de árbol, achiote paste' },
      { label: 'Marinade', value: '24 hours cold rest before hand stacking' },
      { label: 'Finish', value: 'Shaved thin to order with caramelized pineapple' },
      { label: 'Single taco', value: '$4.00 · Add melted Oaxaca cheese +$1.50' },
    ],
  },
  {
    id: 'adobada-trio',
    indexLabel: '03 / 07',
    title: 'Taco Trio',
    tag: 'SIGNATURE PLATE',
    // TODO(owner-confirm): Confirm why Trio is $14 while three single El Trompo tacos total $12 (e.g., extra pineapple/salsa flight/charred limes).
    price: '$14',
    image: tacosPlate,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Three double-pressed corn tortilla adobada tacos on dark slate with grilled pineapple',
    detailSummary:
      'Three double-pressed heirloom corn tortillas blistered directly on cast iron, finished with crisp shaved adobada, finely diced white onion, fresh cilantro, roasted pineapple, and house roja.',
    rows: [
      { label: 'Tortilla', value: 'Nixtamalized yellow corn, pressed per order' },
      { label: 'Topping', value: 'White onion, flat-leaf cilantro, grilled pineapple' },
      { label: 'Salsa pairing', value: 'Roasted chile de árbol roja & smoked tomatillo' },
      { label: 'Price', value: '$14.00 for three tacos and charred limes' },
    ],
  },
  {
    id: 'stone-salsas',
    indexLabel: '04 / 07',
    title: 'Molcajete Bar',
    tag: 'THREE HOUSE SALSAS',
    // TODO(owner-confirm): Specify what the $3 price covers (e.g., tasting trio cup / extra jar) vs included pickled onions & limes.
    price: '$3',
    image: salsaBar,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Volcanic stone molcajetes holding verde, roja, and dark sesame salsa macha',
    detailSummary:
      'Every batch is crushed warm in volcanic basalt before the truck rolls out: dark sesame salsa macha, bright roasted tomatillo verde, and smoky chile de árbol roja with pickled red onion.',
    rows: [
      { label: 'Verde', value: 'Charred tomatillo, serrano, white onion, key lime' },
      { label: 'Roja', value: 'Fire-roasted tomato, chile de árbol, toasted garlic' },
      { label: 'Macha', value: 'Morita oil, toasted pepitas, sesame, sea salt' },
      { label: 'Extras', value: 'Pickled red onions and halved limes included' },
    ],
  },
  {
    id: 'midnight-plancha',
    indexLabel: '05 / 07',
    title: 'The Plancha',
    tag: 'KITCHEN WINDOW',
    // TODO(owner-confirm): Card title is "The Plancha" while $11 price corresponds to the Quesataco plate row. Confirm dish title vs price.
    price: '$11',
    image: nightPrep,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Inside the matte-black food truck galley with steam rising off the cast-iron plancha',
    detailSummary:
      'Inside the stainless galley, every corn tortilla hits dry steel at 450 degrees before meeting the carving board. Small batches keep the smoke clean and the char consistent past midnight.',
    rows: [
      { label: 'Capacity', value: 'Up to 180 tacos fired per hour on two stations' },
      { label: 'Temperature', value: '450°F dry iron for masa blister & cheese crisp' },
      { label: 'Equipment', value: 'Custom 22-foot matte-black step van' },
      { label: 'Quesataco plate', value: '$11.00 for two crisp-edged tacos' },
    ],
  },
  {
    id: 'vampiro-cheese',
    indexLabel: '06 / 07',
    title: 'Vampiro',
    tag: 'CRISP OAXACA CHEESE',
    price: '$6',
    image: vampiroTaco,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Crisp griddled corn tortilla folded with charred Oaxaca cheese, adobada, and salsa macha',
    detailSummary:
      'A griddled corn tortilla toasted flat until crisp, layered with lace-charred Oaxaca cheese, double shaved adobada, pineapple cubes, and dark salsa macha oil.',
    rows: [
      { label: 'Cheese', value: 'Pulled Oaxaca crisped directly onto the iron' },
      { label: 'Portion', value: 'Single oversized crisp fold, cut to share' },
      { label: 'Heat', value: 'Served mild with salsa macha on the side' },
      { label: 'Price', value: '$6.00 each · Two for $11.00' },
    ],
  },
  {
    id: 'aguas-frescas',
    indexLabel: '07 / 07',
    title: 'Aguas Frescas',
    tag: 'SMOKED JAMAICA & HORCHATA',
    price: '$5',
    image: aguaFresca,
    imageWidth: 1376,
    imageHeight: 768,
    alt: 'Chilled glasses of smoked hibiscus jamaica and cinnamon rice horchata over clear ice',
    detailSummary:
      'Steeped cold each afternoon to cut through wood smoke and dried chile heat: toasted cinnamon rice horchata and tart hibiscus flower infused with a whisper of charred orange peel.',
    rows: [
      { label: 'Jamaica', value: 'Whole dried hibiscus, demerara sugar, charred peel' },
      { label: 'Horchata', value: 'Soaked long-grain rice, Ceylon cinnamon, vanilla bean' },
      { label: 'Serve', value: '16 oz over clear cubed ice' },
      { label: 'Price', value: '$5.00 per cup' },
    ],
  },
];

export const CATERING_TIERS: CateringTier[] = [
  {
    id: 'counter-drop',
    image: cateringTier1,
    imageWidth: 1200,
    imageHeight: 896,
    objectPosition: 'center center',
    alt: 'Counter Drop catering setup with warm ceramic platters of adobada tacos and salsas',
    title: 'Counter Drop',
    price: '$680',
    priceNote: 'UP TO 30 GUESTS · DELIVERY',
    description:
      'Everything pressed and carved at the truck before arriving warm in ceramic platters for studio nights and intimate dinners.',
    items: [
      '90 hand-pressed adobada corn tacos',
      'Three volcanic stone salsa jars',
      'Charred pineapple, onion, and cilantro trays',
      'Halved key limes and pickled red onions',
      'Compostable plates and napkins included',
    ],
    buttonLabel: 'Reserve drop',
  },
  {
    id: 'portable-trompo',
    image: cateringTier2,
    imageWidth: 1200,
    imageHeight: 896,
    objectPosition: 'center 16%',
    alt: 'Portable matte-black countertop vertical trompo station topped with fresh pineapple crown',
    title: 'Portable Trompo',
    price: '$1,450',
    priceNote: 'UP TO 60 GUESTS · 3 HOURS',
    description:
      'One taquero and our matte-black countertop vertical spit set up on site, carving adobada and crisping Oaxaca vampiros to order.',
    items: [
      'Live vertical trompo station with pineapple crown',
      'Unlimited tacos and vampiros for 3 hours',
      'Freshly griddled handmade corn tortillas',
      'Full molcajete bar with three house salsas',
      'Two chilled aguas frescas dispensers',
    ],
    buttonLabel: 'Book trompo',
    featured: true,
  },
  {
    id: 'full-truck',
    image: cateringTier3,
    imageWidth: 1200,
    imageHeight: 896,
    objectPosition: 'center 22%',
    alt: 'Full matte-black Brasa Adobada truck parked at dusk with illuminated window and chimney smoke',
    title: 'Full Night Truck',
    price: '$2,800',
    priceNote: 'UP TO 140 GUESTS · 4 HOURS',
    description:
      'The complete matte-black Brasa Adobada truck parked at your courtyard or venue with lit neon, open window, and full kitchen crew.',
    items: [
      'Dedicated 22-foot truck and three-person crew',
      'Double vertical trompo service for 4 hours',
      // TODO(owner-confirm): Mulitas appear here but are not listed in the 7-item darkroom menu spread.
      'Adobada tacos, Oaxaca vampiros, and mulitas',
      'Molcajete salsa bar and roasted jalapeños',
      'Smoked jamaica and cinnamon horchata bar',
    ],
    buttonLabel: 'Book truck',
  },
];

// TODO(owner-confirm): Verify final recurring street addresses and service hours before launch.
export const LOCATIONS: LocationStop[] = [
  {
    id: 'arts-district',
    day: 'Wednesday — Thursday',
    weekdays: [3, 4],
    hours: '8:00 PM — 1:00 AM',
    neighborhood: 'Arts District',
    address: '418 S Mateo St, Los Angeles, CA',
  },
  {
    id: 'eastside',
    day: 'Friday — Saturday',
    weekdays: [5, 6],
    hours: '8:00 PM — 2:30 AM',
    neighborhood: 'Silver Lake',
    address: '2912 Sunset Blvd, Los Angeles, CA',
  },
  {
    id: 'westside',
    day: 'Sunday',
    weekdays: [0],
    hours: '7:00 PM — 12:00 AM',
    neighborhood: 'Mar Vista',
    address: '12405 Venice Blvd, Los Angeles, CA',
  },
];

export const INQUIRY_TYPES = [
  'Order pickup (Tonight)',
  'Counter Drop catering (up to 30)',
  'Portable Trompo station (up to 60)',
  'Full Night Truck buyout (up to 140)',
  'Location or menu question',
];
