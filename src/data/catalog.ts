export type CollectionSlug = 'suits' | 'lehengas' | 'sarees';
export type GarmentSize = 'Small' | 'Medium' | 'Large';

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

export interface CreationItem {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  collection: CollectionSlug;
  featured: boolean;
  newEdition: boolean;
  colorSummary: string;
  shortNote: string;
  description: string;
  craftsmanshipNote: string;
  fabricStatus: string;
  embroideryStatus: string;
  availabilityStatus: string;
  priceStatus: string;
  badgeLabel: string;
  sizes: GarmentSize[];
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
  tagline: 'Handcrafted Indian Occasion Wear',
  announcement: 'Enquiries open for seasonal previews — Personal consultations available internationally',
  regions: [
    'United Kingdom',
    'United States',
    'Canada',
    'Australia',
    'India',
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

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: 'suits',
    title: 'Suits',
    eyebrow: 'Collection I',
    shortDescription:
      'Tailored silhouettes paired with delicately bordered sheer drapes and refined tonal needlework.',
    fullDescription:
      'Ten placeholder suit entries illustrating balanced proportions, warm neutral colour palettes, and quiet surface detail conceived for intimate celebrations, formal gatherings, and festive occasions.',
    heroImage: '/images/collection-suits.jpg',
    imageAlt:
      'Editorial preview portrait showing a warm ivory and champagne-gold embroidered Indian suit beside a cream plaster wall',
    imageLabel: 'Preview Study — Placeholder Imagery',
  },
  {
    slug: 'lehengas',
    title: 'Lehengas',
    eyebrow: 'Collection II',
    shortDescription:
      'Structured skirt ensembles conceived for weddings, ceremonial evenings, and heirloom dressing.',
    fullDescription:
      'Ten placeholder lehenga entries spanning deep wine bridal studies, sunlit champagne pleats, and palatial ivory couture inspiration suited to wedding occasion wardrobes.',
    heroImage: '/images/ref-lehenga-ivory-couture.jpg',
    imageAlt:
      'Style reference portrait showing an ivory floral couture lehenga inside an ornate gilded mirror interior',
    imageLabel: 'Style Reference — Replace Before Launch',
  },
  {
    slug: 'sarees',
    title: 'Sarees',
    eyebrow: 'Collection III',
    shortDescription:
      'Fluid draped silhouettes framed by botanical needlework borders and restrained metallic highlights.',
    fullDescription:
      'Ten placeholder saree entries exploring architectural ivory drapes, airy translucent borders, and timeless occasion styling. Exact weaves and finishing details are confirmed upon enquiry.',
    heroImage: '/images/ref-saree-arch.jpg',
    imageAlt:
      'Style reference portrait showing an ivory embroidered silk saree framed inside a cusped sandstone architectural arch',
    imageLabel: 'Style Reference — Replace Before Launch',
  },
];

export const SIZE_GUIDE_ROWS = [
  {
    size: 'Small' as GarmentSize,
    note: 'UK 6–8 / US 2–4',
    detail:
      'Exact garment measurements and tailoring ease are confirmed during your personal enquiry before any order proceeds.',
  },
  {
    size: 'Medium' as GarmentSize,
    note: 'UK 10–12 / US 6–8',
    detail:
      'Balanced standard silhouette. Individual length, neckline, and sleeve preferences may be discussed during consultation.',
  },
  {
    size: 'Large' as GarmentSize,
    note: 'UK 14–16 / US 10–12',
    detail:
      'Generous occasion-wear ease. Please include preferred measurements in your enquiry note for accurate guidance.',
  },
];

export const JOURNAL_THEMES = [
  {
    id: 'wedding-dressing',
    category: 'Occasion Dressing',
    title: 'Notes on Indian Wedding Wardrobes',
    description:
      'Upcoming editorial reflections on selecting silhouettes, calm colour palettes, and layered drapes for multi-day celebrations internationally and in India.',
    status: 'Upcoming Editorial',
  },
  {
    id: 'hand-embroidery',
    category: 'Craftsmanship Studies',
    title: 'Closer Look at Hand Embroidery',
    description:
      'A planned photographic essay exploring frame tension, stitch rhythm, raised metallic threadwork, and needlework traditions associated with Lucknow and Chandigarh.',
    status: 'Awaiting Photography',
  },
  {
    id: 'family-revival',
    category: 'Heritage & Revival',
    title: 'Reviving a Twenty-Five-Year Family Craft After Ten Years',
    description:
      'Personal notes on reopening a generational clothing story and introducing traditional knowledge to modern international wardrobes.',
    status: 'In Preparation',
  },
  {
    id: 'styling-guides',
    category: 'Styling Guides',
    title: 'Draping, Proportion and Quiet Accessories',
    description:
      'Practical styling guidance on pairing handcrafted suits, lehengas, and sarees with understated jewellery, footwear, and seasonal layers.',
    status: 'Upcoming Editorial',
  },
];

const DEFAULT_SIZES: GarmentSize[] = ['Small', 'Medium', 'Large'];

function makePreviewItem(
  config: Omit<CreationItem, 'sizes' | 'isPlaceholderPreview' | 'priceStatus' | 'fabricStatus' | 'embroideryStatus' | 'availabilityStatus'> & {
    fabricStatus?: string;
    embroideryStatus?: string;
    availabilityStatus?: string;
  },
): CreationItem {
  return {
    ...config,
    sizes: DEFAULT_SIZES,
    isPlaceholderPreview: true,
    priceStatus: 'Shared personally upon enquiry',
    fabricStatus:
      config.fabricStatus ||
      'To be confirmed upon enquiry (placeholder preview imagery is not a verified fabric specification).',
    embroideryStatus:
      config.embroideryStatus ||
      'Individual handwork details and technique are confirmed before any order proceeds.',
    availabilityStatus:
      config.availabilityStatus ||
      'Placeholder preview slot — Replace with authenticated inventory photography prior to live launch.',
  };
}

export const CREATIONS: CreationItem[] = [
  // =========================================================
  // SUITS (10 Entries: RB-ST-01 to RB-ST-10)
  // =========================================================
  makePreviewItem({
    id: 'suit-study-01',
    slug: 'ivory-sand-embroidered-suit-study',
    name: 'Ivory & Sand Embroidered Suit Study',
    referenceCode: 'RB-ST-01',
    collection: 'suits',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Warm ivory and sand with tonal border detail (preview palette)',
    shortNote:
      'Editorial placeholder illustrating a tailored ivory suit paired with a scalloped bordered drape.',
    description:
      'This visual study represents the understated tonal suit aesthetic guiding RUHA BOUTIQUE. Clean tailoring leaves breathing room for delicate floral needlework along the neckline, cuffs, and sheer drape edge.',
    craftsmanshipNote:
      'Visual reference inspired by fine floral hand embroidery traditions connected with Lucknow and Chandigarh. Exact stitch density and handwork composition for each finished garment are confirmed upon enquiry.',
    images: [
      {
        src: '/images/product-suit-01.jpg',
        alt: 'Preview editorial look showing a warm ivory and sand floral embroidered Indian suit with scalloped sheer drape',
        caption: 'Editorial preview — Front silhouette study',
      },
      {
        src: '/images/product-suit-01-detail.jpg',
        alt: 'Close-up detail preview of delicate tonal ivory and champagne floral embroidery on a sleeve cuff and scalloped border',
        caption: 'Macro detail preview — Cuff and scalloped border study',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-02',
    slug: 'espresso-chocolate-suit-study',
    name: 'Espresso Chocolate Suit Study',
    referenceCode: 'RB-ST-02',
    collection: 'suits',
    featured: true,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Deep espresso chocolate with muted antique gold accents (preview palette)',
    shortNote:
      'Editorial placeholder illustrating a deep chocolate suit balanced with quiet metallic neckline detailing.',
    description:
      'Designed as an evening-ready study within our core palette, this look contrasts deep espresso warmth against finely drawn antique gold borders along the yoke, sleeves, and translucent drape.',
    craftsmanshipNote:
      'Illustrates our emphasis on measured border placement rather than heavy embellishment. Final garment construction and lining specifications are confirmed directly through enquiry.',
    images: [
      {
        src: '/images/product-suit-02.jpg',
        alt: 'Preview editorial look showing a deep espresso chocolate brown embroidered Indian suit with antique gold neckline border',
        caption: 'Editorial preview — Deep chocolate study',
      },
      {
        src: '/images/craft-embroidery-macro.jpg',
        alt: 'Close-up craftsmanship reference showing an artisan hand stitching fine floral threadwork on a wooden frame',
        caption: 'Craftsmanship reference — Hand embroidery frame study',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-03',
    slug: 'warm-ivory-plaster-suit-study',
    name: 'Warm Ivory Scalloped Drape Suit',
    referenceCode: 'RB-ST-03',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft cream ivory with subtle champagne needlework (preview palette)',
    shortNote:
      'Preview silhouette highlighting a soft cream embroidered tunic with matching airy scalloped drape.',
    description:
      'An airy daytime occasion study pairing warm ivory textures with restrained border detailing suited to family gatherings, luncheons, and festive celebrations.',
    craftsmanshipNote:
      'Represents a delicate tonal border layout. Exact embroidery method, thread tone, and drape dimensions are confirmed on enquiry.',
    images: [
      {
        src: '/images/collection-suits.jpg',
        alt: 'Preview portrait showing a warm ivory and champagne embroidered Indian suit beside a cream limewash wall',
        caption: 'Editorial preview — Daylight studio portrait',
      },
      {
        src: '/images/product-suit-01-detail.jpg',
        alt: 'Macro detail of tonal ivory scalloped border embroidery',
        caption: 'Detail reference — Scalloped cuff study',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-04',
    slug: 'sandstone-courtyard-occasion-suit',
    name: 'Sandstone Courtyard Occasion Suit',
    referenceCode: 'RB-ST-04',
    collection: 'suits',
    featured: false,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Warm parchment ivory with champagne floral neckline work',
    shortNote:
      'Campaign preview showing a classic straight-cut embroidered suit framed against heritage arches.',
    description:
      'Photographed in soft courtyard light, this suit direction balances structured neckline work with a lightly bordered translucent drape for effortless celebration dressing.',
    craftsmanshipNote:
      'Highlights fine floral placements inspired by traditional hand embroidery motifs. Final finished details are verified individually upon enquiry.',
    images: [
      {
        src: '/images/hero-campaign.jpg',
        alt: 'Campaign preview of a warm ivory and champagne embroidered Indian suit inside a sunlit sandstone courtyard',
        caption: 'Editorial preview — Courtyard campaign study',
      },
      {
        src: '/images/social-detail-01.jpg',
        alt: 'Flat-lay study of ivory embroidered fabric borders and silk threads',
        caption: 'Palette reference — Ivory border flat-lay',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-05',
    slug: 'tonal-ivory-cuff-detail-suit',
    name: 'Tonal Ivory Botanical Suit Slot',
    referenceCode: 'RB-ST-05',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'To be confirmed with final photography',
    shortNote:
      'Catalogue placeholder reserved for an upcoming tonal ivory embroidered suit release.',
    description:
      'This slot is prepared for an authenticated RUHA BOUTIQUE ivory suit with fine cuff and neckline needlework. Replace imagery and specifications prior to live retail launch.',
    craftsmanshipNote:
      'Representative sleeve cuff and scalloped edge reference. Exact stitch density and fabric composition confirmed upon enquiry.',
    images: [
      {
        src: '/images/product-suit-01-detail.jpg',
        alt: 'Macro study of tonal ivory and champagne embroidery on a sleeve cuff and scalloped edge',
        caption: 'Slot placeholder — Replace with full suit shoot',
        isDetail: true,
      },
      {
        src: '/images/product-suit-01.jpg',
        alt: 'Reference silhouette of an ivory embroidered suit',
        caption: 'Silhouette reference',
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-06',
    slug: 'espresso-gold-neckline-suit-slot',
    name: 'Deep Espresso Festive Suit Slot',
    referenceCode: 'RB-ST-06',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Deep chocolate brown direction (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for an evening espresso-toned embroidered suit design.',
    description:
      'Structured placeholder prepared for a future deep espresso brown suit featuring understated metallic border trim and matching trousers. Replace photo and final details before launch.',
    craftsmanshipNote:
      'Inspired by calm border framing across neckline and hem. Final handwork details shared personally on enquiry.',
    images: [
      {
        src: '/images/product-suit-02.jpg',
        alt: 'Placeholder image of a deep espresso embroidered Indian suit with antique gold borders',
        caption: 'Slot placeholder — Replace with unique SKU photo',
      },
      {
        src: '/images/heritage-story.jpg',
        alt: 'Editorial still life of folded neutral and burgundy fabrics on walnut table',
        caption: 'Colour palette reference',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-07',
    slug: 'antique-champagne-straight-suit-slot',
    name: 'Antique Champagne Straight Suit Slot',
    referenceCode: 'RB-ST-07',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Champagne cream direction (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a straight-cut champagne occasion suit ensemble.',
    description:
      'Reserved inventory slot for a future champagne-toned suit set suited to intimate wedding ceremonies and festive receptions. Replace imagery before public launch.',
    craftsmanshipNote:
      'Frame embroidery reference used while final photography is pending. Exact specifications confirmed via enquiry.',
    images: [
      {
        src: '/images/craft-embroidery-macro.jpg',
        alt: 'Close-up of fine champagne and ivory floral hand embroidery on a wooden frame',
        caption: 'Slot placeholder — Craft reference',
        isDetail: true,
      },
      {
        src: '/images/collection-suits.jpg',
        alt: 'Ivory suit silhouette reference',
        caption: 'Silhouette reference',
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-08',
    slug: 'parchment-heirloom-suit-slot',
    name: 'Parchment Heirloom Suit Slot',
    referenceCode: 'RB-ST-08',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm parchment and neutral sand (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a serene parchment-toned three-piece occasion suit.',
    description:
      'Prepared product slot for a classic neutral occasion suit with scalloped border accents. Final photography, fabric composition, and sizing notes will replace this placeholder prior to launch.',
    craftsmanshipNote:
      'Flat-lay textile reference showing intended tonal harmony. Confirm final details via enquiry.',
    images: [
      {
        src: '/images/social-detail-01.jpg',
        alt: 'Overhead flat-lay of folded cream embroidered fabric borders and champagne thread spools',
        caption: 'Slot placeholder — Textile palette study',
        isDetail: true,
      },
      {
        src: '/images/product-suit-01.jpg',
        alt: 'Ivory suit portrait reference',
        caption: 'Silhouette reference',
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-09',
    slug: 'walnut-archive-festive-suit-slot',
    name: 'Heritage Archive Suit Slot',
    referenceCode: 'RB-ST-09',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm neutral and wine accents (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a seasonal heritage suit pairing neutral cloth with subtle accents.',
    description:
      'Dedicated slot awaiting final boutique photography for a seasonal heritage suit release. All fabric, border, and tailoring specifications are confirmed personally on enquiry.',
    craftsmanshipNote:
      'Atelier palette reference displayed until authentic garment imagery is uploaded.',
    images: [
      {
        src: '/images/heritage-story.jpg',
        alt: 'Folded warm ivory, taupe, and wine embroidered fabrics beside brass scissors on a dark wood table',
        caption: 'Slot placeholder — Heritage textile study',
        isDetail: true,
      },
      {
        src: '/images/product-suit-02.jpg',
        alt: 'Espresso suit silhouette reference',
        caption: 'Silhouette reference',
      },
    ],
  }),
  makePreviewItem({
    id: 'suit-study-10',
    slug: 'atelier-seasonal-suit-slot',
    name: 'Atelier Seasonal Suit Slot',
    referenceCode: 'RB-ST-10',
    collection: 'suits',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'To be confirmed upon release',
    shortNote:
      'Catalogue placeholder reserved for an upcoming handcrafted seasonal suit edition.',
    description:
      'Tenth suit catalogue slot prepared for upcoming seasonal drops. Replace with authentic product photography and confirmed garment data before publishing live inventory.',
    craftsmanshipNote:
      'Workshop atmosphere reference shown as placeholder. Exact garment details confirmed through enquiry.',
    images: [
      {
        src: '/images/craft-atelier-table.jpg',
        alt: 'Serene embroidery frame with stretched ivory fabric and natural silk threads beside wooden shutters',
        caption: 'Slot placeholder — Atelier workshop reference',
        isDetail: true,
      },
      {
        src: '/images/hero-campaign.jpg',
        alt: 'Courtyard ivory suit reference',
        caption: 'Silhouette reference',
      },
    ],
  }),

  // =========================================================
  // LEHENGAS (10 Entries: RB-LH-01 to RB-LH-10)
  // =========================================================
  makePreviewItem({
    id: 'lehenga-study-01',
    slug: 'ivory-floral-couture-lehenga-reference',
    name: 'Ivory Floral Couture Lehenga Reference',
    referenceCode: 'RB-LH-01',
    collection: 'lehengas',
    featured: true,
    newEdition: true,
    badgeLabel: 'Style Reference · Replace',
    colorSummary: 'Warm ivory, champagne-cream, and pale pearl tones (reference look)',
    shortNote:
      'User-supplied style reference showcasing an opulent full-flared ivory floral couture lehenga.',
    description:
      'Added as a local visual style reference illustrating dramatic full-skirt volume, long-sleeved cropped bodice framing, pearl-trimmed edges, and luminous tonal ivory embellishment inside a gilded interior.',
    craftsmanshipNote:
      'Reference inspiration only — not live RUHA BOUTIQUE inventory. Replace with authenticated photography and confirmed handwork details prior to public launch.',
    availabilityStatus:
      'Local style reference supplied for pre-launch direction — Must be replaced with original RUHA BOUTIQUE photography before launch.',
    images: [
      {
        src: '/images/ref-lehenga-ivory-couture.jpg',
        alt: 'Style reference photograph of a voluminous warm ivory floral embellished couture lehenga set beside an ornate gilded mirror',
        caption: 'Style reference — Replace before public launch',
      },
      {
        src: '/images/product-lehenga-02.jpg',
        alt: 'Alternative champagne ivory pleated lehenga editorial study',
        caption: 'Complementary ivory lehenga study',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-02',
    slug: 'wine-burgundy-lehenga-study',
    name: 'Deep Wine Bridal-Inspired Lehenga Study',
    referenceCode: 'RB-LH-02',
    collection: 'lehengas',
    featured: false,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Deep wine burgundy with antique champagne accents (preview palette)',
    shortNote:
      'Editorial placeholder illustrating a regal wine-toned lehenga ensemble with bordered veil.',
    description:
      'Conceived as a timeless wedding and ceremonial direction, this preview pairs a deep wine ground with understated antique gold detailing for refined presence across evening celebrations.',
    craftsmanshipNote:
      'Represents our design direction for ceremonial skirts and fitted bodices developed alongside skilled artisans. Final motif scale and handwork method are confirmed before any order proceeds.',
    images: [
      {
        src: '/images/product-lehenga-01.jpg',
        alt: 'Preview look showing a deep wine-burgundy embroidered lehenga ensemble against travertine stone',
        caption: 'Editorial preview — Travertine lookbook study',
      },
      {
        src: '/images/collection-lehengas.jpg',
        alt: 'Alternate preview portrait of a wine-burgundy and antique champagne lehenga silhouette against dark stone',
        caption: 'Editorial preview — Gallery lighting study',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-03',
    slug: 'crimson-relief-bridal-lehenga-reference',
    name: 'Crimson Bridal Relief Embroidery Reference',
    referenceCode: 'RB-LH-03',
    collection: 'lehengas',
    featured: false,
    newEdition: true,
    badgeLabel: 'Style Reference · Replace',
    colorSummary: 'Bridal crimson red with antique gold and silver metallic relief (reference look)',
    shortNote:
      'User-supplied macro style reference capturing raised metallic bridal border and lattice bodice work.',
    description:
      'Added as a local visual craftsmanship reference highlighting scalloped silk border work, dense floral metallic relief, subtle sequin shimmer, and patterned lattice bodice embroidery in classic bridal crimson.',
    craftsmanshipNote:
      'Reference inspiration only — not live RUHA BOUTIQUE inventory. Replace with original atelier close-up photography before launching publicly.',
    availabilityStatus:
      'Local style reference supplied for pre-launch direction — Replace prior to public launch.',
    images: [
      {
        src: '/images/ref-bridal-red-macro.jpg',
        alt: 'Macro style reference close-up showing bridal crimson scalloped border with raised gold metallic floral embroidery and lattice bodice',
        caption: 'Style reference macro — Replace before public launch',
        isDetail: true,
      },
      {
        src: '/images/collection-lehengas.jpg',
        alt: 'Dark stone editorial lehenga silhouette reference',
        caption: 'Complementary bridal lehenga silhouette',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-04',
    slug: 'champagne-ivory-lehenga-study',
    name: 'Champagne Ivory Pleated Lehenga Study',
    referenceCode: 'RB-LH-04',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft champagne ivory and pale antique gold (preview palette)',
    shortNote:
      'Editorial placeholder illustrating a sunlit ivory pleated lehenga suited to daytime celebrations.',
    description:
      'A serene counterpart to our deep burgundy studies, this preview highlights vertical pleating, delicate scalloped edging, and soft champagne highlights suited to daytime weddings and reception settings.',
    craftsmanshipNote:
      'Intended to show balanced border density and effortless drape movement. Final threadwork, lining finish, and garment weight are verified individually upon enquiry.',
    images: [
      {
        src: '/images/product-lehenga-02.jpg',
        alt: 'Preview look showing a champagne-ivory pleated lehenga ensemble inside a sunlit sandstone archway',
        caption: 'Editorial preview — Daylight ceremony direction',
      },
      {
        src: '/images/ref-lehenga-ivory-couture.jpg',
        alt: 'Ivory couture lehenga reference in gilded room',
        caption: 'Reference — Couture volume direction',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-05',
    slug: 'burgundy-gallery-lehenga-study',
    name: 'Burgundy Gallery Bridal Lehenga',
    referenceCode: 'RB-LH-05',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Preview Study',
    colorSummary: 'Deep muted wine and antique champagne gold',
    shortNote:
      'Sculptural evening lehenga preview pairing botanical vertical skirt panels with a sheer bordered veil.',
    description:
      'Framed against warm dark stone, this preview captures the understated evening grandeur suited to winter weddings, receptions, and formal family celebrations.',
    craftsmanshipNote:
      'Final bodice construction, skirt panel count, and veil edging are confirmed personally on enquiry.',
    images: [
      {
        src: '/images/collection-lehengas.jpg',
        alt: 'Editorial portrait of a deep wine-burgundy embroidered lehenga ensemble against dark stone wall',
        caption: 'Editorial preview — Gallery study',
      },
      {
        src: '/images/ref-bridal-red-macro.jpg',
        alt: 'Macro reference of raised bridal metallic border work',
        caption: 'Border detail reference',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-06',
    slug: 'gilded-reception-lehenga-slot',
    name: 'Gilded Reception Lehenga Slot',
    referenceCode: 'RB-LH-06',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Ivory and pale gold direction (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a reception-ready ivory and champagne couture lehenga.',
    description:
      'Dedicated product slot for a luminous evening lehenga ensemble. Replace imagery and specifications with authenticated RUHA BOUTIQUE assets prior to live launch.',
    craftsmanshipNote:
      'Reference imagery indicates full-skirt silhouette and embellished border direction. Confirm final specs on enquiry.',
    images: [
      {
        src: '/images/ref-lehenga-ivory-couture.jpg',
        alt: 'Placeholder style reference of an ivory couture floral lehenga',
        caption: 'Slot placeholder — Replace before launch',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-07',
    slug: 'crimson-ceremony-lehenga-slot',
    name: 'Crimson Ceremony Lehenga Slot',
    referenceCode: 'RB-LH-07',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Bridal crimson direction (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a traditional crimson bridal lehenga featuring raised border work.',
    description:
      'Reserved bridal slot showcasing dense metallic embroidery inspiration. Replace with original photoshoot images and confirmed bridal tailoring details before launch.',
    craftsmanshipNote:
      'Macro metallic reference displayed until original bridal lehenga photography is supplied.',
    images: [
      {
        src: '/images/ref-bridal-red-macro.jpg',
        alt: 'Placeholder macro reference of raised crimson metallic embroidery',
        caption: 'Slot placeholder — Replace before launch',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-08',
    slug: 'sandstone-arch-lehenga-slot',
    name: 'Sandstone Arch Day Lehenga Slot',
    referenceCode: 'RB-LH-08',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm champagne cream (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a daytime destination-wedding pleated lehenga.',
    description:
      'Structured slot awaiting final photography for a lightweight daytime lehenga designed for warm-weather ceremonies and garden receptions.',
    craftsmanshipNote:
      'Final pleating, veil finish, and inner lining specifications confirmed via enquiry.',
    images: [
      {
        src: '/images/product-lehenga-02.jpg',
        alt: 'Placeholder image of a champagne ivory pleated lehenga inside a sandstone archway',
        caption: 'Slot placeholder — Replace with unique SKU photo',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-09',
    slug: 'travertine-wine-lehenga-slot',
    name: 'Travertine Wine Evening Lehenga Slot',
    referenceCode: 'RB-LH-09',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Deep wine burgundy (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for an evening wine-toned embroidered lehenga set.',
    description:
      'Catalogue placeholder for a deep wine reception lehenga pairing structured tailoring with measured antique metallic detailing.',
    craftsmanshipNote:
      'Final embroidery placement and material composition confirmed directly through enquiry.',
    images: [
      {
        src: '/images/product-lehenga-01.jpg',
        alt: 'Placeholder image of a deep wine lehenga ensemble against travertine stone',
        caption: 'Slot placeholder — Replace with unique SKU photo',
      },
    ],
  }),
  makePreviewItem({
    id: 'lehenga-study-10',
    slug: 'atelier-bridal-lehenga-slot',
    name: 'Atelier Bridal Commission Lehenga Slot',
    referenceCode: 'RB-LH-10',
    collection: 'lehengas',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Bespoke palette confirmed on enquiry',
    shortNote:
      'Catalogue placeholder reserved for made-to-order bridal lehenga consultations.',
    description:
      'Final lehenga slot reserved for custom bridal enquiry pieces developed in conversation with skilled artisans. Replace with authenticated imagery before live retail launch.',
    craftsmanshipNote:
      'Workshop embroidery frame displayed as reference while final commission samples are photographed.',
    images: [
      {
        src: '/images/craft-embroidery-macro.jpg',
        alt: 'Artisan hand embroidery frame reference',
        caption: 'Slot placeholder — Commission reference',
        isDetail: true,
      },
    ],
  }),

  // =========================================================
  // SAREES (10 Entries: RB-SR-01 to RB-SR-10)
  // =========================================================
  makePreviewItem({
    id: 'saree-study-01',
    slug: 'ivory-arch-silk-saree-reference',
    name: 'Ivory Architectural Arch Saree Reference',
    referenceCode: 'RB-SR-01',
    collection: 'sarees',
    featured: true,
    newEdition: true,
    badgeLabel: 'Style Reference · Replace',
    colorSummary: 'Warm ivory and antique champagne-gold border (reference look)',
    shortNote:
      'User-supplied style reference featuring an ivory silk saree with delicate floral borders inside a cusped arch.',
    description:
      'Added as a local visual style reference illustrating serene architectural saree styling: crisp center pleats, sleeveless tailored blouse framing, scattered botanical motifs, and antique champagne border finishing.',
    craftsmanshipNote:
      'Reference inspiration only — not live RUHA BOUTIQUE inventory. Replace with authenticated photography and confirmed fabric details prior to public launch.',
    availabilityStatus:
      'Local style reference supplied for pre-launch direction — Replace prior to public launch.',
    images: [
      {
        src: '/images/ref-saree-arch.jpg',
        alt: 'Style reference portrait of a classic warm ivory embroidered silk saree framed inside a cusped sandstone architectural arch',
        caption: 'Style reference — Replace before public launch',
      },
      {
        src: '/images/collection-sarees.jpg',
        alt: 'Alternative sunlit cream sheer embroidered saree editorial study',
        caption: 'Complementary saree drape study',
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-02',
    slug: 'cream-botanical-saree-study',
    name: 'Soft Cream Bordered Saree Study',
    referenceCode: 'RB-SR-02',
    collection: 'sarees',
    featured: false,
    newEdition: true,
    badgeLabel: 'Preview Study',
    colorSummary: 'Soft cream and muted champagne border (preview palette)',
    shortNote:
      'Editorial placeholder illustrating a sheer botanical-bordered saree draped for modern occasions.',
    description:
      'Fluid movement and quiet delicacy define this saree preview. Subtle botanical motifs trace the border so the drape remains timeless across intimate dinners, festive evenings, and destination gatherings.',
    craftsmanshipNote:
      'Reflects our focus on measured floral drafting and balanced finishing. Exact drape length, blouse piece details, and embroidery composition are confirmed directly through enquiry.',
    images: [
      {
        src: '/images/collection-sarees.jpg',
        alt: 'Preview look showing a soft cream translucent embroidered saree in a serene sunlit interior',
        caption: 'Editorial preview — Saree drape study',
      },
      {
        src: '/images/heritage-story.jpg',
        alt: 'Editorial still life of folded neutral and burgundy embroidered textiles with brass scissors',
        caption: 'Archive direction — Neutral textile studies',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-03',
    slug: 'pearl-ivory-festive-saree-slot',
    name: 'Pearl Ivory Festive Saree Slot',
    referenceCode: 'RB-SR-03',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Pearl ivory and pale champagne (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for an understated ivory festive saree with scattered floral motifs.',
    description:
      'Prepared saree slot awaiting original photography. Exact weave, border embroidery, and blouse styling options are verified directly during enquiry.',
    craftsmanshipNote:
      'Reference silhouette only — replace with authenticated RUHA BOUTIQUE inventory image before launch.',
    images: [
      {
        src: '/images/ref-saree-arch.jpg',
        alt: 'Placeholder style reference of an ivory embroidered saree inside a sandstone arch',
        caption: 'Slot placeholder — Replace before launch',
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-04',
    slug: 'sunlit-cream-organza-saree-slot',
    name: 'Sunlit Cream Sheer Saree Slot',
    referenceCode: 'RB-SR-04',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Soft cream and sand (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for an airy translucent saree with scalloped floral border trim.',
    description:
      'Reserved inventory slot for a future lightweight cream occasion saree suitable for daytime celebrations. Replace imagery and specifications before retail launch.',
    craftsmanshipNote:
      'Exact fabric composition and border handwork confirmed on enquiry.',
    images: [
      {
        src: '/images/collection-sarees.jpg',
        alt: 'Placeholder image of a soft cream translucent embroidered saree',
        caption: 'Slot placeholder — Replace with unique SKU photo',
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-05',
    slug: 'scalloped-border-saree-slot',
    name: 'Scalloped Border Saree Slot',
    referenceCode: 'RB-SR-05',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Warm alabaster ivory (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a saree centred around fine scalloped border needlework.',
    description:
      'Dedicated product slot for a border-focused occasion saree. Macro border study displayed while authentic full-drape photography is pending.',
    craftsmanshipNote:
      'Macro needlework reference only. Confirm exact weave and border width via enquiry.',
    images: [
      {
        src: '/images/product-suit-01-detail.jpg',
        alt: 'Close-up reference of delicate tonal scalloped border needlework',
        caption: 'Slot placeholder — Border detail reference',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-06',
    slug: 'champagne-flatlay-saree-slot',
    name: 'Champagne Botanical Saree Slot',
    referenceCode: 'RB-SR-06',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Cream and muted champagne (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a contemporary champagne-bordered saree study.',
    description:
      'Prepared slot for an upcoming botanical-bordered saree designed for effortless international occasion dressing. Replace with authenticated photography prior to launch.',
    craftsmanshipNote:
      'Flat-lay fabric and thread study used as temporary placeholder.',
    images: [
      {
        src: '/images/social-detail-01.jpg',
        alt: 'Flat-lay reference of folded ivory embroidered fabric trim and champagne spools',
        caption: 'Slot placeholder — Textile palette study',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-07',
    slug: 'heirloom-bordered-saree-slot',
    name: 'Heirloom Bordered Saree Slot',
    referenceCode: 'RB-SR-07',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Neutral ivory and muted wine direction (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a classic heirloom saree with measured metallic detailing.',
    description:
      'Catalogue slot reserved for a timeless family-occasion saree awaiting final boutique studio photography.',
    craftsmanshipNote:
      'Still-life textile reference shown as placeholder. Final specifications verified on enquiry.',
    images: [
      {
        src: '/images/heritage-story.jpg',
        alt: 'Still life reference of folded neutral and burgundy embroidered fabrics on aged wood',
        caption: 'Slot placeholder — Textile archive reference',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-08',
    slug: 'bridal-crimson-border-saree-slot',
    name: 'Crimson Metallic Border Saree Slot',
    referenceCode: 'RB-SR-08',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Crimson and antique gold direction (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a ceremonial crimson saree with raised metallic border work.',
    description:
      'Prepared product slot inspired by traditional bridal crimson borders with luminous antique gold accents. Replace with original RUHA BOUTIQUE photography before live launch.',
    craftsmanshipNote:
      'Macro crimson relief embroidery reference displayed until full saree photography is ready.',
    images: [
      {
        src: '/images/ref-bridal-red-macro.jpg',
        alt: 'Macro reference showing raised antique gold embroidery on crimson silk border',
        caption: 'Slot placeholder — Replace before launch',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-09',
    slug: 'atelier-threadwork-saree-slot',
    name: 'Atelier Threadwork Saree Slot',
    referenceCode: 'RB-SR-09',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'Ivory and antique sand (to be confirmed)',
    shortNote:
      'Catalogue placeholder reserved for a fine hand-embroidered occasion saree edition.',
    description:
      'Reserved inventory slot highlighting artisan frame embroidery inspiration. Replace with full drape photography and verified specifications prior to launch.',
    craftsmanshipNote:
      'Frame embroidery macro shown as placeholder. Final handwork details confirmed upon enquiry.',
    images: [
      {
        src: '/images/craft-embroidery-macro.jpg',
        alt: 'Close-up of fine floral embroidery stretched across a wooden frame',
        caption: 'Slot placeholder — Frame craft reference',
        isDetail: true,
      },
    ],
  }),
  makePreviewItem({
    id: 'saree-study-10',
    slug: 'signature-seasonal-saree-slot',
    name: 'Signature Seasonal Saree Slot',
    referenceCode: 'RB-SR-10',
    collection: 'sarees',
    featured: false,
    newEdition: false,
    badgeLabel: 'Slot Preview · Replace',
    colorSummary: 'To be confirmed upon release',
    shortNote:
      'Catalogue placeholder reserved for the tenth seasonal saree edition prior to authentic launch photography.',
    description:
      'Final saree slot prepared for upcoming seasonal releases. Replace with authenticated photography, confirmed fabric composition, and blouse piece details before going live.',
    craftsmanshipNote:
      'Atelier workshop scene used as placeholder while final samples are photographed.',
    images: [
      {
        src: '/images/craft-atelier-table.jpg',
        alt: 'Wide editorial atelier scene with wooden embroidery frame and natural silk skeins',
        caption: 'Slot placeholder — Atelier reference',
        isDetail: true,
      },
    ],
  }),
];

export const SHOWCASE_MOSAIC = [
  {
    src: '/images/ref-saree-arch.jpg',
    alt: 'Style reference portrait of an ivory embroidered saree inside a cusped sandstone arch',
    label: 'Arch Saree Reference',
  },
  {
    src: '/images/ref-bridal-red-macro.jpg',
    alt: 'Style reference macro showing raised gold metallic floral embroidery on crimson silk',
    label: 'Bridal Border Reference',
  },
  {
    src: '/images/ref-lehenga-ivory-couture.jpg',
    alt: 'Style reference portrait of an ivory couture floral lehenga beside an ornate gilded mirror',
    label: 'Couture Lehenga Reference',
  },
  {
    src: '/images/product-suit-01-detail.jpg',
    alt: 'Macro view of tonal ivory and champagne embroidery on a sleeve cuff and scalloped drape',
    label: 'Needlework Study',
  },
];
