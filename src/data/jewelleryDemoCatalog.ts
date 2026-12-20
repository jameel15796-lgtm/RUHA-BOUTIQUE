import type { CreationItem, OccasionSlug, PriceTier, SubcategoryMeta } from './catalog';

function pexelsUrl(id: string): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=720`;
}

interface DemoJewellerySpec {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  colorSummary: string;
  shortNote: string;
  src: string;
  alt: string;
  featured?: boolean;
  newEdition?: boolean;
}

function buildJewelleryDemoItem(
  spec: DemoJewellerySpec,
  meta: {
    division: 'signature' | 'everyday';
    subcategory: string;
    subcategoryLabel: string;
    priceTier: PriceTier;
    occasions: OccasionSlug[];
    components: string[];
  },
): CreationItem {
  const isPremium = meta.division === 'signature';
  return {
    id: spec.id,
    slug: spec.slug,
    name: spec.name,
    referenceCode: spec.referenceCode,
    department: 'jewellery',
    division: meta.division,
    collection: 'jewellery',
    subcategory: meta.subcategory,
    occasions: meta.occasions,
    priceTier: meta.priceTier,
    featured: Boolean(spec.featured),
    newEdition: Boolean(spec.newEdition),
    colorSummary: spec.colorSummary,
    shortNote: spec.shortNote,
    description: isPremium
      ? `Sample demo design for ${meta.subcategoryLabel} inside our exclusive Premium Jewellery department. Licensed reference photography (Pexels) — replace with authentic RUHA BOUTIQUE inventory and verified specifications through the Admin Panel before live selling.`
      : `Sample demo design for ${meta.subcategoryLabel} inside our Regular Jewellery department. Licensed reference photography (Pexels) — replace with authentic RUHA BOUTIQUE inventory and verified specifications through the Admin Panel before live selling.`,
    craftsmanshipNote:
      'Sample demo placeholder — metal composition, plating/finish, stone details, weight, and dimensions are verified individually before any live SKU is published. No unverified gold, silver, or diamond claims are made.',
    fabricStatus: 'Not applicable (Jewellery item)',
    embroideryStatus: 'Not applicable (see Material & Finish details)',
    availabilityStatus:
      'Sample Demo Catalogue — NOT purchasable stock. Replace with verified RUHA BOUTIQUE inventory via Admin.',
    priceStatus: 'Sample demo — pricing confirmed on enquiry',
    badgeLabel: 'Sample Demo',
    sizes: [],
    materialStatus:
      'Sample demo entry — exact base metal and composition confirmed before live launch (no unverified gold, silver, or diamond claim).',
    finishStatus: isPremium
      ? 'Sample demo direction — antique/occasion finish confirmed per live SKU.'
      : 'Sample demo direction — everyday polished or matte finish confirmed per live SKU.',
    stoneDetailsStatus: 'Sample demo entry — stone/bead details confirmed individually upon enquiry.',
    dimensionsStatus: 'Sample demo entry — exact dimensions confirmed personally before ordering.',
    weightStatus: 'Sample demo entry — exact weight confirmed personally before ordering.',
    components: meta.components,
    careInstructions:
      'Store dry inside a soft lined pouch away from perfumes, hairspray, and direct moisture. Wipe gently with a dry lint-free cloth after wear.',
    images: [
      {
        src: spec.src,
        alt: spec.alt,
        caption: 'Licensed Pexels sample demo photo — replace with authentic RUHA inventory',
      },
    ],
    isPlaceholderPreview: true,
  };
}

// =========================================================================
// PREMIUM JEWELLERY SUBCATEGORIES (8 × 10 = 80 Unique Sample Demo SKUs)
// Strictly `department: 'jewellery'`, `division: 'signature'`
// =========================================================================

export const PREMIUM_JEWELLERY_SUBCATEGORIES: SubcategoryMeta[] = [
  {
    slug: 'premium-necklaces',
    label: 'Premium Necklaces',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Statement chokers, layered necklaces, and sculpted occasion silhouettes.',
    image: pexelsUrl('19564918'),
  },
  {
    slug: 'designer-earrings',
    label: 'Designer Earrings',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Architectural drops and refined evening earrings crafted for presence.',
    image: pexelsUrl('31285201'),
  },
  {
    slug: 'premium-jhumkas',
    label: 'Premium Jhumkas',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Ornate bell-shaped festive jhumkas styled for lehengas and heirloom sarees.',
    image: pexelsUrl('37601638'),
  },
  {
    slug: 'bridal-jewellery',
    label: 'Bridal Jewellery',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Coordinated ceremonial bridal suites for weddings and receptions.',
    image: pexelsUrl('12708653'),
  },
  {
    slug: 'premium-bangles',
    label: 'Premium Bangles',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Detailed stacked bangles and structured festive wristwear.',
    image: pexelsUrl('37485307'),
  },
  {
    slug: 'statement-rings',
    label: 'Statement Rings',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Sculptural cocktail and stone-accented evening rings.',
    image: pexelsUrl('2849742'),
  },
  {
    slug: 'premium-maang-tikka',
    label: 'Maang Tikka',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Ceremonial forehead accents paired with bridal and festive ensembles.',
    image: pexelsUrl('10429558'),
  },
  {
    slug: 'luxury-bracelets',
    label: 'Luxury Bracelets',
    department: 'jewellery',
    division: 'signature',
    shortDescription: 'Elevated cuffs and fine link bracelets styled for evening dressing.',
    image: pexelsUrl('38827915'),
  },
];

// =========================================================================
// REGULAR JEWELLERY SUBCATEGORIES (8 × 10 = 80 Unique Sample Demo SKUs)
// Strictly `department: 'jewellery'`, `division: 'everyday'`
// =========================================================================

export const REGULAR_JEWELLERY_SUBCATEGORIES: SubcategoryMeta[] = [
  {
    slug: 'regular-necklaces',
    label: 'Necklaces',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Wearable chains, delicate pendants, and effortless daily necklaces.',
    image: pexelsUrl('39326351'),
  },
  {
    slug: 'regular-earrings',
    label: 'Earrings',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Light studs, everyday hoops, and polished daytime drop earrings.',
    image: pexelsUrl('5370641'),
  },
  {
    slug: 'regular-jhumkas',
    label: 'Jhumkas',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Comfortable lightweight jhumkas suited to kurta sets and daywear.',
    image: pexelsUrl('13645844'),
  },
  {
    slug: 'regular-bangles',
    label: 'Bangles',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Easy stacked bangles for office, casual, and festive daywear.',
    image: pexelsUrl('36738994'),
  },
  {
    slug: 'regular-bracelets',
    label: 'Bracelets',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Minimal chains, slim cuffs, and daily wrist layering pieces.',
    image: pexelsUrl('34549909'),
  },
  {
    slug: 'regular-rings',
    label: 'Rings',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Clean everyday bands and subtle stacking rings.',
    image: pexelsUrl('11378845'),
  },
  {
    slug: 'regular-maang-tikka',
    label: 'Maang Tikka',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Graceful lightweight forehead accents for intimate functions.',
    image: pexelsUrl('2987879'),
  },
  {
    slug: 'everyday-jewellery',
    label: 'Everyday Jewellery',
    department: 'jewellery',
    division: 'everyday',
    shortDescription: 'Subtle daily essentials designed for effortless everyday comfort.',
    image: pexelsUrl('21787515'),
  },
];

// =========================================================================
// PREMIUM JEWELLERY ITEMS (80)
// =========================================================================

const PJ_NECKLACES: DemoJewellerySpec[] = [
  { id: 'pj-n-01', slug: 'maharani-layered-occasion-necklace', name: 'Heirloom Layered Occasion Necklace', referenceCode: 'RB-PJ-N01', colorSummary: 'Warm antique champagne tone', shortNote: 'Layered ceremonial collar profile framed for evening wear.', src: pexelsUrl('19564918'), alt: 'Ornate layered gold-toned occasion necklace sample reference', featured: true, newEdition: true },
  { id: 'pj-n-02', slug: 'gilded-court-statement-necklace', name: 'Gilded Court Statement Necklace', referenceCode: 'RB-PJ-N02', colorSummary: 'Muted warm gold tone', shortNote: 'Sculpted neckline silhouette suited to silk sarees and gowns.', src: pexelsUrl('7679824'), alt: 'Statement gold-toned necklace editorial sample reference', featured: true },
  { id: 'pj-n-03', slug: 'darbar-pendant-choker-set', name: 'Darbar Pendant Choker Style', referenceCode: 'RB-PJ-N03', colorSummary: 'Antique warm metallic tone', shortNote: 'Close-fitting decorative pendant collar for festive evenings.', src: pexelsUrl('17925116'), alt: 'Detailed antique pendant necklace close-up sample reference', newEdition: true },
  { id: 'pj-n-04', slug: 'ivory-pearl-accent-necklace', name: 'Lustrous Accent Layered Necklace', referenceCode: 'RB-PJ-N04', colorSummary: 'Ivory pearl & warm metallic palette', shortNote: 'Delicately balanced occasion necklace pairing luminous drops.', src: pexelsUrl('4735892'), alt: 'Warm metallic accent necklace displayed on neutral surface' },
  { id: 'pj-n-05', slug: 'rajwada-motif-necklace-study', name: 'Heritage Motif Collar Necklace', referenceCode: 'RB-PJ-N05', colorSummary: 'Rich champagne metallic finish', shortNote: 'Detailed focal motif designed to anchor embroidered necklines.', src: pexelsUrl('21235048'), alt: 'Heritage motif occasion necklace sample study' },
  { id: 'pj-n-06', slug: 'veranda-chain-pendant-necklace', name: 'Veranda Medallion Occasion Necklace', referenceCode: 'RB-PJ-N06', colorSummary: 'Soft burnished gold tone', shortNote: 'Graceful medallion drape styled for receptions and dinners.', src: pexelsUrl('4735885'), alt: 'Burnished gold-toned pendant necklace sample reference' },
  { id: 'pj-n-07', slug: 'saffron-evening-drape-necklace', name: 'Saffron Evening Drape Necklace', referenceCode: 'RB-PJ-N07', colorSummary: 'Deep warm bronze-gold tone', shortNote: 'Fluid contoured necklace suited to open and wide necklines.', src: pexelsUrl('4155254'), alt: 'Evening draped occasion necklace sample reference' },
  { id: 'pj-n-08', slug: 'atelier-link-statement-necklace', name: 'Atelier Link Statement Necklace', referenceCode: 'RB-PJ-N08', colorSummary: 'Champagne metallic palette', shortNote: 'Contemporary luxury link necklace pairing poise with structure.', src: pexelsUrl('4735888'), alt: 'Luxury link necklace arranged cleanly on studio backdrop' },
  { id: 'pj-n-09', slug: 'soiree-stone-drop-necklace', name: 'Soiree Stone-Drop Necklace', referenceCode: 'RB-PJ-N09', colorSummary: 'Warm metallic with luminous stone accents', shortNote: 'Refined drop centerpiece crafted for cocktail and reception wear.', src: pexelsUrl('12231889'), alt: 'Stone-drop occasion necklace close-up sample reference' },
  { id: 'pj-n-10', slug: 'crescent-couture-collar-necklace', name: 'Crescent Couture Collar Necklace', referenceCode: 'RB-PJ-N10', colorSummary: 'Antique warm gold hue', shortNote: 'Balanced crescent arc framing celebratory occasion outfits.', src: pexelsUrl('19783942'), alt: 'Crescent-style couture occasion necklace sample reference' },
];

const PJ_EARRINGS: DemoJewellerySpec[] = [
  { id: 'pj-e-01', slug: 'chandelier-drop-designer-earrings', name: 'Chandelier Drop Designer Earrings', referenceCode: 'RB-PJ-E01', colorSummary: 'Warm champagne metallic tone', shortNote: 'Elongated chandelier silhouette for evening reception elegance.', src: pexelsUrl('31285201'), alt: 'Designer chandelier drop earrings sample reference', featured: true, newEdition: true },
  { id: 'pj-e-02', slug: 'luminous-stone-evening-earrings', name: 'Luminous Stone Evening Earrings', referenceCode: 'RB-PJ-E02', colorSummary: 'Soft gold tone with pale accents', shortNote: 'Polished statement drops designed to frame sweeping necklines.', src: pexelsUrl('5370644'), alt: 'Evening drop earrings with luminous stones sample reference', featured: true },
  { id: 'pj-e-03', slug: 'gilded-sculpted-drop-earrings', name: 'Sculpted Gilded Drop Earrings', referenceCode: 'RB-PJ-E03', colorSummary: 'Antique muted gold hue', shortNote: 'Architectural curved drops balancing bold presence and poise.', src: pexelsUrl('20594285'), alt: 'Sculpted gilded designer earrings close-up sample reference' },
  { id: 'pj-e-04', slug: 'floral-filigree-occasion-earrings', name: 'Floral Filigree Occasion Earrings', referenceCode: 'RB-PJ-E04', colorSummary: 'Warm burnished metallic tone', shortNote: 'Botanical silhouette crafted to echo embroidered borders.', src: pexelsUrl('29609196'), alt: 'Floral-inspired designer earrings sample reference', newEdition: true },
  { id: 'pj-e-05', slug: 'courtyard-pearl-drop-earrings', name: 'Pearl-Accented Designer Drops', referenceCode: 'RB-PJ-E05', colorSummary: 'Ivory & warm champagne tone', shortNote: 'Classic ivory-toned drops bringing quiet radiance to sarees.', src: pexelsUrl('34444212'), alt: 'Pearl-accented designer drop earrings sample reference' },
  { id: 'pj-e-06', slug: 'terrace-teardrop-evening-earrings', name: 'Terrace Teardrop Evening Earrings', referenceCode: 'RB-PJ-E06', colorSummary: 'Rich warm metallic finish', shortNote: 'Fluid teardrop proportions tailored for modern Indo-Western looks.', src: pexelsUrl('34010218'), alt: 'Teardrop evening designer earrings sample reference' },
  { id: 'pj-e-07', slug: 'imperial-cluster-stud-drops', name: 'Imperial Cluster Statement Drops', referenceCode: 'RB-PJ-E07', colorSummary: 'Champagne & deep jewel accent', shortNote: 'Clustered crest top meeting a refined suspended drop.', src: pexelsUrl('35270159'), alt: 'Clustered statement designer earrings sample reference' },
  { id: 'pj-e-08', slug: 'marigold-arch-occasion-earrings', name: 'Arch Motif Occasion Earrings', referenceCode: 'RB-PJ-E08', colorSummary: 'Soft antique gold finish', shortNote: 'Symmetrical arch form inspired by traditional courtyard motifs.', src: pexelsUrl('40179579'), alt: 'Arch motif occasion earrings sample reference' },
  { id: 'pj-e-09', slug: 'velvet-night-cascade-earrings', name: 'Cascade Tier Designer Earrings', referenceCode: 'RB-PJ-E09', colorSummary: 'Muted champagne metallic tone', shortNote: 'Tiered movement engineered to catch soft evening lighting.', src: pexelsUrl('20033873'), alt: 'Tiered cascade designer earrings sample reference' },
  { id: 'pj-e-10', slug: 'serenade-tassel-drop-earrings', name: 'Serenade Drop Designer Earrings', referenceCode: 'RB-PJ-E10', colorSummary: 'Warm gold-toned finish', shortNote: 'Poised long-line earrings curated for sangeet celebrations.', src: pexelsUrl('19869443'), alt: 'Elongated drop designer earrings sample reference' },
];

const PJ_JHUMKAS: DemoJewellerySpec[] = [
  { id: 'pj-j-01', slug: 'royal-bell-premium-jhumkas', name: 'Royal Bell Occasion Jhumkas', referenceCode: 'RB-PJ-J01', colorSummary: 'Antique warm gold tone', shortNote: 'Elaborate domed bell jhumkas curated for bridal and festivewear.', src: pexelsUrl('37601638'), alt: 'Ornate traditional bell jhumka earrings sample reference', featured: true, newEdition: true },
  { id: 'pj-j-02', slug: 'heritage-dome-festive-jhumkas', name: 'Heritage Dome Festive Jhumkas', referenceCode: 'RB-PJ-J02', colorSummary: 'Muted champagne metallic palette', shortNote: 'Classic carved dome contour framed by delicate fringe accents.', src: pexelsUrl('39605900'), alt: 'Heritage dome jhumkas close-up sample reference', featured: true },
  { id: 'pj-j-03', slug: 'kundan-accent-style-jhumkas', name: 'Ceremonial Tiered Jhumkas', referenceCode: 'RB-PJ-J03', colorSummary: 'Warm gold & soft cream tones', shortNote: 'Statement double-tier profile made for lehengas and Anarkalis.', src: pexelsUrl('14825057'), alt: 'Traditional tiered festive jhumka earrings sample reference' },
  { id: 'pj-j-04', slug: 'temple-arch-premium-jhumkas', name: 'Artisanal Arch Premium Jhumkas', referenceCode: 'RB-PJ-J04', colorSummary: 'Deep burnished gold hue', shortNote: 'Sculpted upper stud flowing into a balanced bell drop.', src: pexelsUrl('33154633'), alt: 'Artisanal arch festive jhumkas sample reference' },
  { id: 'pj-j-05', slug: 'ivory-fringe-wedding-jhumkas', name: 'Ivory Fringe Wedding Jhumkas', referenceCode: 'RB-PJ-J05', colorSummary: 'Champagne & ivory pearl tones', shortNote: 'Delicate beaded rim lending soft movement around the jawline.', src: pexelsUrl('4361861'), alt: 'Traditional jhumkas with beaded fringe sample reference' },
  { id: 'pj-j-06', slug: 'mehfil-sculpted-jhumka-pair', name: 'Mehfil Sculpted Jhumka Pair', referenceCode: 'RB-PJ-J06', colorSummary: 'Antique warm metallic tone', shortNote: 'Refined heirloom proportion suited to sarees and reception suits.', src: pexelsUrl('36841599'), alt: 'Sculpted traditional jhumka earrings sample reference' },
  { id: 'pj-j-07', slug: 'lotus-crest-statement-jhumkas', name: 'Lotus Crest Statement Jhumkas', referenceCode: 'RB-PJ-J07', colorSummary: 'Warm metallic with jewel accent', shortNote: 'Floral stud crowning a richly textured traditional jhumka bell.', src: pexelsUrl('22821354'), alt: 'Detailed ethnic jhumka earrings close-up sample reference' },
  { id: 'pj-j-08', slug: 'sangeet-chime-premium-jhumkas', name: 'Sangeet Chime Premium Jhumkas', referenceCode: 'RB-PJ-J08', colorSummary: 'Bright muted champagne finish', shortNote: 'Playful celebratory silhouette catching warm candlelight.', src: pexelsUrl('37601639'), alt: 'Traditional festive bell jhumkas sample reference' },
  { id: 'pj-j-09', slug: 'chandigarh-classic-jhumka-drop', name: 'Classic Heirloom Jhumka Drops', referenceCode: 'RB-PJ-J09', colorSummary: 'Rich antique metallic tone', shortNote: 'Timeless festive bell profile with poised statement presence.', src: pexelsUrl('41092281'), alt: 'Classic heirloom-inspired jhumka earrings sample reference' },
  { id: 'pj-j-10', slug: 'zari-companion-bridal-jhumkas', name: 'Bridal Companion Jhumkas', referenceCode: 'RB-PJ-J10', colorSummary: 'Deep warm gold hue', shortNote: 'Generous occasion scale tailored to coordinate with bridal dupattas.', src: pexelsUrl('32989030'), alt: 'Bridal companion jhumka earrings sample reference' },
];

const PJ_BRIDAL: DemoJewellerySpec[] = [
  { id: 'pj-br-01', slug: 'crimson-era-bridal-suite', name: 'Ceremonial Bridal Jewellery Suite', referenceCode: 'RB-PJ-B01', colorSummary: 'Warm antique gold & crimson tones', shortNote: 'Full bridal styling suite curated for lehengas and wedding drapes.', src: pexelsUrl('12708653'), alt: 'Indian bride wearing elaborate ceremonial bridal jewellery suite sample reference', featured: true, newEdition: true },
  { id: 'pj-br-02', slug: 'noor-layered-bridal-set', name: 'Layered Heritage Bridal Set', referenceCode: 'RB-PJ-B02', colorSummary: 'Muted champagne & ivory palette', shortNote: 'Coordinated collar, long haar, and earrings direction for weddings.', src: pexelsUrl('9772228'), alt: 'Layered heritage Indian bridal jewellery editorial sample reference', featured: true },
  { id: 'pj-br-03', slug: 'maharani-reception-bridal-set', name: 'Reception Statement Bridal Set', referenceCode: 'RB-PJ-B03', colorSummary: 'Deep warm gold hue', shortNote: 'Bold ceremonial bridal composition for evening wedding vows.', src: pexelsUrl('5814563'), alt: 'Bride styled in ornate reception jewellery set sample reference' },
  { id: 'pj-br-04', slug: 'sandstone-royal-bridal-look', name: 'Royal Bridal Parure Study', referenceCode: 'RB-PJ-B04', colorSummary: 'Antique gold & jewel accent', shortNote: 'Regal necklace and forehead styling designed for grand venues.', src: pexelsUrl('11503286'), alt: 'Indian bridal portrait showcasing elaborate jewellery parure sample reference' },
  { id: 'pj-br-05', slug: 'atelier-bridal-choker-ensemble', name: 'Atelier Bridal Choker Ensemble', referenceCode: 'RB-PJ-B05', colorSummary: 'Rich champagne metallic finish', shortNote: 'High-impact choker profile paired with matching bridal accents.', src: pexelsUrl('9157350'), alt: 'Close-up of bridal choker jewellery ensemble sample reference' },
  { id: 'pj-br-06', slug: 'gilded-veil-bridal-jewellery', name: 'Gilded Veil Bridal Suite', referenceCode: 'RB-PJ-B06', colorSummary: 'Warm gold & soft pearl accents', shortNote: 'Softly luminous bridal jewellery direction beneath sheer veils.', src: pexelsUrl('30825617'), alt: 'Indian bride in gilded bridal jewellery beneath veil sample reference' },
  { id: 'pj-br-07', slug: 'palace-sangeet-bridal-accent', name: 'Palace Bridal Occasion Suite', referenceCode: 'RB-PJ-B07', colorSummary: 'Burnished antique gold tone', shortNote: 'Sculpted bridal layering complementing deep wine and ivory outfits.', src: pexelsUrl('29368877'), alt: 'Ornate palace-inspired bridal jewellery suite sample reference' },
  { id: 'pj-br-08', slug: 'ivory-morning-phera-suite', name: 'Ceremonial Bridal Layering Set', referenceCode: 'RB-PJ-B08', colorSummary: 'Soft champagne & warm rose hues', shortNote: 'Balanced ceremonial set created for sunlit daytime weddings.', src: pexelsUrl('8979406'), alt: 'Bridal portrait displaying layered wedding jewellery sample reference' },
  { id: 'pj-br-09', slug: 'emerald-hint-bridal-suite', name: 'Jewel-Toned Bridal Suite', referenceCode: 'RB-PJ-B09', colorSummary: 'Warm metallic with rich stone accent', shortNote: 'Statement necklace framing embroidered bridal blouses gracefully.', src: pexelsUrl('29038003'), alt: 'Bride wearing jewel-toned bridal jewellery suite sample reference' },
  { id: 'pj-br-10', slug: 'heirloom-finale-bridal-set', name: 'Heirloom Occasion Bridal Set', referenceCode: 'RB-PJ-B10', colorSummary: 'Classic warm antique gold tone', shortNote: 'Signature wedding jewellery direction honoring timeless tradition.', src: pexelsUrl('36650259'), alt: 'Traditional heirloom bridal jewellery portrait sample reference' },
];

const PJ_BANGLES: DemoJewellerySpec[] = [
  { id: 'pj-bg-01', slug: 'antique-carved-premium-bangles', name: 'Antique Carved Premium Bangles', referenceCode: 'RB-PJ-BG01', colorSummary: 'Warm antique gold hue', shortNote: 'Richly textured occasion bangles designed for festive stacks.', src: pexelsUrl('37485307'), alt: 'Antique carved gold-toned premium bangles sample reference', featured: true, newEdition: true },
  { id: 'pj-bg-02', slug: 'ceremonial-stacked-bangle-set', name: 'Ceremonial Stacked Bangle Set', referenceCode: 'RB-PJ-BG02', colorSummary: 'Muted champagne metallic tone', shortNote: 'Harmonized bangle stack framed for wedding and sangeet wrists.', src: pexelsUrl('32874211'), alt: 'Stacked ceremonial gold-toned bangles sample reference', featured: true },
  { id: 'pj-bg-03', slug: 'sculpted-cuff-occasion-bangles', name: 'Sculpted Occasion Kada Bangles', referenceCode: 'RB-PJ-BG03', colorSummary: 'Burnished gold finish', shortNote: 'Structured cuff-style bangles creating a confident focal silhouette.', src: pexelsUrl('37485309'), alt: 'Sculpted occasion kada bangles close-up sample reference' },
  { id: 'pj-bg-04', slug: 'bridal-hand-premium-bangles', name: 'Bridal Stack Premium Bangles', referenceCode: 'RB-PJ-BG04', colorSummary: 'Rich warm gold palette', shortNote: 'Generous layered stack styled effortlessly over sheer sleeves.', src: pexelsUrl('8886971'), alt: 'Hands adorned with ornate bridal premium bangles sample reference' },
  { id: 'pj-bg-05', slug: 'emerald-accent-premium-bangles', name: 'Stone-Accented Premium Bangles', referenceCode: 'RB-PJ-BG05', colorSummary: 'Warm metallic with green accent', shortNote: 'Delicate stone-set bangle accents adding muted depth of colour.', src: pexelsUrl('20493839'), alt: 'Premium stone-accented bangles sample reference' },
  { id: 'pj-bg-06', slug: 'gilded-ridge-festive-bangles', name: 'Gilded Ridge Festive Bangles', referenceCode: 'RB-PJ-BG06', colorSummary: 'Soft champagne metallic finish', shortNote: 'Clean faceted band catching subtle light across celebratory meals.', src: pexelsUrl('39553654'), alt: 'Gilded ridge festive bangles sample reference' },
  { id: 'pj-bg-07', slug: 'heirloom-pair-occasion-bangles', name: 'Heirloom Pair Occasion Bangles', referenceCode: 'RB-PJ-BG07', colorSummary: 'Deep antique bronze-gold tone', shortNote: 'Balanced twin bangles shaped to flank embroidered cuffs.', src: pexelsUrl('25283502'), alt: 'Heirloom pair of occasion bangles sample reference' },
  { id: 'pj-bg-08', slug: 'filigree-edge-premium-bangles', name: 'Filigree Edge Premium Bangles', referenceCode: 'RB-PJ-BG08', colorSummary: 'Muted antique gold hue', shortNote: 'Fine patterned rim bringing refined craft detail to the wrist.', src: pexelsUrl('37485314'), alt: 'Filigree-edged premium bangles sample reference' },
  { id: 'pj-bg-09', slug: 'gemstone-trim-occasion-bangles', name: 'Emerald-Hint Occasion Bangles', referenceCode: 'RB-PJ-BG09', colorSummary: 'Warm metallic with emerald-toned stones', shortNote: 'Intricate festive bangles enriched with subtle jewel accents.', src: pexelsUrl('20493840'), alt: 'Intricate gold-toned bangles with green stone accents sample reference' },
  { id: 'pj-bg-10', slug: 'reception-sheen-bangle-stack', name: 'Reception Sheen Bangle Stack', referenceCode: 'RB-PJ-BG10', colorSummary: 'Luminous champagne metallic tone', shortNote: 'Polished evening wrist stack pairing luxury with lightness.', src: pexelsUrl('32989026'), alt: 'Luminous reception bangle stack sample reference' },
];

const PJ_RINGS: DemoJewellerySpec[] = [
  { id: 'pj-r-01', slug: 'solitaire-style-statement-ring', name: 'Radiant Stone Statement Ring', referenceCode: 'RB-PJ-R01', colorSummary: 'Warm metallic with clear focal stone', shortNote: 'Sculpted centerpiece cocktail ring for evening receptions.', src: pexelsUrl('2849742'), alt: 'Close-up of radiant stone statement ring sample reference', featured: true, newEdition: true },
  { id: 'pj-r-02', slug: 'sculpted-crest-statement-ring', name: 'Sculpted Crest Statement Ring', referenceCode: 'RB-PJ-R02', colorSummary: 'Antique warm gold hue', shortNote: 'Bold domed band crafted to stand alone with minimal wristwear.', src: pexelsUrl('10976653'), alt: 'Sculpted gold-toned statement ring sample reference', featured: true },
  { id: 'pj-r-03', slug: 'halo-cluster-evening-ring', name: 'Halo Cluster Evening Ring', referenceCode: 'RB-PJ-R03', colorSummary: 'Champagne metallic & crisp sparkle', shortNote: 'Framed cluster silhouette suited to bridal and festive evenings.', src: pexelsUrl('10361483'), alt: 'Halo cluster evening statement ring sample reference' },
  { id: 'pj-r-04', slug: 'baroque-contour-statement-ring', name: 'Contour Dome Statement Ring', referenceCode: 'RB-PJ-R04', colorSummary: 'Soft burnished gold finish', shortNote: 'Organic fluid contour balancing generous presence with comfort.', src: pexelsUrl('32988751'), alt: 'Contour dome luxury statement ring sample reference' },
  { id: 'pj-r-05', slug: 'jewel-crown-cocktail-ring', name: 'Jewel Crown Cocktail Ring', referenceCode: 'RB-PJ-R05', colorSummary: 'Warm gold & luminous stone accent', shortNote: 'Raised prong crown silhouette designed for celebratory toasts.', src: pexelsUrl('2735981'), alt: 'Jewel crown cocktail statement ring sample reference' },
  { id: 'pj-r-06', slug: 'atelier-signet-statement-ring', name: 'Atelier Wide-Band Statement Ring', referenceCode: 'RB-PJ-R06', colorSummary: 'Muted champagne metallic tone', shortNote: 'Polished architectural wide band complementing Indo-Western tailoring.', src: pexelsUrl('30541171'), alt: 'Wide-band architectural statement ring sample reference' },
  { id: 'pj-r-07', slug: 'floral-medallion-statement-ring', name: 'Floral Medallion Occasion Ring', referenceCode: 'RB-PJ-R07', colorSummary: 'Antique gold with subtle stone highlights', shortNote: 'Oversized motif ring inspired by classic heritage jewellery.', src: pexelsUrl('30162861'), alt: 'Floral medallion occasion statement ring sample reference' },
  { id: 'pj-r-08', slug: 'midnight-stone-cocktail-ring', name: 'Evening Accent Cocktail Ring', referenceCode: 'RB-PJ-R08', colorSummary: 'Deep tonal stone & warm metal', shortNote: 'Rich tonal focal point pairing gracefully with burgundy and black.', src: pexelsUrl('8306529'), alt: 'Evening accent cocktail ring sample reference' },
  { id: 'pj-r-09', slug: 'pearl-nest-statement-ring', name: 'Pearl Accent Statement Ring', referenceCode: 'RB-PJ-R09', colorSummary: 'Ivory pearl & soft gold palette', shortNote: 'Refined luminous cluster curated for silk sarees and gowns.', src: pexelsUrl('35270153'), alt: 'Pearl-accented statement ring sample reference' },
  { id: 'pj-r-10', slug: 'imperial-oval-statement-ring', name: 'Imperial Oval Statement Ring', referenceCode: 'RB-PJ-R10', colorSummary: 'Warm champagne metallic hue', shortNote: 'Timeless elongated oval ring completing ceremonial ensembles.', src: pexelsUrl('10361481'), alt: 'Imperial oval statement ring sample reference' },
];

const PJ_TIKKA: DemoJewellerySpec[] = [
  { id: 'pj-t-01', slug: 'bridal-crescent-maang-tikka', name: 'Bridal Crescent Maang Tikka', referenceCode: 'RB-PJ-T01', colorSummary: 'Antique warm gold & ivory accents', shortNote: 'Classic ceremonial forehead silhouette for wedding styling.', src: pexelsUrl('10429558'), alt: 'Indian bride wearing ornate maang tikka forehead ornament sample reference', featured: true, newEdition: true },
  { id: 'pj-t-02', slug: 'heritage-drop-maang-tikka', name: 'Heritage Drop Maang Tikka', referenceCode: 'RB-PJ-T02', colorSummary: 'Muted champagne metallic tone', shortNote: 'Graceful teardrop pendant centered along the hairline.', src: pexelsUrl('38773208'), alt: 'Heritage drop maang tikka worn in bridal styling sample reference', featured: true },
  { id: 'pj-t-03', slug: 'royal-floral-maang-tikka', name: 'Royal Floral Maang Tikka', referenceCode: 'RB-PJ-T03', colorSummary: 'Warm gold & soft cream finish', shortNote: 'Detailed floral centerpiece echoing embroidered dupatta borders.', src: pexelsUrl('31731758'), alt: 'Floral ceremonial maang tikka portrait sample reference' },
  { id: 'pj-t-04', slug: 'pearl-chain-bridal-tikka', name: 'Pearl-Strand Bridal Tikka', referenceCode: 'RB-PJ-T04', colorSummary: 'Ivory pearl & antique gold', shortNote: 'Delicate forehead strand framing bridal buns and loose waves.', src: pexelsUrl('31731759'), alt: 'Pearl-strand bridal maang tikka portrait sample reference' },
  { id: 'pj-t-05', slug: 'ceremonial-round-borla-tikka', name: 'Ceremonial Round Maang Tikka', referenceCode: 'RB-PJ-T05', colorSummary: 'Rich burnished gold tone', shortNote: 'Traditional spherical motif suited to rich bridal lehengas.', src: pexelsUrl('15455512'), alt: 'Ceremonial round bridal maang tikka sample reference' },
  { id: 'pj-t-06', slug: 'sangeet-luminous-maang-tikka', name: 'Sangeet Luminous Maang Tikka', referenceCode: 'RB-PJ-T06', colorSummary: 'Soft champagne metallic hue', shortNote: 'Refined evening tikka balanced to shine without heaviness.', src: pexelsUrl('12992077'), alt: 'Luminous sangeet maang tikka bridal close-up sample reference' },
  { id: 'pj-t-07', slug: 'gilded-veil-accent-tikka', name: 'Gilded Veil Forehead Tikka', referenceCode: 'RB-PJ-T07', colorSummary: 'Warm antique gold & pearl tone', shortNote: 'Layered seamlessly beneath organza and embroidered wedding veils.', src: pexelsUrl('33023960'), alt: 'Gilded maang tikka styled beneath bridal veil sample reference' },
  { id: 'pj-t-08', slug: 'darbar-crest-maang-tikka', name: 'Darbar Crest Maang Tikka', referenceCode: 'RB-PJ-T08', colorSummary: 'Champagne metallic & stone highlight', shortNote: 'Statement arched crest for grand reception portraits.', src: pexelsUrl('11784752'), alt: 'Arched crest maang tikka bridal styling sample reference' },
  { id: 'pj-t-09', slug: 'mehendi-charm-maang-tikka', name: 'Festive Charm Maang Tikka', referenceCode: 'RB-PJ-T09', colorSummary: 'Warm sunlit gold tone', shortNote: 'Expressive festive tikka curated for mehendi and daytime events.', src: pexelsUrl('12634086'), alt: 'Festive maang tikka editorial portrait sample reference' },
  { id: 'pj-t-10', slug: 'heirloom-filigree-maang-tikka', name: 'Heirloom Filigree Maang Tikka', referenceCode: 'RB-PJ-T10', colorSummary: 'Antique muted gold finish', shortNote: 'Timeless filigree ornament designed to pair with heavy jhumkas.', src: pexelsUrl('31741017'), alt: 'Heirloom filigree maang tikka bridal study sample reference' },
];

const PJ_BRACELETS: DemoJewellerySpec[] = [
  { id: 'pj-bl-01', slug: 'sculpted-hinge-luxury-bracelet', name: 'Sculpted Hinge Luxury Bracelet', referenceCode: 'RB-PJ-L01', colorSummary: 'Warm champagne metallic hue', shortNote: 'Sleek hinged cuff bracelet adding crisp polish to evening wear.', src: pexelsUrl('38827915'), alt: 'Sculpted luxury gold-toned cuff bracelet sample reference', featured: true, newEdition: true },
  { id: 'pj-bl-02', slug: 'tennis-style-luminous-bracelet', name: 'Luminous Line Luxury Bracelet', referenceCode: 'RB-PJ-L02', colorSummary: 'Muted gold & crisp stone gleam', shortNote: 'Fluid continuous line silhouette crafted for formal receptions.', src: pexelsUrl('37401987'), alt: 'Luminous line luxury bracelet sample reference', featured: true },
  { id: 'pj-bl-03', slug: 'atelier-braid-luxury-bracelet', name: 'Atelier Woven Luxury Bracelet', referenceCode: 'RB-PJ-L03', colorSummary: 'Rich burnished gold finish', shortNote: 'Fine woven link contour offering subtle heirloom weight.', src: pexelsUrl('10341191'), alt: 'Woven link luxury gold-toned bracelet sample reference' },
  { id: 'pj-bl-04', slug: 'gilded-twist-evening-cuff', name: 'Gilded Twist Evening Cuff', referenceCode: 'RB-PJ-L04', colorSummary: 'Soft champagne gold tone', shortNote: 'Contemporary twisted form paired cleanly with embroidered sleeves.', src: pexelsUrl('37401771'), alt: 'Twisted gilded evening cuff bracelet sample reference' },
  { id: 'pj-bl-05', slug: 'link-heirloom-luxury-bracelet', name: 'Heirloom Link Luxury Bracelet', referenceCode: 'RB-PJ-L05', colorSummary: 'Antique warm metallic tone', shortNote: 'Classic articulated link bracelet built for timeless layering.', src: pexelsUrl('37401976'), alt: 'Heirloom articulated link bracelet sample reference' },
  { id: 'pj-bl-06', slug: 'solitaire-accent-wrist-chain', name: 'Accent-Drop Luxury Bracelet', referenceCode: 'RB-PJ-L06', colorSummary: 'Champagne metal & clear accent', shortNote: 'Delicate stone-accented wrist chain for cocktail evenings.', src: pexelsUrl('14509641'), alt: 'Stone-accented luxury wrist bracelet sample reference' },
  { id: 'pj-bl-07', slug: 'imperial-panel-luxury-bracelet', name: 'Imperial Panel Luxury Bracelet', referenceCode: 'RB-PJ-L07', colorSummary: 'Warm antique gold hue', shortNote: 'Structured panel links framing formal silhouettes gracefully.', src: pexelsUrl('37401774'), alt: 'Structured panel luxury bracelet sample reference' },
  { id: 'pj-bl-08', slug: 'soiree-charm-luxury-bracelet', name: 'Soiree Sculpted Wrist Bracelet', referenceCode: 'RB-PJ-L08', colorSummary: 'Muted warm metallic finish', shortNote: 'Balanced modern statement piece transitioning day to dinner.', src: pexelsUrl('14509642'), alt: 'Modern sculpted luxury wrist bracelet sample reference' },
  { id: 'pj-bl-09', slug: 'velvet-open-cuff-bracelet', name: 'Open Arch Evening Cuff', referenceCode: 'RB-PJ-L09', colorSummary: 'Rich champagne metallic tone', shortNote: 'Minimalist open cuff tailored for refined wrist proportion.', src: pexelsUrl('34399115'), alt: 'Open arch luxury cuff bracelet sample reference' },
  { id: 'pj-bl-10', slug: 'radiant-clasp-luxury-bracelet', name: 'Radiant Clasp Luxury Bracelet', referenceCode: 'RB-PJ-L10', colorSummary: 'Soft polished gold tone', shortNote: 'Refined everyday-to-evening clasp bracelet with graceful sheen.', src: pexelsUrl('14509640'), alt: 'Polished clasp luxury bracelet sample reference' },
];

// =========================================================================
// REGULAR JEWELLERY ITEMS (80)
// =========================================================================

const RJ_NECKLACES: DemoJewellerySpec[] = [
  { id: 'rj-n-01', slug: 'minimal-everyday-pendant-necklace', name: 'Minimal Pendant Daily Necklace', referenceCode: 'RB-RJ-N01', colorSummary: 'Soft warm gold tone', shortNote: 'Fine chain with understated pendant for everyday kurta styling.', src: pexelsUrl('39326351'), alt: 'Minimal everyday pendant necklace sample reference', featured: true, newEdition: true },
  { id: 'rj-n-02', slug: 'medallion-drop-everyday-necklace', name: 'Medallion Drop Daily Necklace', referenceCode: 'RB-RJ-N02', colorSummary: 'Warm matte gold tone', shortNote: 'Classic round medallion pendant styled cleanly over cotton suits.', src: pexelsUrl('29736434'), alt: 'Medallion pendant necklace on wooden surface sample reference', featured: true },
  { id: 'rj-n-03', slug: 'fine-chain-daywear-necklace', name: 'Fine Chain Layered Necklace', referenceCode: 'RB-RJ-N03', colorSummary: 'Muted champagne finish', shortNote: 'Featherlight layering chain built for effortless daily rotation.', src: pexelsUrl('33452872'), alt: 'Delicate layered everyday chain necklace sample reference' },
  { id: 'rj-n-04', slug: 'featherlight-drop-pendant', name: 'Featherlight Drop Pendant', referenceCode: 'RB-RJ-N04', colorSummary: 'Soft sunlit gold finish', shortNote: 'Airy pendant silhouette suited to office and brunch outfits.', src: pexelsUrl('13292955'), alt: 'Gold-toned pendant necklace against soft neutral backdrop sample reference' },
  { id: 'rj-n-05', slug: 'dainty-bar-daily-necklace', name: 'Dainty Charm Everyday Necklace', referenceCode: 'RB-RJ-N05', colorSummary: 'Warm soft metallic hue', shortNote: 'Unfussy everyday chain pairing neatly with collared kurtas.', src: pexelsUrl('39326355'), alt: 'Dainty everyday charm necklace sample reference' },
  { id: 'rj-n-06', slug: 'subtle-beaded-day-necklace', name: 'Subtle Beaded Daily Necklace', referenceCode: 'RB-RJ-N06', colorSummary: 'Neutral cream & warm gold', shortNote: 'Delicate beaded cadence complementing printed summer dresses.', src: pexelsUrl('39326362'), alt: 'Subtle beaded everyday necklace sample reference' },
  { id: 'rj-n-07', slug: 'grace-link-casual-necklace', name: 'Grace Link Casual Necklace', referenceCode: 'RB-RJ-N07', colorSummary: 'Polished soft gold tone', shortNote: 'Clean slim link chain crafted for comfortable all-day wear.', src: pexelsUrl('38492236'), alt: 'Slim link everyday necklace sample reference' },
  { id: 'rj-n-08', slug: 'petite-motif-daily-necklace', name: 'Petite Motif Daily Necklace', referenceCode: 'RB-RJ-N08', colorSummary: 'Warm brushed metallic finish', shortNote: 'Subtle miniature motif bringing quiet warmth to casual necklines.', src: pexelsUrl('39326363'), alt: 'Petite motif everyday pendant necklace sample reference' },
  { id: 'rj-n-09', slug: 'classic-coin-day-necklace', name: 'Classic Disc Pendant Necklace', referenceCode: 'RB-RJ-N09', colorSummary: 'Soft warm gold tone', shortNote: 'Versatile disc charm made to layer with collared shirts or suits.', src: pexelsUrl('29736433'), alt: 'Classic disc pendant necklace sample reference' },
  { id: 'rj-n-10', slug: 'horizon-slim-chain-necklace', name: 'Horizon Slim Chain Necklace', referenceCode: 'RB-RJ-N10', colorSummary: 'Subtle champagne hue', shortNote: 'Easy lightweight everyday necklace ideal for travel capsules.', src: pexelsUrl('12427695'), alt: 'Slim everyday chain necklace portrait sample reference' },
];

const RJ_EARRINGS: DemoJewellerySpec[] = [
  { id: 'rj-e-01', slug: 'classic-stud-everyday-earrings', name: 'Classic Polished Drop Earrings', referenceCode: 'RB-RJ-E01', colorSummary: 'Soft warm gold hue', shortNote: 'Clean everyday silhouette transitioning smoothly from work to tea.', src: pexelsUrl('5370641'), alt: 'Polished everyday drop earrings sample reference', featured: true, newEdition: true },
  { id: 'rj-e-02', slug: 'minimal-curve-day-earrings', name: 'Minimal Curve Day Earrings', referenceCode: 'RB-RJ-E02', colorSummary: 'Muted champagne metallic tone', shortNote: 'Sculpted daily pair keeping ears light through long afternoons.', src: pexelsUrl('37304695'), alt: 'Minimal curved everyday earrings sample reference', featured: true },
  { id: 'rj-e-03', slug: 'petite-teardrop-regular-earrings', name: 'Petite Stone Drop Earrings', referenceCode: 'RB-RJ-E03', colorSummary: 'Soft gold & crisp accent', shortNote: 'Compact drop earrings brightening casual dresses effortlessly.', src: pexelsUrl('21235147'), alt: 'Petite stone drop earrings sample reference' },
  { id: 'rj-e-04', slug: 'breezy-loop-daily-earrings', name: 'Breezy Hoop Everyday Earrings', referenceCode: 'RB-RJ-E04', colorSummary: 'Warm soft metallic finish', shortNote: 'Easy circular earrings pairing smoothly with linen and cotton.', src: pexelsUrl('28389454'), alt: 'Everyday loop hoop earrings sample reference' },
  { id: 'rj-e-05', slug: 'studio-pearl-drop-earrings', name: 'Everyday Luminous Drop Earrings', referenceCode: 'RB-RJ-E05', colorSummary: 'Ivory & soft metallic palette', shortNote: 'Balanced everyday shimmer curated for daytime family gatherings.', src: pexelsUrl('5370643'), alt: 'Everyday luminous drop earrings sample reference' },
  { id: 'rj-e-06', slug: 'coastal-blue-drop-earrings', name: 'Coastal Accent Drop Earrings', referenceCode: 'RB-RJ-E06', colorSummary: 'Soft blue & silver-toned hue', shortNote: 'Fresh daytime colour hint complementing cotton kurta sets.', src: pexelsUrl('7349540'), alt: 'Blue and silver-toned drop earrings sample reference' },
  { id: 'rj-e-07', slug: 'delicate-bar-day-earrings', name: 'Delicate Line Day Earrings', referenceCode: 'RB-RJ-E07', colorSummary: 'Warm polished metallic tone', shortNote: 'Slim linear earrings framing soft daytime hairstyles.', src: pexelsUrl('29193422'), alt: 'Slim linear everyday earrings sample reference' },
  { id: 'rj-e-08', slug: 'petal-stud-everyday-earrings', name: 'Petal Motif Everyday Studs', referenceCode: 'RB-RJ-E08', colorSummary: 'Champagne metallic tone', shortNote: 'Gentle floral studs suited to everyday ethnic and western wear.', src: pexelsUrl('5370701'), alt: 'Everyday motif stud earrings sample reference' },
  { id: 'rj-e-09', slug: 'clean-oval-casual-earrings', name: 'Clean Oval Casual Earrings', referenceCode: 'RB-RJ-E09', colorSummary: 'Subtle warm gold tone', shortNote: 'Minimalist oval frames pairing well with printed day dresses.', src: pexelsUrl('28389455'), alt: 'Oval casual everyday earrings sample reference' },
  { id: 'rj-e-10', slug: 'ribbon-twist-day-earrings', name: 'Soft Twist Everyday Earrings', referenceCode: 'RB-RJ-E10', colorSummary: 'Soft brushed metallic finish', shortNote: 'Tactile twisted hoop profile built for daily comfort.', src: pexelsUrl('35961143'), alt: 'Soft twisted everyday earrings sample reference' },
];

const RJ_JHUMKAS: DemoJewellerySpec[] = [
  { id: 'rj-j-01', slug: 'festive-stone-regular-jhumkas', name: 'Festive Accent Everyday Jhumkas', referenceCode: 'RB-RJ-J01', colorSummary: 'Warm gold & subtle jewel hints', shortNote: 'Compact traditional jhumkas pairing gracefully with casual suits.', src: pexelsUrl('13645844'), alt: 'Traditional gold-toned earrings with ruby and emerald accents sample reference', featured: true, newEdition: true },
  { id: 'rj-j-02', slug: 'lightweight-bell-day-jhumkas', name: 'Lightweight Bell Day Jhumkas', referenceCode: 'RB-RJ-J02', colorSummary: 'Muted antique gold hue', shortNote: 'Easy breezy bell silhouette designed for comfortable daywear.', src: pexelsUrl('11203816'), alt: 'Lightweight everyday bell jhumkas sample reference', featured: true },
  { id: 'rj-j-03', slug: 'morning-poise-regular-jhumkas', name: 'Morning Poise Mini Jhumkas', referenceCode: 'RB-RJ-J03', colorSummary: 'Soft champagne metallic tone', shortNote: 'Restrained daily scale matching printed cotton Anarkalis.', src: pexelsUrl('38780933'), alt: 'Compact traditional everyday jhumkas sample reference' },
  { id: 'rj-j-04', slug: 'artisan-charm-regular-jhumkas', name: 'Classic Charm Daily Jhumkas', referenceCode: 'RB-RJ-J04', colorSummary: 'Burnished warm gold finish', shortNote: 'Timeless dome proportion offering festive charm without weight.', src: pexelsUrl('2733490'), alt: 'Classic everyday charm jhumkas sample reference' },
  { id: 'rj-j-05', slug: 'petal-pearl-regular-jhumkas', name: 'Floral Pearl Drop Jhumkas', referenceCode: 'RB-RJ-J05', colorSummary: 'Soft blush & ivory pearl', shortNote: 'Sweet floral dangle silhouette tailored for daytime brunches.', src: pexelsUrl('18285705'), alt: 'Pink floral dangle earring with pearl drop sample reference' },
  { id: 'rj-j-06', slug: 'kurta-paired-everyday-jhumkas', name: 'Kurta-Paired Everyday Jhumkas', referenceCode: 'RB-RJ-J06', colorSummary: 'Warm muted metallic finish', shortNote: 'Everyday ethnic pair crafted to complement simple dupattas.', src: pexelsUrl('29415954'), alt: 'Traditional ethnic jhumka earrings close-up sample reference' },
  { id: 'rj-j-07', slug: 'breeze-drop-regular-jhumkas', name: 'Breeze Drop Regular Jhumkas', referenceCode: 'RB-RJ-J07', colorSummary: 'Antique warm metallic tone', shortNote: 'Delicate drop swaying softly with effortless daily styling.', src: pexelsUrl('20850030'), alt: 'Delicate regular jhumka drop earrings sample reference' },
  { id: 'rj-j-08', slug: 'terracotta-hint-day-jhumkas', name: 'Festive Daywear Bell Jhumkas', referenceCode: 'RB-RJ-J08', colorSummary: 'Earthy warm metallic finish', shortNote: 'Subtle heritage charm pairing effortlessly with festive cottons.', src: pexelsUrl('35137273'), alt: 'Festive daywear bell jhumka earrings sample reference' },
  { id: 'rj-j-09', slug: 'mosaic-colour-regular-jhumkas', name: 'Colour-Accent Daily Jhumkas', referenceCode: 'RB-RJ-J09', colorSummary: 'Warm gold & soft multi-tone accents', shortNote: 'Playful tinted bead accents suited to casual celebrations.', src: pexelsUrl('17399543'), alt: 'Gold-toned earrings with colourful stone accents on sand sample reference' },
  { id: 'rj-j-10', slug: 'petite-chime-everyday-jhumkas', name: 'Petite Chime Daily Jhumkas', referenceCode: 'RB-RJ-J10', colorSummary: 'Soft warm antique tone', shortNote: 'Neat daily bell profile easy to wear from morning to evening.', src: pexelsUrl('13595577'), alt: 'Petite everyday chime jhumkas sample reference' },
];

const RJ_BANGLES: DemoJewellerySpec[] = [
  { id: 'rj-bg-01', slug: 'slim-stack-everyday-bangles', name: 'Slim Stack Everyday Bangles', referenceCode: 'RB-RJ-BG01', colorSummary: 'Soft warm gold tone', shortNote: 'Light everyday bangles worn solo or stacked in gentle pairs.', src: pexelsUrl('36738994'), alt: 'Slim everyday gold-toned stacked bangles sample reference', featured: true, newEdition: true },
  { id: 'rj-bg-02', slug: 'smooth-band-casual-bangles', name: 'Smooth Band Casual Bangles', referenceCode: 'RB-RJ-BG02', colorSummary: 'Muted champagne metallic finish', shortNote: 'Minimalist smooth bands easy to match with daily kurta sets.', src: pexelsUrl('32988531'), alt: 'Smooth everyday metallic bangles sample reference', featured: true },
  { id: 'rj-bg-03', slug: 'textured-duo-regular-bangles', name: 'Textured Duo Regular Bangles', referenceCode: 'RB-RJ-BG03', colorSummary: 'Warm brushed gold hue', shortNote: 'Tactile subtle pattern adding quiet depth to daytime cuffs.', src: pexelsUrl('32988535'), alt: 'Textured everyday metallic bangle duo sample reference' },
  { id: 'rj-bg-04', slug: 'festive-red-accent-bangles', name: 'Traditional Festive Bangle Set', referenceCode: 'RB-RJ-BG04', colorSummary: 'Warm metallic festive styling', shortNote: 'Classic everyday festive bangles ready for family gatherings.', src: pexelsUrl('38765152'), alt: 'Gold-toned traditional bangles displayed on red fabric sample reference' },
  { id: 'rj-bg-05', slug: 'minimal-oval-day-bangles', name: 'Minimal Oval Daily Bangles', referenceCode: 'RB-RJ-BG05', colorSummary: 'Soft polished gold finish', shortNote: 'Contoured everyday fit built for comfortable typing and travel.', src: pexelsUrl('39335345'), alt: 'Minimalist oval everyday bangle sample reference' },
  { id: 'rj-bg-06', slug: 'beaded-rim-regular-bangles', name: 'Beaded Rim Casual Bangles', referenceCode: 'RB-RJ-BG06', colorSummary: 'Warm champagne metallic tone', shortNote: 'Fine dotted edge bringing gentle rhythm to daily wrists.', src: pexelsUrl('28351286'), alt: 'Beaded rim regular gold-toned bangles sample reference' },
  { id: 'rj-bg-07', slug: 'open-slim-daily-bangles', name: 'Open Slim Everyday Bangle', referenceCode: 'RB-RJ-BG07', colorSummary: 'Soft matte gold finish', shortNote: 'Uncluttered open silhouette suited to modern cotton outfits.', src: pexelsUrl('38827895'), alt: 'Open slim everyday bangle sample reference' },
  { id: 'rj-bg-08', slug: 'saree-companion-bangle-stack', name: 'Saree Companion Bangle Stack', referenceCode: 'RB-RJ-BG08', colorSummary: 'Warm classic gold palette', shortNote: 'Balanced daily bangle stack paired cleanly with casual sarees.', src: pexelsUrl('40455511'), alt: 'Woman in red saree styled with classic gold-toned bangles sample reference' },
  { id: 'rj-bg-09', slug: 'hammered-soft-regular-bangles', name: 'Soft Hammered Daily Bangles', referenceCode: 'RB-RJ-BG09', colorSummary: 'Burnished soft gold finish', shortNote: 'Light hammered texture dispersing warm daylight cleanly.', src: pexelsUrl('30703873'), alt: 'Soft hammered everyday bangles sample reference' },
  { id: 'rj-bg-10', slug: 'classic-trio-everyday-bangles', name: 'Classic Trio Everyday Bangles', referenceCode: 'RB-RJ-BG10', colorSummary: 'Warm muted gold tone', shortNote: 'Timeless triple stack pairing poise with everyday durability.', src: pexelsUrl('36406040'), alt: 'Classic trio of everyday gold-toned bangles sample reference' },
];

const RJ_BRACELETS: DemoJewellerySpec[] = [
  { id: 'rj-bl-01', slug: 'fine-chain-daily-bracelet', name: 'Fine Chain Everyday Bracelet', referenceCode: 'RB-RJ-L01', colorSummary: 'Soft warm gold tone', shortNote: 'Airy chain silhouette designed for comfortable daily wear.', src: pexelsUrl('34549909'), alt: 'Fine chain everyday wrist bracelet sample reference', featured: true, newEdition: true },
  { id: 'rj-bl-02', slug: 'minimal-charm-wrist-bracelet', name: 'Minimal Charm Casual Bracelet', referenceCode: 'RB-RJ-L02', colorSummary: 'Champagne metallic hue', shortNote: 'Delicate dangling accent brightening casual office ensembles.', src: pexelsUrl('9649313'), alt: 'Minimal charm casual bracelet sample reference', featured: true },
  { id: 'rj-bl-03', slug: 'sleek-bar-everyday-bracelet', name: 'Sleek Bar Everyday Bracelet', referenceCode: 'RB-RJ-L03', colorSummary: 'Warm polished metallic finish', shortNote: 'Clean straight contour pairing effortlessly alongside watches.', src: pexelsUrl('38911669'), alt: 'Sleek bar everyday wrist bracelet sample reference' },
  { id: 'rj-bl-04', slug: 'twisted-rope-regular-bracelet', name: 'Soft Rope Daily Bracelet', referenceCode: 'RB-RJ-L04', colorSummary: 'Muted soft gold finish', shortNote: 'Fine twisted link chain with relaxed all-day drape.', src: pexelsUrl('28142817'), alt: 'Soft rope chain everyday bracelet sample reference' },
  { id: 'rj-bl-05', slug: 'beaded-accent-day-bracelet', name: 'Beaded Accent Day Bracelet', referenceCode: 'RB-RJ-L05', colorSummary: 'Ivory & soft gold palette', shortNote: 'Tiny spaced beads lending subtle texture to bare wrists.', src: pexelsUrl('24284277'), alt: 'Beaded accent everyday bracelet sample reference' },
  { id: 'rj-bl-06', slug: 'open-cuff-regular-bracelet', name: 'Slim Open Daily Cuff', referenceCode: 'RB-RJ-L06', colorSummary: 'Warm brushed gold tone', shortNote: 'Featherlight open cuff slipping easily onto everyday wrists.', src: pexelsUrl('36918694'), alt: 'Slim open everyday cuff bracelet sample reference' },
  { id: 'rj-bl-07', slug: 'petal-link-casual-bracelet', name: 'Petal Link Casual Bracelet', referenceCode: 'RB-RJ-L07', colorSummary: 'Soft champagne finish', shortNote: 'Feminine delicate links framing casual cuffs softly.', src: pexelsUrl('4400968'), alt: 'Delicate link casual bracelet sample reference' },
  { id: 'rj-bl-08', slug: 'double-strand-day-bracelet', name: 'Double-Strand Daily Bracelet', referenceCode: 'RB-RJ-L08', colorSummary: 'Warm soft gold hue', shortNote: 'Pre-layered slim double chain for instant everyday polish.', src: pexelsUrl('34549907'), alt: 'Double-strand everyday chain bracelet sample reference' },
  { id: 'rj-bl-09', slug: 'classic-clasp-regular-bracelet', name: 'Classic Clasp Day Bracelet', referenceCode: 'RB-RJ-L09', colorSummary: 'Polished muted metallic tone', shortNote: 'Uncluttered link silhouette built for frequent weekly styling.', src: pexelsUrl('8891956'), alt: 'Classic clasp everyday bracelet sample reference' },
  { id: 'rj-bl-10', slug: 'stacked-chain-casual-bracelet', name: 'Layered Chain Casual Bracelet', referenceCode: 'RB-RJ-L10', colorSummary: 'Warm sunlit gold finish', shortNote: 'Contemporary chain layering styled cleanly with daily rings.', src: pexelsUrl('8184250'), alt: 'Hands adorned with casual chain bracelets and rings sample reference' },
];

const RJ_RINGS: DemoJewellerySpec[] = [
  { id: 'rj-r-01', slug: 'minimal-stack-everyday-ring', name: 'Minimal Stack Everyday Ring', referenceCode: 'RB-RJ-R01', colorSummary: 'Soft warm gold tone', shortNote: 'Slim understated band designed for effortless daily stacking.', src: pexelsUrl('11378845'), alt: 'Minimal everyday stacking ring sample reference', featured: true, newEdition: true },
  { id: 'rj-r-02', slug: 'smooth-band-daily-ring', name: 'Smooth Band Daily Ring', referenceCode: 'RB-RJ-R02', colorSummary: 'Polished champagne hue', shortNote: 'Classic rounded everyday band built for quiet comfort.', src: pexelsUrl('37488824'), alt: 'Smooth polished everyday band ring sample reference', featured: true },
  { id: 'rj-r-03', slug: 'petite-stone-regular-ring', name: 'Petite Stone Daily Ring', referenceCode: 'RB-RJ-R03', colorSummary: 'Soft metallic with tiny accent', shortNote: 'Refined pinpoint sparkle suitable for casual and office looks.', src: pexelsUrl('8433597'), alt: 'Petite stone-accented everyday ring sample reference' },
  { id: 'rj-r-04', slug: 'twist-band-casual-ring', name: 'Braided Twist Casual Ring', referenceCode: 'RB-RJ-R04', colorSummary: 'Warm muted gold finish', shortNote: 'Subtle braided profile adding gentle detail without bulk.', src: pexelsUrl('13895021'), alt: 'Braided twist everyday ring sample reference' },
  { id: 'rj-r-05', slug: 'dainty-wave-daily-ring', name: 'Soft Wave Daily Ring', referenceCode: 'RB-RJ-R05', colorSummary: 'Soft sunlit gold finish', shortNote: 'Flowing minimal curve nesting neatly beside straight bands.', src: pexelsUrl('29624003'), alt: 'Soft wave everyday stacking ring sample reference' },
  { id: 'rj-r-06', slug: 'beaded-slim-regular-ring', name: 'Beaded Slim Regular Ring', referenceCode: 'RB-RJ-R06', colorSummary: 'Champagne metallic tone', shortNote: 'Fine dotted band ideal for creating custom everyday stacks.', src: pexelsUrl('9145395'), alt: 'Beaded slim everyday ring sample reference' },
  { id: 'rj-r-07', slug: 'oval-minimal-casual-ring', name: 'Minimal Oval Casual Ring', referenceCode: 'RB-RJ-R07', colorSummary: 'Warm polished gold hue', shortNote: 'Low-profile oval face suited to comfortable daily wear.', src: pexelsUrl('30206324'), alt: 'Minimal oval everyday ring sample reference' },
  { id: 'rj-r-08', slug: 'open-adjust-daily-ring', name: 'Open Cuff Everyday Ring', referenceCode: 'RB-RJ-R08', colorSummary: 'Muted brushed metallic finish', shortNote: 'Crisp modern open ring complementing minimalist palettes.', src: pexelsUrl('13524236'), alt: 'Open cuff everyday ring sample reference' },
  { id: 'rj-r-09', slug: 'stacked-duo-casual-rings', name: 'Stacked Minimal Ring Set', referenceCode: 'RB-RJ-R09', colorSummary: 'Warm soft gold tone', shortNote: 'Coordinated slim bands styled gracefully across daily outfits.', src: pexelsUrl('8183922'), alt: 'Hands wearing minimalist stacking rings and bracelets sample reference' },
  { id: 'rj-r-10', slug: 'delicate-bar-regular-ring', name: 'Delicate Flat-Top Daily Ring', referenceCode: 'RB-RJ-R10', colorSummary: 'Soft champagne finish', shortNote: 'Understated geometric band completing casual workwear cleanly.', src: pexelsUrl('30541187'), alt: 'Delicate flat-top everyday ring sample reference' },
];

const RJ_TIKKA: DemoJewellerySpec[] = [
  { id: 'rj-t-01', slug: 'lightweight-festive-maang-tikka', name: 'Lightweight Festive Maang Tikka', referenceCode: 'RB-RJ-T01', colorSummary: 'Warm antique gold hue', shortNote: 'Easy lightweight forehead accent suited to intimate functions.', src: pexelsUrl('2987879'), alt: 'Lightweight festive maang tikka portrait sample reference', featured: true, newEdition: true },
  { id: 'rj-t-02', slug: 'simple-drop-regular-tikka', name: 'Simple Drop Daywear Tikka', referenceCode: 'RB-RJ-T02', colorSummary: 'Soft champagne metallic finish', shortNote: 'Restrained drop motif framed for daytime mehendi and puja.', src: pexelsUrl('5824007'), alt: 'Simple drop maang tikka festive styling sample reference', featured: true },
  { id: 'rj-t-03', slug: 'petite-pearl-regular-tikka', name: 'Petite Pearl Accent Tikka', referenceCode: 'RB-RJ-T03', colorSummary: 'Ivory pearl & soft gold tone', shortNote: 'Delicate light-catching accent paired with printed kurta sets.', src: pexelsUrl('8751528'), alt: 'Petite pearl accent maang tikka sample reference' },
  { id: 'rj-t-04', slug: 'floral-mini-festive-tikka', name: 'Floral Mini Festive Tikka', referenceCode: 'RB-RJ-T04', colorSummary: 'Muted warm metallic hue', shortNote: 'Compact botanical disc designed for understated elegance.', src: pexelsUrl('13042447'), alt: 'Floral miniature festive maang tikka sample reference' },
  { id: 'rj-t-05', slug: 'classic-disc-regular-tikka', name: 'Classic Disc Maang Tikka', referenceCode: 'RB-RJ-T05', colorSummary: 'Warm soft gold finish', shortNote: 'Clean traditional disc bringing heritage warmth without weight.', src: pexelsUrl('37485302'), alt: 'Classic disc festive maang tikka sample reference' },
  { id: 'rj-t-06', slug: 'mehendi-light-maang-tikka', name: 'Mehendi Light Maang Tikka', referenceCode: 'RB-RJ-T06', colorSummary: 'Soft sunlit gold tone', shortNote: 'Playful compact tikka built for comfortable outdoor dancing.', src: pexelsUrl('7509916'), alt: 'Lightweight mehendi maang tikka styling sample reference' },
  { id: 'rj-t-07', slug: 'grace-chain-regular-tikka', name: 'Grace Chain Festive Tikka', referenceCode: 'RB-RJ-T07', colorSummary: 'Champagne metallic finish', shortNote: 'Fine centre chain ending in a softly gleaming miniature drop.', src: pexelsUrl('7686375'), alt: 'Grace chain festive maang tikka sample reference' },
  { id: 'rj-t-08', slug: 'pastel-occasion-mini-tikka', name: 'Pastel Occasion Mini Tikka', referenceCode: 'RB-RJ-T08', colorSummary: 'Soft warm gold & ivory hues', shortNote: 'Gentle companion for pastel cotton sarees and daywear suits.', src: pexelsUrl('9317095'), alt: 'Pastel occasion mini maang tikka portrait sample reference' },
  { id: 'rj-t-09', slug: 'charm-border-regular-tikka', name: 'Charm Border Maang Tikka', referenceCode: 'RB-RJ-T09', colorSummary: 'Antique warm metallic tone', shortNote: 'Delicate beaded rim framing smaller festive portraits.', src: pexelsUrl('7694735'), alt: 'Charm border festive maang tikka sample reference' },
  { id: 'rj-t-10', slug: 'henna-day-accent-tikka', name: 'Celebration Accent Maang Tikka', referenceCode: 'RB-RJ-T10', colorSummary: 'Warm classic gold palette', shortNote: 'Easy festive ornament matching classic henna-day wristwear.', src: pexelsUrl('39405861'), alt: 'Traditional festive hands and jewellery accent styling sample reference' },
];

const RJ_EVERYDAY: DemoJewellerySpec[] = [
  { id: 'rj-ev-01', slug: 'daily-capsule-gold-set', name: 'Daily Capsule Accent Set', referenceCode: 'RB-RJ-EV01', colorSummary: 'Warm minimal gold tone', shortNote: 'Curated everyday essentials suited to work and weekend wear.', src: pexelsUrl('21787515'), alt: 'Everyday minimalist jewellery capsule sample reference', featured: true, newEdition: true },
  { id: 'rj-ev-02', slug: 'morning-minimal-stud-chain', name: 'Morning Minimalist Styling Pair', referenceCode: 'RB-RJ-EV02', colorSummary: 'Soft champagne metallic hue', shortNote: 'Clean featherlight pairing made to stay on comfortably all day.', src: pexelsUrl('9968473'), alt: 'Morning minimalist everyday jewellery sample reference', featured: true },
  { id: 'rj-ev-03', slug: 'linen-companion-daily-piece', name: 'Linen Companion Daily Piece', referenceCode: 'RB-RJ-EV03', colorSummary: 'Neutral warm metallic tone', shortNote: 'Quiet everyday finish balancing cotton and linen silhouettes.', src: pexelsUrl('9431869'), alt: 'Minimal everyday jewellery paired with neutral fabric sample reference' },
  { id: 'rj-ev-04', slug: 'petite-glow-everyday-accent', name: 'Petite Glow Everyday Accent', referenceCode: 'RB-RJ-EV04', colorSummary: 'Soft sunlit gold finish', shortNote: 'Subtle sheen tailored for effortless daily styling.', src: pexelsUrl('7233834'), alt: 'Petite everyday glowing jewellery accent sample reference' },
  { id: 'rj-ev-05', slug: 'casual-trio-daily-jewellery', name: 'Casual Trio Daily Essentials', referenceCode: 'RB-RJ-EV05', colorSummary: 'Warm muted metallic palette', shortNote: 'Balanced layering direction for casual brunches and travel.', src: pexelsUrl('8145828'), alt: 'Casual everyday jewellery essentials flatlay sample reference' },
  { id: 'rj-ev-06', slug: 'atelier-daily-minimal-edit', name: 'Atelier Daily Minimal Accent', referenceCode: 'RB-RJ-EV06', colorSummary: 'Soft brushed gold finish', shortNote: 'Understated versatile accent complementing printed dresses.', src: pexelsUrl('10754521'), alt: 'Minimal everyday jewellery editorial sample reference' },
  { id: 'rj-ev-07', slug: 'simple-grace-workday-piece', name: 'Simple Grace Workday Accent', referenceCode: 'RB-RJ-EV07', colorSummary: 'Muted champagne metallic tone', shortNote: 'Refined minimal proportions suitable for office dress codes.', src: pexelsUrl('9888084'), alt: 'Simple workday minimalist jewellery sample reference' },
  { id: 'rj-ev-08', slug: 'delicate-hand-minimal-edit', name: 'Delicate Hand Minimal Styling', referenceCode: 'RB-RJ-EV08', colorSummary: 'Warm soft gold tone', shortNote: 'Airy everyday hand styling pairing slim pieces effortlessly.', src: pexelsUrl('38720332'), alt: 'Hand posing with delicate minimalist everyday jewellery sample reference' },
  { id: 'rj-ev-09', slug: 'weekend-ease-everyday-set', name: 'Weekend Ease Everyday Accent', referenceCode: 'RB-RJ-EV09', colorSummary: 'Neutral warm metallic tone', shortNote: 'Relaxed low-profile pieces ready for coffee runs and errands.', src: pexelsUrl('6168342'), alt: 'Weekend minimalist everyday jewellery sample reference' },
  { id: 'rj-ev-10', slug: 'timeless-daily-essential', name: 'Timeless Daily Jewellery Edit', referenceCode: 'RB-RJ-EV10', colorSummary: 'Soft polished gold tone', shortNote: 'Clean foundational piece grounding everyday capsule wardrobes.', src: pexelsUrl('9430992'), alt: 'Timeless minimal everyday jewellery edit sample reference' },
];

export const JEWELLERY_DEMO_ITEMS: CreationItem[] = [
  // Premium Jewellery (80)
  ...PJ_NECKLACES.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'premium-necklaces',
      subcategoryLabel: 'Premium Necklaces',
      priceTier: 'statement',
      occasions: ['wedding-guest', 'reception', 'bridal', 'festive'],
      components: ['Necklace (sample demo)'],
    }),
  ),
  ...PJ_EARRINGS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'designer-earrings',
      subcategoryLabel: 'Designer Earrings',
      priceTier: 'elevated',
      occasions: ['sangeet', 'reception', 'wedding-guest', 'festive'],
      components: ['Pair of Earrings (sample demo)'],
    }),
  ),
  ...PJ_JHUMKAS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'premium-jhumkas',
      subcategoryLabel: 'Premium Jhumkas',
      priceTier: 'elevated',
      occasions: ['festive', 'mehendi', 'sangeet', 'wedding-guest'],
      components: ['Pair of Jhumkas (sample demo)'],
    }),
  ),
  ...PJ_BRIDAL.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'bridal-jewellery',
      subcategoryLabel: 'Bridal Jewellery',
      priceTier: 'statement',
      occasions: ['bridal', 'reception', 'special-celebrations'],
      components: ['Bridal Jewellery Suite (components confirmed per SKU)'],
    }),
  ),
  ...PJ_BANGLES.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'premium-bangles',
      subcategoryLabel: 'Premium Bangles',
      priceTier: 'elevated',
      occasions: ['bridal', 'festive', 'sangeet', 'wedding-guest'],
      components: ['Bangle Set (count confirmed per SKU)'],
    }),
  ),
  ...PJ_RINGS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'statement-rings',
      subcategoryLabel: 'Statement Rings',
      priceTier: 'elevated',
      occasions: ['reception', 'sangeet', 'special-celebrations'],
      components: ['Single Statement Ring (size confirmed per SKU)'],
    }),
  ),
  ...PJ_TIKKA.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'premium-maang-tikka',
      subcategoryLabel: 'Maang Tikka',
      priceTier: 'statement',
      occasions: ['bridal', 'mehendi', 'sangeet', 'wedding-guest'],
      components: ['Maang Tikka (sample demo)'],
    }),
  ),
  ...PJ_BRACELETS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'signature',
      subcategory: 'luxury-bracelets',
      subcategoryLabel: 'Luxury Bracelets',
      priceTier: 'elevated',
      occasions: ['reception', 'sangeet', 'special-celebrations', 'festive'],
      components: ['Single Bracelet (clasp size confirmed per SKU)'],
    }),
  ),

  // Regular Jewellery (80)
  ...RJ_NECKLACES.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-necklaces',
      subcategoryLabel: 'Necklaces',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual', 'festive'],
      components: ['Necklace (sample demo)'],
    }),
  ),
  ...RJ_EARRINGS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-earrings',
      subcategoryLabel: 'Earrings',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual', 'festive'],
      components: ['Pair of Earrings (sample demo)'],
    }),
  ),
  ...RJ_JHUMKAS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-jhumkas',
      subcategoryLabel: 'Jhumkas',
      priceTier: 'accessible',
      occasions: ['everyday', 'festive', 'mehendi'],
      components: ['Pair of Jhumkas (sample demo)'],
    }),
  ),
  ...RJ_BANGLES.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-bangles',
      subcategoryLabel: 'Bangles',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual', 'festive'],
      components: ['Bangle Set (count confirmed per SKU)'],
    }),
  ),
  ...RJ_BRACELETS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-bracelets',
      subcategoryLabel: 'Bracelets',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual', 'special-celebrations'],
      components: ['Single Bracelet (sample demo)'],
    }),
  ),
  ...RJ_RINGS.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-rings',
      subcategoryLabel: 'Rings',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual'],
      components: ['Ring (size confirmed per SKU)'],
    }),
  ),
  ...RJ_TIKKA.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'regular-maang-tikka',
      subcategoryLabel: 'Maang Tikka',
      priceTier: 'accessible',
      occasions: ['festive', 'mehendi', 'wedding-guest'],
      components: ['Maang Tikka (sample demo)'],
    }),
  ),
  ...RJ_EVERYDAY.map((s) =>
    buildJewelleryDemoItem(s, {
      division: 'everyday',
      subcategory: 'everyday-jewellery',
      subcategoryLabel: 'Everyday Jewellery',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual'],
      components: ['Everyday Jewellery Piece (sample demo)'],
    }),
  ),
];
