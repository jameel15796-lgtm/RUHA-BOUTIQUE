import { DRESS_DEMO_ITEMS } from './dressDemoCatalog';
import {
  JEWELLERY_DEMO_ITEMS,
  PREMIUM_JEWELLERY_SUBCATEGORIES,
  REGULAR_JEWELLERY_SUBCATEGORIES,
} from './jewelleryDemoCatalog';

export { PREMIUM_JEWELLERY_SUBCATEGORIES, REGULAR_JEWELLERY_SUBCATEGORIES };

import type { GarmentSize, ProductVariant, SaleMode } from '../types/commerce';
export type { GarmentSize, ProductVariant, SaleMode };
export { STANDARD_GARMENT_SIZES } from '../types/commerce';

export type ProductDepartment = 'clothing' | 'jewellery' | 'accessories';
export type ClothingDivision = 'everyday' | 'signature';
export type CollectionSlug = 'suits' | 'lehengas' | 'sarees';
export type PriceTier = 'accessible' | 'elevated' | 'statement';
export type DressLengthSlug = 'short' | 'knee-length' | 'midi' | 'long';

export const DRESS_LENGTH_OPTIONS: Array<{ slug: DressLengthSlug; label: string; shortNote: string }> = [
  { slug: 'short', label: 'Short Dresses', shortNote: 'Above-the-knee flared prints for relaxed daytime ease.' },
  { slug: 'knee-length', label: 'Knee-Length Dresses', shortNote: 'Balanced knee-grazing hems suited to casual and office wear.' },
  { slug: 'midi', label: 'Midi Dresses', shortNote: 'Mid-calf silhouettes with defined waistlines and easy movement.' },
  { slug: 'long', label: 'Long Dresses', shortNote: 'Ankle-length flared printed dresses with tie waist belts.' },
];

export type OccasionSlug =
  | 'everyday'
  | 'office-casual'
  | 'festive'
  | 'wedding-guest'
  | 'mehendi'
  | 'sangeet'
  | 'reception'
  | 'bridal'
  | 'special-celebrations';

export interface CollectionMeta {
  slug: CollectionSlug;
  title: string;
  eyebrow: string;
  shortDescription: string;
  fullDescription: string;
  heroImage: string;
  imageAlt: string;
  imageLabel: string;
}

export interface SubcategoryMeta {
  slug: string;
  label: string;
  department: ProductDepartment;
  division?: ClothingDivision;
  shortDescription: string;
  image: string;
}

export interface OccasionMeta {
  slug: OccasionSlug;
  label: string;
  eyebrow: string;
  shortDescription: string;
  image: string;
}

export interface CreationItem {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  department: ProductDepartment;
  division?: ClothingDivision;
  collection: CollectionSlug | 'jewellery' | 'accessories';
  subcategory: string;
  occasions: OccasionSlug[];
  priceTier: PriceTier;
  featured: boolean;
  newEdition: boolean;
  colorSummary: string;
  colors?: Array<{ name: string; hex: string }>;
  shortNote: string;
  description: string;
  craftsmanshipNote: string;
  fabricStatus: string;
  embroideryStatus: string;
  availabilityStatus: string;
  priceStatus: string;
  badgeLabel: string;
  sizes: GarmentSize[];
  // Live e-commerce fields (populated from Supabase / Admin Panel — never fabricated)
  supabaseProductId?: string;
  variants?: ProductVariant[];
  priceMinor?: number | null;
  currencyCode?: string;
  stockQuantity?: number | null;
  trackInventory?: boolean;
  saleMode?: SaleMode;
  wholesaleMinQty?: number;
  dressLength?: DressLengthSlug;
  // Jewellery / Accessories optional honest metadata
  materialStatus?: string;
  finishStatus?: string;
  stoneDetailsStatus?: string;
  dimensionsStatus?: string;
  weightStatus?: string;
  components?: string[];
  careInstructions?: string;
  images: Array<{
    src: string;
    alt: string;
    caption: string;
    isDetail?: boolean;
  }>;
  isPlaceholderPreview: boolean;
}

export const SITE_INFO = {
  brandName: 'RUHA BOUTIQUE',
  tagline: 'Women’s Fashion, Jewellery & Accessories',
  announcement:
    'Personal Styling & International Enquiries · Serving India, UK, USA, Canada & Australia',
  regions: [
    'India',
    'United Kingdom',
    'United States',
    'Canada',
    'Australia',
    'Other International Destination',
  ],
};

export const HERO_IMAGE = '/images/hero-campaign.jpg';
export const CRAFT_MACRO_IMAGE = '/images/craft-embroidery-macro.jpg';
export const CRAFT_ATELIER_IMAGE = '/images/craft-atelier-table.jpg';
export const HERITAGE_TABLE_IMAGE = '/images/heritage-story.jpg';
export const SOCIAL_FLATLAY_IMAGE = '/images/social-detail-01.jpg';
export const DETAIL_CUFF_IMAGE = '/images/product-suit-01-detail.jpg';
export const REF_SAREE_ARCH_IMAGE = '/images/ref-saree-arch.jpg';
export const REF_BRIDAL_RED_MACRO_IMAGE = '/images/ref-bridal-red-macro.jpg';
export const REF_LEHENGA_COUTURE_IMAGE = '/images/ref-lehenga-ivory-couture.jpg';

export const PLACEHOLDER_NECKLACE = '/images/placeholder-necklace.svg';
export const PLACEHOLDER_EARRINGS = '/images/placeholder-earrings.svg';
export const PLACEHOLDER_BANGLES = '/images/placeholder-bangles.svg';
export const PLACEHOLDER_BRIDAL_JEWELLERY = '/images/placeholder-bridal-jewellery.svg';
export const PLACEHOLDER_ACCESSORIES = '/images/placeholder-accessories.svg';

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: 'suits',
    title: 'Suits',
    eyebrow: 'Women’s Fashion',
    shortDescription:
      'Everyday suits, kurta sets, and finely embroidered three-piece silhouettes.',
    fullDescription:
      'Spanning our Regular Categories and Premium Categories — from breathable daily outfits to heirloom occasion suits.',
    heroImage: '/images/collection-suits.jpg',
    imageAlt: 'Editorial preview portrait of a warm ivory and champagne-gold embroidered Indian suit',
    imageLabel: 'Preview Study — Placeholder Imagery',
  },
  {
    slug: 'lehengas',
    title: 'Lehengas',
    eyebrow: 'Premium Categories',
    shortDescription:
      'Structured skirt ensembles for weddings, sangeet, reception, and bridal dressing.',
    fullDescription:
      'Sculpted silhouettes and measured border embroidery conceived for timeless wedding and celebration dressing.',
    heroImage: '/images/ref-lehenga-ivory-couture.jpg',
    imageAlt: 'Style reference portrait of an ivory floral couture lehenga inside a gilded mirror room',
    imageLabel: 'Style Reference — Replace Before Launch',
  },
  {
    slug: 'sarees',
    title: 'Sarees',
    eyebrow: 'Women’s Fashion',
    shortDescription:
      'Lightweight everyday drapes and ornate heirloom sarees framed by fine borders.',
    fullDescription:
      'Graceful silhouettes spanning casual daytime sarees and ceremonial occasion drapes.',
    heroImage: '/images/ref-saree-arch.jpg',
    imageAlt: 'Style reference portrait of an ivory embroidered silk saree inside a sandstone arch',
    imageLabel: 'Style Reference — Replace Before Launch',
  },
];

export const EVERYDAY_SUBCATEGORIES: SubcategoryMeta[] = [
  {
    slug: 'everyday-suits',
    label: 'Everyday Suits',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Effortless daily silhouettes with subtle finishing.',
    image: '/images/product-suit-01.jpg',
  },
  {
    slug: 'kurta-sets',
    label: 'Kurta Sets',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Paired sets built for comfort and quiet polish.',
    image: '/images/collection-suits.jpg',
  },
  {
    slug: 'cotton-outfits',
    label: 'Cotton Outfits',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Breathable warm-weather weaves for everyday ease.',
    image: '/images/cat-cotton-outfits.jpg',
  },
  {
    slug: 'casual-sarees',
    label: 'Casual Sarees',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Airy drapes for office, brunch, and daytime gatherings.',
    image: '/images/collection-sarees.jpg',
  },
  {
    slug: 'affordable-festive',
    label: 'Festive Daywear',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Lightly embroidered styles for intimate celebrations.',
    image: '/images/product-suit-02.jpg',
  },
  {
    slug: 'anarkali',
    label: 'Anarkali',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Lightweight flared everyday Anarkali silhouettes.',
    image: '/images/cat-regular-anarkali.jpg',
  },
  {
    slug: 'dupattas',
    label: 'Dupattas',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Everyday patterned and bordered drapes for effortless pairing.',
    image: '/images/cat-regular-dupattas.jpg',
  },
  {
    slug: 'printed-dresses',
    label: 'Printed Dress',
    department: 'clothing',
    division: 'everyday',
    shortDescription: 'Flared printed silhouettes across Short, Knee-Length, Midi, and Long lengths.',
    image: '/images/cat-printed-maxi-dress.jpg',
  },
];

export const SIGNATURE_SUBCATEGORIES: SubcategoryMeta[] = [
  {
    slug: 'embroidered-suits',
    label: 'Embroidered Suits',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Refined floral and border needlework from Lucknow & Chandigarh.',
    image: '/images/hero-campaign.jpg',
  },
  {
    slug: 'designer-lehengas',
    label: 'Designer Lehengas',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Statement wedding, sangeet, and bridal ensembles.',
    image: '/images/ref-lehenga-ivory-couture.jpg',
  },
  {
    slug: 'luxury-sarees',
    label: 'Luxury Sarees',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Heirloom borders and graceful evening draping.',
    image: '/images/ref-saree-arch.jpg',
  },
  {
    slug: 'bridal-occasion',
    label: 'Bridal & Wedding',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Elaborate artisanal craftsmanship for milestone ceremonies.',
    image: '/images/collection-lehengas.jpg',
  },
  {
    slug: 'premium-anarkali',
    label: 'Premium Anarkali',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Intricately embroidered floor-length Anarkali ensembles.',
    image: '/images/cat-premium-anarkali.jpg',
  },
  {
    slug: 'designer-dupattas',
    label: 'Designer Dupattas',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Scalloped heirloom drapes with delicate zari and floral needlework.',
    image: '/images/cat-designer-dupattas.jpg',
  },
  {
    slug: 'festive-occasion-wear',
    label: 'Festive & Occasion Wear',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Exclusive embroidered ensembles curated for celebrations.',
    image: '/images/cat-festive-occasion.jpg',
  },
  {
    slug: 'premium-dresses',
    label: 'Premium Dress',
    department: 'clothing',
    division: 'signature',
    shortDescription: 'Hand-embroidered, embellished, and cocktail occasion dresses across four lengths.',
    image: '/images/dress-premium-short.jpg',
  },
];

export const JEWELLERY_SUBCATEGORIES: SubcategoryMeta[] = [
  { slug: 'necklaces-sets', label: 'Necklaces & Sets', department: 'jewellery', shortDescription: 'Coordinated chokers, layered chains, and occasion sets.', image: PLACEHOLDER_NECKLACE },
  { slug: 'earrings', label: 'Earrings', department: 'jewellery', shortDescription: 'Refined studs, drops, and balanced everyday silhouettes.', image: PLACEHOLDER_EARRINGS },
  { slug: 'jhumkas', label: 'Jhumkas', department: 'jewellery', shortDescription: 'Classic bell-shaped silhouettes for festive and wedding wear.', image: PLACEHOLDER_EARRINGS },
  { slug: 'bangles-bracelets', label: 'Bangles & Bracelets', department: 'jewellery', shortDescription: 'Stacked cuffs and delicate wrist accents.', image: PLACEHOLDER_BANGLES },
  { slug: 'rings', label: 'Rings', department: 'jewellery', shortDescription: 'Minimal daily bands and statement occasion rings.', image: PLACEHOLDER_BANGLES },
  { slug: 'maang-tikka', label: 'Maang Tikka', department: 'jewellery', shortDescription: 'Graceful bridal and ceremonial forehead accents.', image: PLACEHOLDER_BRIDAL_JEWELLERY },
  { slug: 'bridal-jewellery', label: 'Bridal Jewellery', department: 'jewellery', shortDescription: 'Curated suites paired with lehengas and bridal sarees.', image: PLACEHOLDER_BRIDAL_JEWELLERY },
  { slug: 'statement-jewellery', label: 'Statement Jewellery', department: 'jewellery', shortDescription: 'Sculptural pieces designed to anchor evening dressing.', image: PLACEHOLDER_NECKLACE },
  { slug: 'everyday-jewellery', label: 'Everyday Jewellery', department: 'jewellery', shortDescription: 'Light, wearable designs suited to daily styling.', image: PLACEHOLDER_EARRINGS },
  { slug: 'festive-jewellery', label: 'Festive Jewellery', department: 'jewellery', shortDescription: 'Luminous accents for celebrations and family gatherings.', image: PLACEHOLDER_NECKLACE },
];

export const ACCESSORIES_SUBCATEGORIES: SubcategoryMeta[] = [
  { slug: 'clutches', label: 'Clutches', department: 'accessories', shortDescription: 'Structured evening clutches for occasion dressing.', image: PLACEHOLDER_ACCESSORIES },
  { slug: 'potli-bags', label: 'Potli Bags', department: 'accessories', shortDescription: 'Soft drawstring evening bags suited to ethnic silhouettes.', image: PLACEHOLDER_ACCESSORIES },
  { slug: 'dupattas', label: 'Dupattas', department: 'accessories', shortDescription: 'Sheer and scalloped embroidered drapes to elevate any suit.', image: DETAIL_CUFF_IMAGE },
  { slug: 'fashion-accessories', label: 'Fashion Accessories', department: 'accessories', shortDescription: 'Curated finishing accents for daily and festive wardrobes.', image: SOCIAL_FLATLAY_IMAGE },
  { slug: 'occasion-accessories', label: 'Occasion Accessories', department: 'accessories', shortDescription: 'Coordinated details crafted for weddings and receptions.', image: PLACEHOLDER_ACCESSORIES },
];

export const OCCASIONS: OccasionMeta[] = [
  { slug: 'everyday', label: 'Everyday', eyebrow: 'Occasion', shortDescription: 'Calm, comfortable outfits and lightweight jewellery.', image: '/images/product-suit-01.jpg' },
  { slug: 'office-casual', label: 'Office & Casual', eyebrow: 'Occasion', shortDescription: 'Polished kurta sets, casual sarees, and minimal studs.', image: '/images/collection-suits.jpg' },
  { slug: 'festive', label: 'Festive', eyebrow: 'Occasion', shortDescription: 'Warm tones, delicate borders, and luminous accents.', image: '/images/product-suit-02.jpg' },
  { slug: 'wedding-guest', label: 'Wedding Guest', eyebrow: 'Occasion', shortDescription: 'Graceful suits, sarees, and refined jewellery pairings.', image: '/images/ref-saree-arch.jpg' },
  { slug: 'mehendi', label: 'Mehendi', eyebrow: 'Occasion', shortDescription: 'Airy daytime ensembles with playful movement.', image: '/images/product-lehenga-02.jpg' },
  { slug: 'sangeet', label: 'Sangeet', eyebrow: 'Occasion', shortDescription: 'Statement evening silhouettes and sculptural earrings.', image: '/images/product-lehenga-01.jpg' },
  { slug: 'reception', label: 'Reception', eyebrow: 'Occasion', shortDescription: 'Ivory couture drama and gilded evening finishes.', image: '/images/ref-lehenga-ivory-couture.jpg' },
  { slug: 'bridal', label: 'Bridal', eyebrow: 'Occasion', shortDescription: 'Heirloom lehengas, crimson relief embroidery, and bridal sets.', image: '/images/collection-lehengas.jpg' },
  { slug: 'special-celebrations', label: 'Special Celebrations', eyebrow: 'Occasion', shortDescription: 'Milestone dinners, anniversaries, and family gatherings.', image: '/images/collection-sarees.jpg' },
];

export const PRICE_TIER_LABELS: Record<PriceTier, string> = {
  accessible: 'Accessible Edit',
  elevated: 'Elevated Craft',
  statement: 'Statement / Bridal',
};

export const JOURNAL_THEMES = [
  {
    id: 'wedding-dressing',
    category: 'Occasion Dressing',
    title: 'Notes on Indian Wedding Wardrobes',
    description:
      'Upcoming editorial reflections on selecting silhouettes, calm colour palettes, and layered jewellery for multi-day celebrations.',
    status: 'Upcoming Editorial',
  },
  {
    id: 'hand-embroidery',
    category: 'Craftsmanship Studies',
    title: 'Closer Look at Hand Embroidery',
    description:
      'A planned photographic essay exploring frame tension, stitch rhythm, and needlework traditions associated with Lucknow and Chandigarh.',
    status: 'Awaiting Photography',
  },
  {
    id: 'family-heritage',
    category: 'Heritage & Craft',
    title: '40 Years of Legacy: Timeless Indian Artistry',
    description:
      'Personal notes on four decades of craftsmanship, intricate hand embroidery, and sharing enduring Indian artistry with modern international wardrobes.',
    status: 'In Preparation',
  },
];

const DEFAULT_SIZES: GarmentSize[] = ['Small', 'Medium', 'Large'];

function makeClothingItem(
  config: Omit<
    CreationItem,
    'department' | 'sizes' | 'isPlaceholderPreview' | 'priceStatus' | 'fabricStatus' | 'embroideryStatus' | 'availabilityStatus'
  > & {
    fabricStatus?: string;
    embroideryStatus?: string;
    availabilityStatus?: string;
  },
): CreationItem {
  return {
    ...config,
    department: 'clothing',
    sizes: DEFAULT_SIZES,
    isPlaceholderPreview: true,
    priceStatus: 'Shared personally upon enquiry',
    fabricStatus:
      config.fabricStatus ||
      'To be confirmed upon enquiry (preview imagery is not a verified fabric specification).',
    embroideryStatus:
      config.embroideryStatus ||
      'Individual handwork details and technique are confirmed before any order proceeds.',
    availabilityStatus:
      config.availabilityStatus ||
      'Placeholder preview slot — Replace with authenticated inventory photography prior to launch.',
  };
}

function makeJewelleryItem(config: {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  subcategory: string;
  occasions: OccasionSlug[];
  priceTier: PriceTier;
  featured?: boolean;
  newEdition?: boolean;
  colorSummary: string;
  shortNote: string;
  description: string;
  components: string[];
  image: string;
}): CreationItem {
  return {
    id: config.id,
    slug: config.slug,
    name: config.name,
    referenceCode: config.referenceCode,
    department: 'jewellery',
    collection: 'jewellery',
    subcategory: config.subcategory,
    occasions: config.occasions,
    priceTier: config.priceTier,
    featured: Boolean(config.featured),
    newEdition: Boolean(config.newEdition),
    colorSummary: config.colorSummary,
    shortNote: config.shortNote,
    description: config.description,
    craftsmanshipNote:
      'Jewellery specifications, plating, and metal composition are never assumed — verified directly upon enquiry.',
    fabricStatus: 'Not applicable (Jewellery item)',
    embroideryStatus: 'Not applicable (see Material & Finish details)',
    availabilityStatus:
      'Awaiting photography & verified specification — Enquire for upcoming release details.',
    priceStatus: 'Shared personally upon enquiry',
    badgeLabel: 'Awaiting Photo',
    sizes: [],
    materialStatus: 'To be confirmed upon enquiry (no unverified gold, silver, or diamond claim).',
    finishStatus: 'Preview finish direction — exact plating confirmed on enquiry.',
    stoneDetailsStatus: 'Confirmed individually upon enquiry.',
    dimensionsStatus: 'Confirmed personally before ordering.',
    weightStatus: 'Confirmed personally before ordering.',
    components: config.components,
    careInstructions:
      'Store dry inside a soft lined pouch away from perfumes, hairspray, and direct moisture. Wipe gently with a dry lint-free cloth after wear.',
    images: [
      {
        src: config.image,
        alt: `Placeholder archive card for ${config.name} — awaiting original jewellery photography`,
        caption: 'Archive placeholder — Replace with authenticated multi-angle photos',
        isDetail: true,
      },
    ],
    isPlaceholderPreview: true,
  };
}

function makeAccessoryItem(config: {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  subcategory: string;
  occasions: OccasionSlug[];
  priceTier: PriceTier;
  featured?: boolean;
  newEdition?: boolean;
  colorSummary: string;
  shortNote: string;
  description: string;
  components: string[];
  image: string;
  badgeLabel?: string;
}): CreationItem {
  return {
    id: config.id,
    slug: config.slug,
    name: config.name,
    referenceCode: config.referenceCode,
    department: 'accessories',
    collection: 'accessories',
    subcategory: config.subcategory,
    occasions: config.occasions,
    priceTier: config.priceTier,
    featured: Boolean(config.featured),
    newEdition: Boolean(config.newEdition),
    colorSummary: config.colorSummary,
    shortNote: config.shortNote,
    description: config.description,
    craftsmanshipNote:
      'Exact materials, dimensions, and finishing details are verified personally upon enquiry.',
    fabricStatus: 'To be confirmed upon enquiry.',
    embroideryStatus: 'Confirmed individually per piece.',
    availabilityStatus:
      'Placeholder preview — Replace with authenticated accessory photography before launch.',
    priceStatus: 'Shared personally upon enquiry',
    badgeLabel: config.badgeLabel || 'Awaiting Photo',
    sizes: [],
    materialStatus: 'To be confirmed upon enquiry.',
    finishStatus: 'Confirmed personally on enquiry.',
    dimensionsStatus: 'Confirmed personally before ordering.',
    components: config.components,
    careInstructions:
      'Keep stored in a breathable cotton dust bag away from sharp jewellery, moisture, and direct sunlight.',
    images: [
      {
        src: config.image,
        alt: `Preview card for ${config.name}`,
        caption: 'Preview placeholder — Replace with authenticated accessory photo',
        isDetail: true,
      },
    ],
    isPlaceholderPreview: true,
  };
}

export const CREATIONS: CreationItem[] = [
  // =========================================================================
  // 1. WOMEN'S CLOTHING — THE EVERYDAY EDIT & THE SIGNATURE COLLECTION (30)
  // =========================================================================
  makeClothingItem({
    id: 'suit-study-01',
    slug: 'ivory-sand-embroidered-suit-study',
    name: 'Ivory & Sand Embroidered Suit Study',
    referenceCode: 'RB-ST-01',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'everyday-suits',
    occasions: ['everyday', 'office-casual', 'festive'],
    priceTier: 'accessible',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Warm ivory and sand with tonal border detail',
    shortNote: 'Tailored ivory suit direction paired with a scalloped bordered drape.',
    description:
      'This visual study represents the understated tonal suit aesthetic guiding RUHA BOUTIQUE. Clean tailoring leaves breathing room for delicate floral needlework along the neckline, cuffs, and sheer drape edge.',
    craftsmanshipNote:
      'Visual reference inspired by fine floral hand embroidery traditions connected with Lucknow and Chandigarh. Exact stitch density and handwork composition are confirmed upon enquiry.',
    images: [
      { src: '/images/product-suit-01.jpg', alt: 'Warm ivory and sand floral embroidered Indian suit with scalloped sheer drape', caption: 'Editorial preview — Front silhouette study' },
      { src: '/images/product-suit-01-detail.jpg', alt: 'Close-up detail preview of tonal ivory floral embroidery on a sleeve cuff', caption: 'Macro detail preview — Cuff and scalloped border study', isDetail: true },
    ],
  }),
  makeClothingItem({
    id: 'suit-study-02',
    slug: 'espresso-chocolate-suit-study',
    name: 'Espresso Chocolate Suit Study',
    referenceCode: 'RB-ST-02',
    division: 'signature',
    collection: 'suits',
    subcategory: 'embroidered-suits',
    occasions: ['festive', 'wedding-guest', 'special-celebrations'],
    priceTier: 'elevated',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Deep espresso chocolate with muted antique gold accents',
    shortNote: 'Deep chocolate suit balanced with quiet metallic neckline detailing.',
    description:
      'Designed as an evening-ready study within our core palette, this look contrasts deep espresso warmth against finely drawn antique gold borders along the yoke, sleeves, and translucent drape.',
    craftsmanshipNote:
      'Illustrates our emphasis on measured border placement rather than heavy embellishment. Final construction and lining specifications are confirmed upon enquiry.',
    images: [
      { src: '/images/product-suit-02.jpg', alt: 'Deep espresso chocolate brown embroidered Indian suit with antique gold border', caption: 'Editorial preview — Deep chocolate study' },
      { src: '/images/craft-embroidery-macro.jpg', alt: 'Artisan hand stitching fine floral threadwork on a wooden frame', caption: 'Craftsmanship reference — Hand embroidery frame study', isDetail: true },
    ],
  }),
  makeClothingItem({
    id: 'suit-study-03',
    slug: 'warm-ivory-plaster-suit-study',
    name: 'Warm Ivory Scalloped Kurta Set',
    referenceCode: 'RB-ST-03',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'kurta-sets',
    occasions: ['everyday', 'office-casual', 'festive'],
    priceTier: 'accessible',
    featured: false,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft cream ivory with subtle champagne needlework',
    shortNote: 'Soft cream embroidered kurta set with matching airy scalloped drape.',
    description:
      'An airy daytime study from our Regular Range pairing warm ivory textures with restrained border detailing suited to family gatherings, luncheons, and relaxed celebrations.',
    craftsmanshipNote:
      'Represents a delicate tonal border layout. Exact embroidery method and thread tone are confirmed on enquiry.',
    images: [
      { src: '/images/collection-suits.jpg', alt: 'Warm ivory embroidered kurta set beside a cream limewash wall', caption: 'Editorial preview — Daylight studio portrait' },
      { src: '/images/product-suit-01-detail.jpg', alt: 'Macro detail of tonal ivory scalloped border embroidery', caption: 'Detail reference — Scalloped cuff study', isDetail: true },
    ],
  }),
  makeClothingItem({
    id: 'suit-study-04',
    slug: 'sandstone-courtyard-occasion-suit',
    name: 'Sandstone Courtyard Occasion Suit',
    referenceCode: 'RB-ST-04',
    division: 'signature',
    collection: 'suits',
    subcategory: 'embroidered-suits',
    occasions: ['festive', 'wedding-guest', 'mehendi'],
    priceTier: 'elevated',
    featured: false,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Warm parchment ivory with champagne floral neckline work',
    shortNote: 'Straight-cut embroidered suit framed against heritage arches.',
    description:
      'Photographed in soft courtyard light, this suit direction balances structured neckline work with a lightly bordered translucent drape for effortless celebration dressing.',
    craftsmanshipNote:
      'Highlights fine floral placements inspired by traditional hand embroidery motifs. Final finished details are verified upon enquiry.',
    images: [
      { src: '/images/hero-campaign.jpg', alt: 'Warm ivory and champagne embroidered Indian suit inside a sunlit courtyard', caption: 'Editorial preview — Courtyard campaign study' },
      { src: '/images/social-detail-01.jpg', alt: 'Flat-lay study of ivory embroidered fabric borders and silk threads', caption: 'Palette reference — Ivory border flat-lay', isDetail: true },
    ],
  }),
  makeClothingItem({
    id: 'suit-study-05',
    slug: 'tonal-ivory-cuff-detail-suit',
    name: 'Tonal Ivory Botanical Suit Slot',
    referenceCode: 'RB-ST-05',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'cotton-outfits',
    occasions: ['everyday', 'office-casual'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'To be confirmed with final photography',
    shortNote: 'Upcoming everyday cotton outfit slot with quiet tonal cuff work.',
    description: 'Prepared slot for an authenticated RUHA BOUTIQUE everyday cotton outfit. Replace imagery and specifications prior to launch.',
    craftsmanshipNote: 'Representative sleeve cuff reference. Exact fabric and stitch density confirmed upon enquiry.',
    images: [{ src: '/images/product-suit-01-detail.jpg', alt: 'Macro study of tonal ivory embroidery on sleeve cuff', caption: 'Slot placeholder — Replace with full suit shoot', isDetail: true }],
  }),
  makeClothingItem({
    id: 'suit-study-06',
    slug: 'espresso-gold-neckline-suit-slot',
    name: 'Deep Espresso Festive Suit Slot',
    referenceCode: 'RB-ST-06',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'affordable-festive',
    occasions: ['festive', 'special-celebrations'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Deep chocolate brown direction (to be confirmed)',
    shortNote: 'Accessible festive suit slot with understated border accents.',
    description: 'Structured placeholder prepared for a future deep espresso brown festive suit. Replace photo and final details before launch.',
    craftsmanshipNote: 'Inspired by calm border framing across neckline and hem.',
    images: [{ src: '/images/product-suit-02.jpg', alt: 'Placeholder deep espresso embroidered suit', caption: 'Slot placeholder — Replace with unique SKU photo' }],
  }),
  makeClothingItem({
    id: 'suit-study-07',
    slug: 'antique-champagne-straight-suit-slot',
    name: 'Antique Champagne Straight Suit Slot',
    referenceCode: 'RB-ST-07',
    division: 'signature',
    collection: 'suits',
    subcategory: 'embroidered-suits',
    occasions: ['wedding-guest', 'reception'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Champagne cream direction (to be confirmed)',
    shortNote: 'Signature champagne occasion suit slot.',
    description: 'Reserved inventory slot for a future champagne-toned embroidered suit set. Replace imagery before public launch.',
    craftsmanshipNote: 'Frame embroidery reference used while final photography is pending.',
    images: [{ src: '/images/craft-embroidery-macro.jpg', alt: 'Fine champagne floral hand embroidery on wooden frame', caption: 'Slot placeholder — Craft reference', isDetail: true }],
  }),
  makeClothingItem({
    id: 'suit-study-08',
    slug: 'parchment-heirloom-suit-slot',
    name: 'Parchment Everyday Kurta Slot',
    referenceCode: 'RB-ST-08',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'kurta-sets',
    occasions: ['everyday', 'office-casual'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm parchment and neutral sand (to be confirmed)',
    shortNote: 'Neutral everyday kurta set slot awaiting final studio shoot.',
    description: 'Prepared product slot for a classic everyday kurta set. Final fabric and sizing confirmed upon enquiry.',
    craftsmanshipNote: 'Flat-lay textile reference showing intended tonal harmony.',
    images: [{ src: '/images/social-detail-01.jpg', alt: 'Flat-lay of cream embroidered borders and champagne spools', caption: 'Slot placeholder — Textile palette study', isDetail: true }],
  }),
  makeClothingItem({
    id: 'suit-study-09',
    slug: 'walnut-archive-festive-suit-slot',
    name: 'Heritage Archive Suit Slot',
    referenceCode: 'RB-ST-09',
    division: 'signature',
    collection: 'suits',
    subcategory: 'embroidered-suits',
    occasions: ['festive', 'special-celebrations'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm neutral and wine accents (to be confirmed)',
    shortNote: 'Seasonal heritage suit slot pairing neutral cloth with subtle accents.',
    description: 'Dedicated slot awaiting final boutique photography for a seasonal heritage suit release.',
    craftsmanshipNote: 'Atelier palette reference displayed until authentic garment imagery is uploaded.',
    images: [{ src: '/images/heritage-story.jpg', alt: 'Folded warm ivory, taupe, and wine embroidered fabrics', caption: 'Slot placeholder — Heritage textile study', isDetail: true }],
  }),
  makeClothingItem({
    id: 'suit-study-10',
    slug: 'atelier-seasonal-suit-slot',
    name: 'Atelier Seasonal Suit Slot',
    referenceCode: 'RB-ST-10',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'everyday-suits',
    occasions: ['everyday', 'festive'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'To be confirmed upon release',
    shortNote: 'Upcoming seasonal everyday suit slot.',
    description: 'Tenth suit catalogue slot prepared for upcoming seasonal drops. Replace before publishing live inventory.',
    craftsmanshipNote: 'Workshop atmosphere reference shown as placeholder.',
    images: [{ src: '/images/craft-atelier-table.jpg', alt: 'Embroidery frame with stretched ivory fabric', caption: 'Slot placeholder — Atelier workshop reference', isDetail: true }],
  }),

  // LEHENGAS (10 — Signature Collection)
  makeClothingItem({
    id: 'lehenga-study-01',
    slug: 'ivory-floral-couture-lehenga-reference',
    name: 'Ivory Floral Couture Lehenga Reference',
    referenceCode: 'RB-LH-01',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'designer-lehengas',
    occasions: ['reception', 'bridal', 'special-celebrations'],
    priceTier: 'statement',
    featured: true,
    newEdition: true,
    badgeLabel: 'Style Reference · Replace',
    colorSummary: 'Warm ivory, champagne-cream, and pale pearl tones',
    shortNote: 'Style reference showcasing a voluminous ivory floral couture lehenga.',
    description:
      'Local visual style reference illustrating full-skirt volume, long-sleeved cropped bodice framing, pearl-trimmed edges, and luminous tonal ivory embellishment.',
    craftsmanshipNote: 'Reference inspiration only — replace with authenticated photography prior to public launch.',
    images: [
      { src: '/images/ref-lehenga-ivory-couture.jpg', alt: 'Voluminous ivory floral couture lehenga beside gilded mirror', caption: 'Style reference — Replace before public launch' },
      { src: '/images/product-lehenga-02.jpg', alt: 'Champagne ivory pleated lehenga editorial study', caption: 'Complementary ivory lehenga study' },
    ],
  }),
  makeClothingItem({
    id: 'lehenga-study-02',
    slug: 'wine-burgundy-lehenga-study',
    name: 'Deep Wine Bridal-Inspired Lehenga Study',
    referenceCode: 'RB-LH-02',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'bridal-occasion',
    occasions: ['sangeet', 'reception', 'bridal'],
    priceTier: 'statement',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Deep wine burgundy with antique champagne accents',
    shortNote: 'Regal wine-toned lehenga ensemble with bordered veil.',
    description: 'Timeless wedding and ceremonial direction pairing a deep wine ground with understated antique gold detailing.',
    craftsmanshipNote: 'Design direction developed alongside skilled artisans. Final handwork method confirmed on enquiry.',
    images: [
      { src: '/images/product-lehenga-01.jpg', alt: 'Deep wine-burgundy embroidered lehenga against travertine stone', caption: 'Editorial preview — Travertine lookbook study' },
      { src: '/images/collection-lehengas.jpg', alt: 'Wine-burgundy lehenga silhouette against dark stone', caption: 'Editorial preview — Gallery lighting study' },
    ],
  }),
  makeClothingItem({
    id: 'lehenga-study-03',
    slug: 'crimson-relief-bridal-lehenga-reference',
    name: 'Crimson Bridal Relief Embroidery Reference',
    referenceCode: 'RB-LH-03',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'bridal-occasion',
    occasions: ['bridal', 'wedding-guest'],
    priceTier: 'statement',
    featured: false,
    newEdition: true,
    badgeLabel: 'Style Reference · Replace',
    colorSummary: 'Bridal crimson red with antique gold metallic relief',
    shortNote: 'Macro style reference of raised metallic bridal border and lattice bodice.',
    description: 'Local visual craftsmanship reference highlighting scalloped silk border work and raised floral metallic relief.',
    craftsmanshipNote: 'Reference inspiration only — replace with original atelier close-up photography before launch.',
    images: [
      { src: '/images/ref-bridal-red-macro.jpg', alt: 'Bridal crimson scalloped border with raised gold metallic embroidery', caption: 'Style reference macro — Replace before public launch', isDetail: true },
      { src: '/images/collection-lehengas.jpg', alt: 'Dark stone editorial lehenga silhouette reference', caption: 'Complementary bridal lehenga silhouette' },
    ],
  }),
  makeClothingItem({
    id: 'lehenga-study-04',
    slug: 'champagne-ivory-lehenga-study',
    name: 'Champagne Ivory Pleated Lehenga Study',
    referenceCode: 'RB-LH-04',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'designer-lehengas',
    occasions: ['mehendi', 'wedding-guest', 'reception'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft champagne ivory and pale antique gold',
    shortNote: 'Sunlit ivory pleated lehenga suited to daytime celebrations.',
    description: 'Highlights vertical pleating, delicate scalloped edging, and soft champagne highlights for daytime weddings and receptions.',
    craftsmanshipNote: 'Final threadwork, lining finish, and weight verified individually upon enquiry.',
    images: [
      { src: '/images/product-lehenga-02.jpg', alt: 'Champagne-ivory pleated lehenga inside a sandstone archway', caption: 'Editorial preview — Daylight ceremony direction' },
      { src: '/images/ref-lehenga-ivory-couture.jpg', alt: 'Ivory couture lehenga reference in gilded room', caption: 'Reference — Couture volume direction' },
    ],
  }),
  makeClothingItem({
    id: 'lehenga-study-05',
    slug: 'burgundy-gallery-lehenga-study',
    name: 'Burgundy Gallery Bridal Lehenga',
    referenceCode: 'RB-LH-05',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'bridal-occasion',
    occasions: ['bridal', 'sangeet', 'reception'],
    priceTier: 'statement',
    featured: false,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Deep muted wine and antique champagne gold',
    shortNote: 'Sculptural evening lehenga pairing botanical skirt panels with sheer veil.',
    description: 'Framed against warm dark stone, capturing understated evening grandeur for winter weddings and receptions.',
    craftsmanshipNote: 'Final bodice construction and panel count confirmed personally on enquiry.',
    images: [{ src: '/images/collection-lehengas.jpg', alt: 'Deep wine-burgundy embroidered lehenga against dark stone wall', caption: 'Editorial preview — Gallery study' }],
  }),
  makeClothingItem({
    id: 'lehenga-study-06',
    slug: 'gilded-reception-lehenga-slot',
    name: 'Gilded Reception Lehenga Slot',
    referenceCode: 'RB-LH-06',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'designer-lehengas',
    occasions: ['reception', 'special-celebrations'],
    priceTier: 'statement',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Ivory and pale gold direction (to be confirmed)',
    shortNote: 'Reserved slot for a reception-ready ivory couture lehenga.',
    description: 'Dedicated product slot awaiting authenticated RUHA BOUTIQUE photography.',
    craftsmanshipNote: 'Reference imagery indicates full-skirt silhouette direction.',
    images: [{ src: '/images/ref-lehenga-ivory-couture.jpg', alt: 'Placeholder ivory couture floral lehenga', caption: 'Slot placeholder — Replace before launch' }],
  }),
  makeClothingItem({
    id: 'lehenga-study-07',
    slug: 'crimson-ceremony-lehenga-slot',
    name: 'Crimson Ceremony Lehenga Slot',
    referenceCode: 'RB-LH-07',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'bridal-occasion',
    occasions: ['bridal'],
    priceTier: 'statement',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Bridal crimson direction (to be confirmed)',
    shortNote: 'Reserved slot for a traditional crimson bridal lehenga.',
    description: 'Reserved bridal slot awaiting original photoshoot images and tailoring details.',
    craftsmanshipNote: 'Macro metallic reference displayed until original bridal lehenga photography is supplied.',
    images: [{ src: '/images/ref-bridal-red-macro.jpg', alt: 'Placeholder crimson metallic embroidery macro', caption: 'Slot placeholder — Replace before launch', isDetail: true }],
  }),
  makeClothingItem({
    id: 'lehenga-study-08',
    slug: 'sandstone-arch-lehenga-slot',
    name: 'Sandstone Arch Day Lehenga Slot',
    referenceCode: 'RB-LH-08',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'designer-lehengas',
    occasions: ['mehendi', 'wedding-guest'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm champagne cream (to be confirmed)',
    shortNote: 'Reserved slot for a daytime destination-wedding pleated lehenga.',
    description: 'Structured slot awaiting final photography for a lightweight daytime lehenga.',
    craftsmanshipNote: 'Final pleating and lining specifications confirmed via enquiry.',
    images: [{ src: '/images/product-lehenga-02.jpg', alt: 'Placeholder champagne pleated lehenga', caption: 'Slot placeholder — Replace with unique SKU photo' }],
  }),
  makeClothingItem({
    id: 'lehenga-study-09',
    slug: 'travertine-wine-lehenga-slot',
    name: 'Travertine Wine Evening Lehenga Slot',
    referenceCode: 'RB-LH-09',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'designer-lehengas',
    occasions: ['sangeet', 'reception'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Deep wine burgundy (to be confirmed)',
    shortNote: 'Reserved slot for an evening wine-toned embroidered lehenga set.',
    description: 'Catalogue placeholder for a deep wine reception lehenga pairing structured tailoring with antique metallic detail.',
    craftsmanshipNote: 'Final embroidery placement confirmed directly through enquiry.',
    images: [{ src: '/images/product-lehenga-01.jpg', alt: 'Placeholder deep wine lehenga ensemble', caption: 'Slot placeholder — Replace with unique SKU photo' }],
  }),
  makeClothingItem({
    id: 'lehenga-study-10',
    slug: 'atelier-bridal-lehenga-slot',
    name: 'Atelier Bridal Commission Lehenga Slot',
    referenceCode: 'RB-LH-10',
    division: 'signature',
    collection: 'lehengas',
    subcategory: 'bridal-occasion',
    occasions: ['bridal', 'special-celebrations'],
    priceTier: 'statement',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Bespoke palette confirmed on enquiry',
    shortNote: 'Reserved slot for made-to-order bridal lehenga consultations.',
    description: 'Final lehenga slot reserved for custom bridal enquiry pieces developed alongside skilled artisans.',
    craftsmanshipNote: 'Workshop embroidery frame displayed as reference while commission samples are photographed.',
    images: [{ src: '/images/craft-embroidery-macro.jpg', alt: 'Artisan hand embroidery frame reference', caption: 'Slot placeholder — Commission reference', isDetail: true }],
  }),

  // SAREES (10 — split thoughtfully between Everyday Casual Sarees & Signature Luxury Sarees)
  makeClothingItem({
    id: 'saree-study-01',
    slug: 'ivory-arch-silk-saree-reference',
    name: 'Ivory Architectural Arch Saree Reference',
    referenceCode: 'RB-SR-01',
    division: 'signature',
    collection: 'sarees',
    subcategory: 'luxury-sarees',
    occasions: ['wedding-guest', 'reception', 'festive'],
    priceTier: 'elevated',
    featured: true,
    newEdition: true,
    badgeLabel: 'Style Reference · Replace',
    colorSummary: 'Warm ivory and antique champagne-gold border',
    shortNote: 'Style reference featuring an ivory saree with delicate floral borders.',
    description: 'Local visual style reference illustrating crisp pleats, sleeveless blouse framing, and antique champagne border finishing.',
    craftsmanshipNote: 'Reference inspiration only — replace with authenticated photography before launch.',
    images: [
      { src: '/images/ref-saree-arch.jpg', alt: 'Warm ivory embroidered silk saree inside a sandstone arch', caption: 'Style reference — Replace before public launch' },
      { src: '/images/collection-sarees.jpg', alt: 'Sunlit cream sheer embroidered saree editorial study', caption: 'Complementary saree drape study' },
    ],
  }),
  makeClothingItem({
    id: 'saree-study-02',
    slug: 'cream-botanical-saree-study',
    name: 'Soft Cream Everyday Saree Study',
    referenceCode: 'RB-SR-02',
    division: 'everyday',
    collection: 'sarees',
    subcategory: 'casual-sarees',
    occasions: ['everyday', 'office-casual', 'festive'],
    priceTier: 'accessible',
    featured: false,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft cream and muted champagne border',
    shortNote: 'Sheer botanical-bordered saree draped for modern everyday occasions.',
    description: 'Fluid movement and quiet delicacy define this saree preview from our Regular Range.',
    craftsmanshipNote: 'Exact drape length, blouse piece details, and embroidery composition confirmed through enquiry.',
    images: [{ src: '/images/collection-sarees.jpg', alt: 'Soft cream translucent embroidered saree in sunlit interior', caption: 'Editorial preview — Saree drape study' }],
  }),
  makeClothingItem({
    id: 'saree-study-03',
    slug: 'pearl-ivory-festive-saree-slot',
    name: 'Pearl Ivory Festive Saree Slot',
    referenceCode: 'RB-SR-03',
    division: 'signature',
    collection: 'sarees',
    subcategory: 'luxury-sarees',
    occasions: ['festive', 'wedding-guest'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Pearl ivory and pale champagne (to be confirmed)',
    shortNote: 'Reserved slot for an ivory festive saree with scattered floral motifs.',
    description: 'Prepared saree slot awaiting original photography and weave confirmation.',
    craftsmanshipNote: 'Reference silhouette only.',
    images: [{ src: '/images/ref-saree-arch.jpg', alt: 'Placeholder ivory saree inside sandstone arch', caption: 'Slot placeholder — Replace before launch' }],
  }),
  makeClothingItem({
    id: 'saree-study-04',
    slug: 'sunlit-cream-organza-saree-slot',
    name: 'Sunlit Cream Casual Saree Slot',
    referenceCode: 'RB-SR-04',
    division: 'everyday',
    collection: 'sarees',
    subcategory: 'casual-sarees',
    occasions: ['everyday', 'office-casual'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Soft cream and sand (to be confirmed)',
    shortNote: 'Reserved slot for an airy daytime casual saree.',
    description: 'Reserved slot for a lightweight cream occasion saree suitable for daytime dressing.',
    craftsmanshipNote: 'Exact fabric composition and border handwork confirmed on enquiry.',
    images: [{ src: '/images/collection-sarees.jpg', alt: 'Placeholder soft cream translucent saree', caption: 'Slot placeholder — Replace with unique SKU photo' }],
  }),
  makeClothingItem({
    id: 'saree-study-05',
    slug: 'scalloped-border-saree-slot',
    name: 'Scalloped Border Saree Slot',
    referenceCode: 'RB-SR-05',
    division: 'signature',
    collection: 'sarees',
    subcategory: 'luxury-sarees',
    occasions: ['wedding-guest', 'special-celebrations'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm alabaster ivory (to be confirmed)',
    shortNote: 'Reserved slot centred around fine scalloped border needlework.',
    description: 'Dedicated product slot awaiting authentic full-drape photography.',
    craftsmanshipNote: 'Macro needlework reference only.',
    images: [{ src: '/images/product-suit-01-detail.jpg', alt: 'Close-up reference of scalloped border needlework', caption: 'Slot placeholder — Border detail reference', isDetail: true }],
  }),
  makeClothingItem({
    id: 'saree-study-06',
    slug: 'champagne-flatlay-saree-slot',
    name: 'Champagne Botanical Saree Slot',
    referenceCode: 'RB-SR-06',
    division: 'everyday',
    collection: 'sarees',
    subcategory: 'casual-sarees',
    occasions: ['festive', 'mehendi'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Cream and muted champagne (to be confirmed)',
    shortNote: 'Reserved slot for a botanical-bordered everyday festive saree.',
    description: 'Prepared slot for an upcoming botanical-bordered saree.',
    craftsmanshipNote: 'Flat-lay fabric and thread study used as temporary placeholder.',
    images: [{ src: '/images/social-detail-01.jpg', alt: 'Flat-lay reference of folded ivory embroidered trim', caption: 'Slot placeholder — Textile palette study', isDetail: true }],
  }),
  makeClothingItem({
    id: 'saree-study-07',
    slug: 'heirloom-bordered-saree-slot',
    name: 'Heirloom Bordered Saree Slot',
    referenceCode: 'RB-SR-07',
    division: 'signature',
    collection: 'sarees',
    subcategory: 'luxury-sarees',
    occasions: ['wedding-guest', 'reception'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Neutral ivory and muted wine direction (to be confirmed)',
    shortNote: 'Reserved slot for a classic heirloom occasion saree.',
    description: 'Catalogue slot awaiting final boutique studio photography.',
    craftsmanshipNote: 'Still-life textile reference shown as placeholder.',
    images: [{ src: '/images/heritage-story.jpg', alt: 'Still life reference of folded neutral and burgundy fabrics', caption: 'Slot placeholder — Textile archive reference', isDetail: true }],
  }),
  makeClothingItem({
    id: 'saree-study-08',
    slug: 'bridal-crimson-border-saree-slot',
    name: 'Crimson Metallic Border Saree Slot',
    referenceCode: 'RB-SR-08',
    division: 'signature',
    collection: 'sarees',
    subcategory: 'luxury-sarees',
    occasions: ['bridal', 'festive'],
    priceTier: 'statement',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Crimson and antique gold direction (to be confirmed)',
    shortNote: 'Reserved slot for a ceremonial crimson saree with raised borders.',
    description: 'Prepared product slot inspired by traditional bridal crimson borders.',
    craftsmanshipNote: 'Macro crimson relief reference displayed until full saree photography is ready.',
    images: [{ src: '/images/ref-bridal-red-macro.jpg', alt: 'Macro reference of raised gold embroidery on crimson border', caption: 'Slot placeholder — Replace before launch', isDetail: true }],
  }),
  makeClothingItem({
    id: 'saree-study-09',
    slug: 'atelier-threadwork-saree-slot',
    name: 'Atelier Threadwork Saree Slot',
    referenceCode: 'RB-SR-09',
    division: 'signature',
    collection: 'sarees',
    subcategory: 'luxury-sarees',
    occasions: ['sangeet', 'special-celebrations'],
    priceTier: 'elevated',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Ivory and antique sand (to be confirmed)',
    shortNote: 'Reserved slot for a hand-embroidered occasion saree edition.',
    description: 'Reserved inventory slot highlighting artisan frame embroidery inspiration.',
    craftsmanshipNote: 'Frame embroidery macro shown as placeholder.',
    images: [{ src: '/images/craft-embroidery-macro.jpg', alt: 'Fine floral embroidery stretched across wooden frame', caption: 'Slot placeholder — Frame craft reference', isDetail: true }],
  }),
  makeClothingItem({
    id: 'saree-study-10',
    slug: 'signature-seasonal-saree-slot',
    name: 'Signature Seasonal Saree Slot',
    referenceCode: 'RB-SR-10',
    division: 'everyday',
    collection: 'sarees',
    subcategory: 'casual-sarees',
    occasions: ['everyday', 'festive'],
    priceTier: 'accessible',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'To be confirmed upon release',
    shortNote: 'Reserved slot for the tenth seasonal saree edition.',
    description: 'Final saree slot prepared for upcoming seasonal releases.',
    craftsmanshipNote: 'Atelier workshop scene used as placeholder.',
    images: [{ src: '/images/craft-atelier-table.jpg', alt: 'Wide editorial atelier scene with wooden embroidery frame', caption: 'Slot placeholder — Atelier reference', isDetail: true }],
  }),

  // =========================================================================
  // 2. JEWELLERY DEPARTMENT (10 Subcategories — Honest Archive Placeholders)
  // =========================================================================
  makeJewelleryItem({
    id: 'jewel-01',
    slug: 'layered-occasion-necklace-set-slot',
    name: 'Layered Occasion Necklace Set',
    referenceCode: 'RB-JW-01',
    subcategory: 'necklaces-sets',
    occasions: ['wedding-guest', 'reception', 'festive'],
    priceTier: 'elevated',
    featured: true,
    newEdition: true,
    colorSummary: 'Antique champagne tone direction (to be confirmed)',
    shortNote: 'Coordinated necklace and matching earrings preview slot.',
    description: 'Planned archive entry for a balanced occasion necklace set pairing cleanly with both Everyday festive suits and Signature sarees.',
    components: ['Necklace', 'Pair of Earrings'],
    image: PLACEHOLDER_NECKLACE,
  }),
  makeJewelleryItem({
    id: 'jewel-02',
    slug: 'minimal-everyday-drop-earrings-slot',
    name: 'Everyday Sculpted Drop Earrings',
    referenceCode: 'RB-JW-02',
    subcategory: 'earrings',
    occasions: ['everyday', 'office-casual'],
    priceTier: 'accessible',
    featured: true,
    newEdition: true,
    colorSummary: 'Warm muted gold tone direction (to be confirmed)',
    shortNote: 'Lightweight everyday earrings conceived for daily wear and office styling.',
    description: 'Accessible jewellery archive slot designed for effortless pairing with kurta sets, cotton outfits, and casual sarees.',
    components: ['Pair of Earrings'],
    image: PLACEHOLDER_EARRINGS,
  }),
  makeJewelleryItem({
    id: 'jewel-03',
    slug: 'classic-bell-jhumkas-slot',
    name: 'Classic Festive Jhumkas',
    referenceCode: 'RB-JW-03',
    subcategory: 'jhumkas',
    occasions: ['festive', 'mehendi', 'wedding-guest'],
    priceTier: 'accessible',
    featured: true,
    newEdition: true,
    colorSummary: 'Muted antique finish direction (to be confirmed)',
    shortNote: 'Traditional bell-shaped jhumkas sized for festive comfort.',
    description: 'Archive placeholder for timeless festive jhumkas. Material, drop length, and exact weight are confirmed before ordering.',
    components: ['Pair of Jhumkas'],
    image: PLACEHOLDER_EARRINGS,
  }),
  makeJewelleryItem({
    id: 'jewel-04',
    slug: 'heirloom-stacked-bangles-slot',
    name: 'Refined Bangle & Bracelet Pair',
    referenceCode: 'RB-JW-04',
    subcategory: 'bangles-bracelets',
    occasions: ['festive', 'wedding-guest', 'sangeet'],
    priceTier: 'elevated',
    featured: true,
    colorSummary: 'Champagne metallic tone direction (to be confirmed)',
    shortNote: 'Balanced wrist stack designed to frame embroidered cuffs.',
    description: 'Jewellery archive slot reserved for wrist stacks and occasion bracelets. Inner diameter sizing confirmed on enquiry.',
    components: ['Pair of Bangles'],
    image: PLACEHOLDER_BANGLES,
  }),
  makeJewelleryItem({
    id: 'jewel-05',
    slug: 'accent-occasion-ring-slot',
    name: 'Sculpted Accent Ring',
    referenceCode: 'RB-JW-05',
    subcategory: 'rings',
    occasions: ['everyday', 'festive', 'special-celebrations'],
    priceTier: 'accessible',
    colorSummary: 'Warm champagne tone (to be confirmed)',
    shortNote: 'Versatile ring silhouette suitable for stacked or solo wear.',
    description: 'Archive entry awaiting authenticated macro photography and ring-size specifications.',
    components: ['Single Ring'],
    image: PLACEHOLDER_BANGLES,
  }),
  makeJewelleryItem({
    id: 'jewel-06',
    slug: 'delicate-maang-tikka-slot',
    name: 'Ceremonial Maang Tikka',
    referenceCode: 'RB-JW-06',
    subcategory: 'maang-tikka',
    occasions: ['mehendi', 'sangeet', 'bridal'],
    priceTier: 'elevated',
    colorSummary: 'Antique tone direction (to be confirmed)',
    shortNote: 'Refined forehead ornament conceived for bridal and festive looks.',
    description: 'Jewellery archive slot for a maang tikka designed to pair gracefully with lehengas and draped sarees.',
    components: ['Maang Tikka'],
    image: PLACEHOLDER_BRIDAL_JEWELLERY,
  }),
  makeJewelleryItem({
    id: 'jewel-07',
    slug: 'bridal-jewellery-suite-slot',
    name: 'Bridal Jewellery Suite',
    referenceCode: 'RB-JW-07',
    subcategory: 'bridal-jewellery',
    occasions: ['bridal', 'reception'],
    priceTier: 'statement',
    colorSummary: 'Ivory pearl & antique tone direction (to be confirmed)',
    shortNote: 'Coordinated statement suite curated for bridal lehenga styling.',
    description: 'Placeholder archive entry for a complete bridal jewellery suite. Exact pieces, stones, and materials confirmed during consultation.',
    components: ['Bridal Necklace', 'Pair of Earrings', 'Maang Tikka'],
    image: PLACEHOLDER_BRIDAL_JEWELLERY,
  }),
  makeJewelleryItem({
    id: 'jewel-08',
    slug: 'evening-statement-necklace-slot',
    name: 'Evening Statement Necklace',
    referenceCode: 'RB-JW-08',
    subcategory: 'statement-jewellery',
    occasions: ['sangeet', 'reception', 'special-celebrations'],
    priceTier: 'statement',
    colorSummary: 'Antique champagne & deep wine accents (to be confirmed)',
    shortNote: 'Architectural statement piece designed to anchor evening silhouettes.',
    description: 'Archive placeholder for a high-impact statement necklace awaiting final multi-angle photography.',
    components: ['Statement Necklace'],
    image: PLACEHOLDER_NECKLACE,
  }),
  makeJewelleryItem({
    id: 'jewel-09',
    slug: 'everyday-minimal-jewellery-slot',
    name: 'Everyday Essential Stud Set',
    referenceCode: 'RB-JW-09',
    subcategory: 'everyday-jewellery',
    occasions: ['everyday', 'office-casual'],
    priceTier: 'accessible',
    colorSummary: 'Soft warm neutral finish (to be confirmed)',
    shortNote: 'Accessible minimal studs built for everyday wardrobes.',
    description: 'Archive slot supporting our accessible everyday jewellery tier. Confirmed specs shared personally upon enquiry.',
    components: ['Pair of Studs'],
    image: PLACEHOLDER_EARRINGS,
  }),
  makeJewelleryItem({
    id: 'jewel-10',
    slug: 'festive-celebration-jewellery-slot',
    name: 'Festive Celebration Necklace Edit',
    referenceCode: 'RB-JW-10',
    subcategory: 'festive-jewellery',
    occasions: ['festive', 'wedding-guest'],
    priceTier: 'elevated',
    colorSummary: 'Champagne metallic tone (to be confirmed)',
    shortNote: 'Festive necklace edit balancing warmth and light wearability.',
    description: 'Placeholder archive entry awaiting authenticated photography and finish verification.',
    components: ['Necklace', 'Matching Earrings'],
    image: PLACEHOLDER_NECKLACE,
  }),

  // =========================================================================
  // 3. FASHION ACCESSORIES DEPARTMENT (Honest Preview & Archive Slots)
  // =========================================================================
  makeAccessoryItem({
    id: 'acc-01',
    slug: 'ivory-evening-clutch-slot',
    name: 'Structured Evening Clutch',
    referenceCode: 'RB-AC-01',
    subcategory: 'clutches',
    occasions: ['wedding-guest', 'reception', 'special-celebrations'],
    priceTier: 'elevated',
    featured: true,
    newEdition: true,
    colorSummary: 'Warm ivory and antique gold tone (to be confirmed)',
    shortNote: 'Refined boxed evening clutch designed to pair with sarees and lehengas.',
    description: 'Accessories archive slot awaiting original studio photography and strap/dimension specifications.',
    components: ['Box Clutch'],
    image: PLACEHOLDER_ACCESSORIES,
  }),
  makeAccessoryItem({
    id: 'acc-02',
    slug: 'embroidered-potli-bag-slot',
    name: 'Embroidered Potli Bag',
    referenceCode: 'RB-AC-02',
    subcategory: 'potli-bags',
    occasions: ['festive', 'mehendi', 'sangeet', 'bridal'],
    priceTier: 'accessible',
    featured: true,
    colorSummary: 'Champagne cream & burgundy direction (to be confirmed)',
    shortNote: 'Soft drawstring evening bag tailored for festive and bridal styling.',
    description: 'Accessories archive slot awaiting verified fabric, embroidery, and handle measurements.',
    components: ['Potli Bag'],
    image: PLACEHOLDER_ACCESSORIES,
  }),
  makeAccessoryItem({
    id: 'acc-03',
    slug: 'scalloped-ivory-dupatta-preview',
    name: 'Scalloped Ivory Embroidered Dupatta',
    referenceCode: 'RB-AC-03',
    subcategory: 'dupattas',
    occasions: ['festive', 'wedding-guest', 'everyday'],
    priceTier: 'elevated',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Warm ivory and muted champagne border',
    shortNote: 'Delicate tonal scalloped border drape styled to elevate plain suits.',
    description: 'Editorial preview showcasing fine cuff and border detailing intended for standalone dupattas.',
    components: ['Embroidered Dupatta'],
    image: DETAIL_CUFF_IMAGE,
  }),
  makeAccessoryItem({
    id: 'acc-04',
    slug: 'occasion-styling-accents-slot',
    name: 'Occasion Finishing Accents',
    referenceCode: 'RB-AC-04',
    subcategory: 'occasion-accessories',
    occasions: ['wedding-guest', 'bridal', 'festive'],
    priceTier: 'accessible',
    colorSummary: 'Neutral ivory & champagne palette (to be confirmed)',
    shortNote: 'Coordinated occasion finishing accents awaiting final photography.',
    description: 'Reserved slot for upcoming women’s occasion accessories matching our core colour palette.',
    components: ['Accessory Set'],
    image: SOCIAL_FLATLAY_IMAGE,
  }),

  // Dedicated Category Preview Entries (Premium & Regular — zero invented pricing/claims)
  makeClothingItem({
    id: 'premium-anarkali-01',
    slug: 'champagne-gold-embroidered-anarkali-preview',
    name: 'Champagne Gold Embroidered Anarkali',
    referenceCode: 'RB-PA-01',
    division: 'signature',
    collection: 'suits',
    subcategory: 'premium-anarkali',
    occasions: ['festive', 'reception', 'sangeet', 'wedding-guest'],
    priceTier: 'statement',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Champagne ivory with antique gold needlework direction',
    shortNote: 'Floor-length flared Anarkali silhouette with intricate yoke and hem detail.',
    description: 'Preview study representing our exclusive Premium Anarkali direction for milestone celebrations and evening occasions.',
    craftsmanshipNote: 'Design direction highlighting heirloom-inspired embroidery; exact fabric and handwork confirmed on enquiry.',
    images: [
      { src: '/images/cat-premium-anarkali.jpg', alt: 'Indian woman in a champagne ivory and antique gold embroidered floor-length Anarkali gown', caption: 'Editorial preview — Premium Anarkali direction' },
    ],
  }),
  makeClothingItem({
    id: 'designer-dupatta-01',
    slug: 'scalloped-champagne-designer-dupatta-preview',
    name: 'Ivory Scalloped Designer Dupatta',
    referenceCode: 'RB-DD-01',
    division: 'signature',
    collection: 'suits',
    subcategory: 'designer-dupattas',
    occasions: ['festive', 'wedding-guest', 'reception'],
    priceTier: 'elevated',
    featured: true,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Sheer warm ivory with muted champagne floral border',
    shortNote: 'Delicate sheer occasion dupatta framed by scalloped floral needlework.',
    description: 'Editorial preview representing standalone designer dupattas crafted to elevate festive suits and occasion wardrobes.',
    craftsmanshipNote: 'Final border embroidery method, dimensions, and base fabric confirmed upon enquiry.',
    images: [
      { src: '/images/cat-designer-dupattas.jpg', alt: 'Close-up editorial portrait draping a sheer ivory and muted gold scalloped floral dupatta', caption: 'Editorial preview — Designer Dupatta direction' },
    ],
  }),
  makeClothingItem({
    id: 'festive-occasion-01',
    slug: 'burgundy-antique-gold-festive-ensemble-preview',
    name: 'Burgundy Antique-Border Festive Set',
    referenceCode: 'RB-FO-01',
    division: 'signature',
    collection: 'suits',
    subcategory: 'festive-occasion-wear',
    occasions: ['festive', 'sangeet', 'wedding-guest', 'special-celebrations'],
    priceTier: 'elevated',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Muted burgundy wine with antique champagne gold border',
    shortNote: 'Regal festive occasion silhouette balanced with restrained border detailing.',
    description: 'Editorial preview representing our exclusive Festive & Occasion Wear edit for celebrations and family gatherings.',
    craftsmanshipNote: 'Exact textile weave, border work, and availability confirmed on enquiry.',
    images: [
      { src: '/images/cat-festive-occasion.jpg', alt: 'Indian woman wearing a muted burgundy wine festive silk ensemble with antique gold embroidery', caption: 'Editorial preview — Festive & Occasion Wear direction' },
    ],
  }),
  makeClothingItem({
    id: 'regular-anarkali-01',
    slug: 'ivory-everyday-cotton-anarkali-preview',
    name: 'Soft Beige Everyday Anarkali Kurta',
    referenceCode: 'RB-RA-01',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'anarkali',
    occasions: ['everyday', 'office-casual', 'festive'],
    priceTier: 'accessible',
    featured: true,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Warm beige-ivory with tonal subtle trim',
    shortNote: 'Lightweight flared everyday Anarkali shaped for breathable daily grace.',
    description: 'Editorial preview representing our wearable Regular Anarkali category for comfortable daytime and festive dressing.',
    craftsmanshipNote: 'Fabric composition, sizing measurements, and availability confirmed on enquiry.',
    images: [
      { src: '/images/cat-regular-anarkali.jpg', alt: 'Indian woman wearing a lightweight warm beige-ivory cotton Anarkali kurta', caption: 'Editorial preview — Everyday Anarkali direction' },
    ],
  }),
  makeClothingItem({
    id: 'regular-dupatta-01',
    slug: 'taupe-bordered-everyday-dupatta-preview',
    name: 'Taupe-Bordered Lightweight Dupatta',
    referenceCode: 'RB-RD-01',
    division: 'everyday',
    collection: 'suits',
    subcategory: 'dupattas',
    occasions: ['everyday', 'office-casual', 'festive'],
    priceTier: 'accessible',
    featured: true,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft cream with muted taupe and champagne borders',
    shortNote: 'Airy everyday bordered dupatta designed for versatile daily styling.',
    description: 'Editorial preview representing our Regular Dupattas category for effortless pairing with kurta sets and everyday suits.',
    craftsmanshipNote: 'Exact length, width, and material confirmed upon enquiry.',
    images: [
      { src: '/images/cat-regular-dupattas.jpg', alt: 'Editorial portrait wearing a lightweight bordered dupatta over a cream kurta', caption: 'Editorial preview — Regular Dupatta direction' },
    ],
  }),
  // 80 Distinct Sample Demo Dress Records (40 Regular Printed + 40 Premium Designer)
  ...DRESS_DEMO_ITEMS,
  // 160 Distinct Sample Demo Jewellery Records (80 Premium + 80 Regular)
  ...JEWELLERY_DEMO_ITEMS,
];
