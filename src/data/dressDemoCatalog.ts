import type { CreationItem, DressLengthSlug, GarmentSize, OccasionSlug, PriceTier } from './catalog';

const DEFAULT_SIZES: GarmentSize[] = ['Small', 'Medium', 'Large'];

function pexelsUrl(id: string): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=720`;
}

interface DemoDressSpec {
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

function buildDressItem(
  spec: DemoDressSpec,
  meta: {
    division: 'everyday' | 'signature';
    subcategory: 'printed-dresses' | 'premium-dresses';
    dressLength: DressLengthSlug;
    priceTier: PriceTier;
    occasions: OccasionSlug[];
    lengthLabel: string;
  },
): CreationItem {
  const isPremium = meta.division === 'signature';
  return {
    id: spec.id,
    slug: spec.slug,
    name: spec.name,
    referenceCode: spec.referenceCode,
    department: 'clothing',
    division: meta.division,
    collection: 'suits',
    subcategory: meta.subcategory,
    dressLength: meta.dressLength,
    occasions: meta.occasions,
    priceTier: meta.priceTier,
    featured: Boolean(spec.featured),
    newEdition: Boolean(spec.newEdition),
    colorSummary: spec.colorSummary,
    shortNote: spec.shortNote,
    description: isPremium
      ? `Sample demo design for ${meta.lengthLabel} inside our exclusive Premium Dresses department. Licensed reference photography (Pexels / studio study) — replace with authentic RUHA BOUTIQUE inventory and verified specs through the Admin Panel before live selling.`
      : `Sample demo design for ${meta.lengthLabel} inside our Regular Printed Dresses department. Licensed reference photography (Pexels / studio study) — replace with authentic RUHA BOUTIQUE inventory and verified specs through the Admin Panel before live selling.`,
    craftsmanshipNote: isPremium
      ? 'Sample demo placeholder — embroidery, embellishment method, lining, and final tailoring confirmed only on verified inventory.'
      : 'Sample demo placeholder — print process, textile weave, and exact measurements confirmed only on verified inventory.',
    fabricStatus: 'Sample demo entry — exact fabric composition to be supplied via Admin before launch.',
    embroideryStatus: isPremium
      ? 'Sample demo entry — final hand-embroidery or embellishment details confirmed per live SKU.'
      : 'Sample demo entry — print and finishing details confirmed per live SKU.',
    availabilityStatus:
      'Sample Demo Catalogue — NOT purchasable stock. Replace with verified RUHA BOUTIQUE inventory via Admin.',
    priceStatus: 'Sample demo — pricing confirmed on enquiry',
    badgeLabel: 'Sample Demo',
    sizes: DEFAULT_SIZES,
    images: [
      {
        src: spec.src,
        alt: spec.alt,
        caption: spec.src.startsWith('/images/')
          ? `Studio sample preview — ${meta.lengthLabel}`
          : 'Licensed Pexels sample demo photo — replace with authentic RUHA inventory',
      },
    ],
    isPlaceholderPreview: true,
  };
}

// =========================================================================
// REGULAR — PRINTED DRESSES (4 Lengths × 10 Distinct Designs = 40 Demo SKUs)
// Strictly `division: 'everyday'`, `subcategory: 'printed-dresses'`
// =========================================================================

const REG_SHORT: DemoDressSpec[] = [
  { id: 'pd-s-01', slug: 'monochrome-belted-short-printed-dress', name: 'Monochrome Belted Short Printed Dress', referenceCode: 'RB-PD-S01', colorSummary: 'Ivory & black botanical print', shortNote: 'Above-the-knee flared cotton dress with matching waist tie belt.', src: '/images/dress-printed-short.jpg', alt: 'Woman wearing a black-and-white botanical printed short flared dress with waist belt', featured: true, newEdition: true },
  { id: 'pd-s-02', slug: 'nocturne-bloom-mini-printed-dress', name: 'Nocturne Bloom Short Printed Dress', referenceCode: 'RB-PD-S02', colorSummary: 'Black base with floral print', shortNote: 'Crisp studio short floral silhouette designed for effortless daywear.', src: pexelsUrl('31894851'), alt: 'Young woman in a black floral short dress against bright white background', featured: true, newEdition: true },
  { id: 'pd-s-03', slug: 'garden-flare-studio-short-dress', name: 'Garden Flare Short Printed Dress', referenceCode: 'RB-PD-S03', colorSummary: 'Soft floral motif palette', shortNote: 'Tailored everyday short floral dress with easy flared movement.', src: pexelsUrl('15258742'), alt: 'Woman posing in studio wearing a floral short dress', newEdition: true },
  { id: 'pd-s-04', slug: 'coastal-meadow-short-floral-dress', name: 'Coastal Meadow Short Printed Dress', referenceCode: 'RB-PD-S04', colorSummary: 'Breezy coastal floral print', shortNote: 'Relaxed daytime short floral dress suited to warm-weather outings.', src: pexelsUrl('730543'), alt: 'Young woman in a floral short dress by the sea and mountains' },
  { id: 'pd-s-05', slug: 'sunlit-petal-day-short-dress', name: 'Sunlit Petal Short Day Dress', referenceCode: 'RB-PD-S05', colorSummary: 'Warm floral print tone', shortNote: 'Easy-wearing short floral dress styled for weekend afternoons.', src: pexelsUrl('5177150'), alt: 'Young woman outdoors in a printed floral short dress' },
  { id: 'pd-s-06', slug: 'city-botanical-short-wrap-dress', name: 'City Botanical Short Printed Dress', referenceCode: 'RB-PD-S06', colorSummary: 'Contemporary botanical print', shortNote: 'Chic urban short printed silhouette with breezy comfort.', src: pexelsUrl('25053788'), alt: 'Young woman in sunglasses and floral short dress in urban setting' },
  { id: 'pd-s-07', slug: 'meadow-breeze-relaxed-short-dress', name: 'Meadow Breeze Short Printed Dress', referenceCode: 'RB-PD-S07', colorSummary: 'Airy soft daytime print', shortNote: 'Casual printed short dress ideal for travel and relaxed gatherings.', src: pexelsUrl('8849257'), alt: 'Young woman wearing a casual floral dress in a bright tent' },
  { id: 'pd-s-08', slug: 'tropical-canopy-short-printed-dress', name: 'Tropical Canopy Short Printed Dress', referenceCode: 'RB-PD-S08', colorSummary: 'Vibrant botanical tropical print', shortNote: 'Statement printed short dress bringing fresh daytime energy.', src: pexelsUrl('31623433'), alt: 'Fashion portrait of model wearing a tropical printed short dress' },
  { id: 'pd-s-09', slug: 'vintage-blossom-short-day-dress', name: 'Vintage Blossom Short Printed Dress', referenceCode: 'RB-PD-S09', colorSummary: 'Classic ditsy floral print', shortNote: 'Playful short floral dress styled seamlessly with boots or flats.', src: pexelsUrl('13203196'), alt: 'Young woman wearing a floral short dress against an urban wall' },
  { id: 'pd-s-10', slug: 'courtyard-flora-black-short-dress', name: 'Courtyard Flora Short Printed Dress', referenceCode: 'RB-PD-S10', colorSummary: 'Deep black with soft floral motif', shortNote: 'Refined dark-ground short printed dress for daytime to evening.', src: pexelsUrl('13186779'), alt: 'Young woman in a black floral dress beside an ornate gate' },
];

const REG_KNEE: DemoDressSpec[] = [
  { id: 'pd-k-01', slug: 'monochrome-belted-knee-length-printed-dress', name: 'Monochrome Belted Knee-Length Dress', referenceCode: 'RB-PD-K01', colorSummary: 'Ivory & black botanical print', shortNote: 'Knee-grazing flared printed dress tailored with a tie waist belt.', src: '/images/dress-printed-knee.jpg', alt: 'Woman wearing a black-and-white botanical printed knee-length flared dress', featured: true, newEdition: true },
  { id: 'pd-k-02', slug: 'alpine-blossom-knee-length-dress', name: 'Alpine Blossom Knee-Length Dress', referenceCode: 'RB-PD-K02', colorSummary: 'Bright meadow floral print', shortNote: 'Easy breezy knee-length floral dress made for scenic daywear.', src: pexelsUrl('29277214'), alt: 'Young woman in a floral knee-length dress with mountains behind', featured: true },
  { id: 'pd-k-03', slug: 'veranda-floral-knee-length-dress', name: 'Veranda Floral Knee-Length Dress', referenceCode: 'RB-PD-K03', colorSummary: 'Soft heritage floral print', shortNote: 'Graceful knee-length printed dress with subtle flattering drape.', src: pexelsUrl('26835798'), alt: 'Young woman in a floral dress by a decorative doorway' },
  { id: 'pd-k-04', slug: 'rose-garden-printed-knee-dress', name: 'Rose Garden Knee-Length Dress', referenceCode: 'RB-PD-K04', colorSummary: 'Romantic rose floral palette', shortNote: 'Delicate printed knee-length silhouette suited to intimate brunches.', src: pexelsUrl('13960412'), alt: 'Young woman in a floral dress holding roses outdoors' },
  { id: 'pd-k-05', slug: 'midnight-petal-knee-length-dress', name: 'Midnight Petal Knee-Length Dress', referenceCode: 'RB-PD-K05', colorSummary: 'Dark-ground contrasting floral', shortNote: 'Clean knee-length floral dress balancing structure and softness.', src: pexelsUrl('17290312'), alt: 'Woman smiling in a floral dress against a dark backdrop' },
  { id: 'pd-k-06', slug: 'cedar-walk-knee-length-floral-dress', name: 'Cedar Walk Knee-Length Dress', referenceCode: 'RB-PD-K06', colorSummary: 'Warm earthy floral tones', shortNote: 'Versatile knee-length printed dress with airy skirt sweep.', src: pexelsUrl('38808677'), alt: 'Woman in a floral dress on outdoor wooden stairs' },
  { id: 'pd-k-07', slug: 'summer-field-knee-length-dress', name: 'Summer Field Knee-Length Dress', referenceCode: 'RB-PD-K07', colorSummary: 'Sunlit natural floral print', shortNote: 'Soft breathable knee-length print created for relaxed weekends.', src: pexelsUrl('12002421'), alt: 'Woman in a floral dress standing peacefully in a sunny field' },
  { id: 'pd-k-08', slug: 'daylight-sprig-knee-length-dress', name: 'Daylight Sprig Knee-Length Dress', referenceCode: 'RB-PD-K08', colorSummary: 'Crisp sunlit botanical print', shortNote: 'Effortless knee-length floral dress ideal for daily wear.', src: pexelsUrl('35501782'), alt: 'Woman in a floral dress posing outdoors on a sunny day' },
  { id: 'pd-k-09', slug: 'picnic-vine-knee-length-dress', name: 'Picnic Vine Knee-Length Dress', referenceCode: 'RB-PD-K09', colorSummary: 'Classic botanical summer print', shortNote: 'Charming knee-length everyday print framed for relaxed occasions.', src: pexelsUrl('4589213'), alt: 'Woman in a floral dress and straw hat on rustic wooden steps' },
  { id: 'pd-k-10', slug: 'mosaic-wall-printed-knee-dress', name: 'Mosaic Bloom Knee-Length Dress', referenceCode: 'RB-PD-K10', colorSummary: 'Playful contemporary floral', shortNote: 'Expressive printed knee-length silhouette for casual city dressing.', src: pexelsUrl('12181888'), alt: 'Woman in a floral dress outdoors beside a patterned wall' },
];

const REG_MIDI: DemoDressSpec[] = [
  { id: 'pd-m-01', slug: 'monochrome-belted-midi-printed-dress', name: 'Monochrome Belted Midi Printed Dress', referenceCode: 'RB-PD-M01', colorSummary: 'Ivory & black botanical print', shortNote: 'Mid-calf flared printed dress with three-quarter sleeves and tie belt.', src: '/images/dress-printed-midi.jpg', alt: 'Woman wearing a black-and-white botanical printed midi flared dress', featured: true, newEdition: true },
  { id: 'pd-m-02', slug: 'spring-boulevard-patterned-midi', name: 'Spring Boulevard Patterned Midi', referenceCode: 'RB-PD-M02', colorSummary: 'Lively spring geometric print', shortNote: 'Polished mid-calf patterned midi suited to daytime city plans.', src: pexelsUrl('17901631'), alt: 'Woman in a patterned midi dress leaning against a kiosk in spring', featured: true },
  { id: 'pd-m-03', slug: 'botanica-lounge-floral-midi-dress', name: 'Botanica Lounge Floral Midi Dress', referenceCode: 'RB-PD-M03', colorSummary: 'Fresh garden floral palette', shortNote: 'Soft flowing midi dress designed for comfortable all-day elegance.', src: pexelsUrl('38224149'), alt: 'Young woman in a floral midi dress outdoors in nature' },
  { id: 'pd-m-04', slug: 'avenue-stroll-floral-midi-dress', name: 'Avenue Stroll Floral Midi Dress', referenceCode: 'RB-PD-M04', colorSummary: 'Everyday street-style floral', shortNote: 'Breezy mid-calf floral silhouette cut for easy movement.', src: pexelsUrl('7369454'), alt: 'Stylish woman in a floral midi dress walking on a city street' },
  { id: 'pd-m-05', slug: 'obsidian-floral-studio-midi-dress', name: 'Obsidian Floral Studio Midi Dress', referenceCode: 'RB-PD-M05', colorSummary: 'Classic black floral print', shortNote: 'Smart studio-ready midi dress transitioning from office to dinner.', src: pexelsUrl('15651144'), alt: 'Woman in a black floral midi dress posing in studio' },
  { id: 'pd-m-06', slug: 'monsoon-polka-printed-midi-dress', name: 'Classic Polka Printed Midi Dress', referenceCode: 'RB-PD-M06', colorSummary: 'Timeless polka dot motif', shortNote: 'Retro-inspired printed midi dress with crisp modern proportions.', src: pexelsUrl('25945183'), alt: 'Young woman in a polka dot midi dress outdoors' },
  { id: 'pd-m-07', slug: 'willow-park-floral-midi-dress', name: 'Willow Park Floral Midi Dress', referenceCode: 'RB-PD-M07', colorSummary: 'Serene pastel botanical print', shortNote: 'Lightweight printed midi silhouette with graceful flowing skirt.', src: pexelsUrl('9942386'), alt: 'Woman in a floral midi dress standing in a scenic park' },
  { id: 'pd-m-08', slug: 'parasol-bloom-floral-midi-dress', name: 'Parasol Bloom Floral Midi Dress', referenceCode: 'RB-PD-M08', colorSummary: 'Soft romantic floral print', shortNote: 'Poised garden midi dress pairing classic print with airy comfort.', src: pexelsUrl('18589822'), alt: 'Young woman in a floral dress posing with a paper parasol in a park' },
  { id: 'pd-m-09', slug: 'apricot-terrace-floral-midi-dress', name: 'Apricot Terrace Floral Midi Dress', referenceCode: 'RB-PD-M09', colorSummary: 'Warm sunlit peach floral', shortNote: 'Bright mid-calf floral dress framed for daytime celebrations.', src: pexelsUrl('15582472'), alt: 'Woman posing in a floral midi dress against a peach wall' },
  { id: 'pd-m-10', slug: 'chevron-edit-printed-midi-dress', name: 'Chevron Edit Printed Midi Dress', referenceCode: 'RB-PD-M10', colorSummary: 'Bold contemporary zigzag print', shortNote: 'Modern graphic printed midi dress offering crisp visual structure.', src: pexelsUrl('30755020'), alt: 'Fashionable woman in a zigzag printed midi dress against red doorway' },
];

const REG_LONG: DemoDressSpec[] = [
  { id: 'pd-l-01', slug: 'monochrome-belted-long-printed-dress', name: 'Monochrome Belted Long Printed Dress', referenceCode: 'RB-PD-L01', colorSummary: 'Ivory & black botanical print', shortNote: 'Flared ankle-length printed long dress finished with tie waist belt.', src: '/images/cat-printed-maxi-dress.jpg', alt: 'Woman wearing a black-and-white botanical printed flared ankle-length long dress with waist belt', featured: true, newEdition: true },
  { id: 'pd-l-02', slug: 'blush-veil-floral-long-dress', name: 'Blush Meadow Long Floral Dress', referenceCode: 'RB-PD-L02', colorSummary: 'Muted blush & neutral floral', shortNote: 'Modest full-length printed floral dress in calm everyday tones.', src: pexelsUrl('34225147'), alt: 'Side profile of woman in a floral long dress against a neutral backdrop', featured: true },
  { id: 'pd-l-03', slug: 'ivory-grace-floral-maxi-dress', name: 'Ivory Grace Long Floral Dress', referenceCode: 'RB-PD-L03', colorSummary: 'Soft ivory botanical motif', shortNote: 'Graceful floor-skimming printed maxi dress for daytime wear.', src: pexelsUrl('27081782'), alt: 'Young woman wearing a floral maxi dress indoors' },
  { id: 'pd-l-04', slug: 'rose-aura-printed-maxi-dress', name: 'Rose Aura Long Printed Dress', referenceCode: 'RB-PD-L04', colorSummary: 'Warm rose floral print', shortNote: 'Romantic full-length floral silhouette with soft feminine drape.', src: pexelsUrl('30882407'), alt: 'Woman in a floral maxi dress posing against a soft pink background' },
  { id: 'pd-l-05', slug: 'horizon-floral-long-sundress', name: 'Horizon Floral Long Sundress', referenceCode: 'RB-PD-L05', colorSummary: 'Muted breezy coastal print', shortNote: 'Flowing full-length printed maxi suited to holidays and weekends.', src: pexelsUrl('4614881'), alt: 'Full body of woman in a floral maxi sundress near the sea' },
  { id: 'pd-l-06', slug: 'azure-porcelain-floral-maxi-dress', name: 'Azure Porcelain Long Floral Dress', referenceCode: 'RB-PD-L06', colorSummary: 'Blue & ivory botanical print', shortNote: 'Crisp blue-toned full-length printed dress with classic appeal.', src: pexelsUrl('16934425'), alt: 'Woman in a blue floral maxi dress beside a white door' },
  { id: 'pd-l-07', slug: 'morning-cafe-floral-maxi-dress', name: 'Morning Cafe Long Floral Dress', referenceCode: 'RB-PD-L07', colorSummary: 'Warm understated floral print', shortNote: 'Comfortable modest maxi dress crafted for effortless daily ease.', src: pexelsUrl('8525706'), alt: 'Woman in a floral maxi dress seated indoors by a bright window' },
  { id: 'pd-l-08', slug: 'zen-garden-printed-maxi-dress', name: 'Zen Garden Long Printed Dress', referenceCode: 'RB-PD-L08', colorSummary: 'Tranquil botanical green print', shortNote: 'Sweeping ankle-length floral dress inspired by serene garden prints.', src: pexelsUrl('10463512'), alt: 'Young woman in a maxi floral dress in a garden setting' },
  { id: 'pd-l-09', slug: 'skyline-floral-long-dress', name: 'Gallery Print Long Floral Dress', referenceCode: 'RB-PD-L09', colorSummary: 'Contemporary airy floral motif', shortNote: 'Fluid full-length printed dress styled for daytime city outings.', src: pexelsUrl('19247716'), alt: 'Woman in a floral long dress near modern architecture' },
  { id: 'pd-l-10', slug: 'sky-blue-botanical-maxi-dress', name: 'Sky Botanical Long Printed Dress', referenceCode: 'RB-PD-L10', colorSummary: 'Light blue & soft floral print', shortNote: 'Easy-wearing full-length botanical dress with graceful movement.', src: pexelsUrl('38563286'), alt: 'Woman in a light blue floral maxi dress standing indoors' },
];

// =========================================================================
// PREMIUM — PREMIUM DRESSES (4 Lengths × 10 Distinct Designs = 40 Demo SKUs)
// Strictly `division: 'signature'`, `subcategory: 'premium-dresses'`
// =========================================================================

const PREM_SHORT: DemoDressSpec[] = [
  { id: 'pmd-s-01', slug: 'champagne-embroidered-short-cocktail-dress', name: 'Champagne Embroidered Short Cocktail Dress', referenceCode: 'RB-PMD-S01', colorSummary: 'Champagne ivory with gold threadwork', shortNote: 'Hand-embroidered above-the-knee cocktail silhouette for evening events.', src: '/images/dress-premium-short.jpg', alt: 'Indian woman wearing a luxurious short hand-embroidered champagne ivory cocktail dress', featured: true, newEdition: true },
  { id: 'pmd-s-02', slug: 'onyx-shimmer-short-cocktail-dress', name: 'Onyx Shimmer Short Cocktail Dress', referenceCode: 'RB-PMD-S02', colorSummary: 'Sparkling midnight black', shortNote: 'Glamorous embellished short dress designed for evening celebrations.', src: pexelsUrl('24860964'), alt: 'Young woman in a sparkling black cocktail dress indoors', featured: true, newEdition: true },
  { id: 'pmd-s-03', slug: 'rose-quartz-evening-cocktail-dress', name: 'Rose Quartz Short Party Dress', referenceCode: 'RB-PMD-S03', colorSummary: 'Soft evening rose pink', shortNote: 'Refined party-ready short silhouette with understated sheen.', src: pexelsUrl('29650437'), alt: 'Woman in pink cocktail dress holding a drink in moody lighting', newEdition: true },
  { id: 'pmd-s-04', slug: 'soiree-trio-embellished-short-dress', name: 'Soiree Edit Short Designer Dress', referenceCode: 'RB-PMD-S04', colorSummary: 'Warm champagne & metallic tones', shortNote: 'Occasion short dress tailored for festive evening gatherings.', src: pexelsUrl('3394229'), alt: 'Friends in glamorous cocktail dresses at a festive indoor gathering' },
  { id: 'pmd-s-05', slug: 'gilded-petal-sequin-short-dress', name: 'Gilded Petal Sequin Short Dress', referenceCode: 'RB-PMD-S05', colorSummary: 'Luminous metallic sequin finish', shortNote: 'Celebration-ready sequin short dress catching soft ambient light.', src: pexelsUrl('5713305'), alt: 'Woman in a sequin dress holding a bouquet for celebrations' },
  { id: 'pmd-s-06', slug: 'velvet-noir-short-evening-dress', name: 'Atelier Noir Short Evening Dress', referenceCode: 'RB-PMD-S06', colorSummary: 'Classic deep black', shortNote: 'Architectural short cocktail dress finished with crisp minimal polish.', src: pexelsUrl('15458950'), alt: 'Woman in a stylish black cocktail dress against a clean backdrop' },
  { id: 'pmd-s-07', slug: 'lumiere-chic-short-party-dress', name: 'Lumiere Chic Short Cocktail Dress', referenceCode: 'RB-PMD-S07', colorSummary: 'Soft metallic party tone', shortNote: 'Sculpted short designer dress for upscale dinners and cocktail nights.', src: pexelsUrl('32746353'), alt: 'Chic portrait of a woman in a stylish cocktail dress' },
  { id: 'pmd-s-08', slug: 'salon-glamour-short-occasion-dress', name: 'Salon Glamour Short Occasion Dress', referenceCode: 'RB-PMD-S08', colorSummary: 'Rich neutral & evening shimmer', shortNote: 'Contemporary short evening silhouette curated for modern events.', src: pexelsUrl('11189018'), alt: 'Stylish women posing indoors in modern evening dresses' },
  { id: 'pmd-s-09', slug: 'amber-lounge-sequin-short-dress', name: 'Amber Lounge Sequin Short Dress', referenceCode: 'RB-PMD-S09', colorSummary: 'Warm glistening sequin tone', shortNote: 'Upscale restaurant-to-soiree sequin short cocktail dress.', src: pexelsUrl('36613637'), alt: 'Fashionable woman in a sequined dress holding a cocktail' },
  { id: 'pmd-s-10', slug: 'blush-prism-sequin-short-dress', name: 'Blush Prism Sequin Short Dress', referenceCode: 'RB-PMD-S10', colorSummary: 'Blush pink sequin sheen', shortNote: 'Playful yet refined embellished short dress for festive nights.', src: pexelsUrl('34961621'), alt: 'Woman in pink sequin cocktail dress indoors' },
];

const PREM_KNEE: DemoDressSpec[] = [
  { id: 'pmd-k-01', slug: 'antique-gold-embellished-knee-dress', name: 'Antique Gold Embellished Knee Dress', referenceCode: 'RB-PMD-K01', colorSummary: 'Warm antique gold & champagne', shortNote: 'Structured embellished knee-length designer dress for celebrations.', src: '/images/dress-premium-knee.jpg', alt: 'Indian woman wearing an embellished antique gold knee-length designer party dress', featured: true, newEdition: true },
  { id: 'pmd-k-02', slug: 'prismatic-sequin-knee-party-dress', name: 'Prismatic Sequin Knee-Length Dress', referenceCode: 'RB-PMD-K02', colorSummary: 'Vibrant reflective sequin finish', shortNote: 'Statement knee-length sequin dress created for party evenings.', src: pexelsUrl('16550502'), alt: 'Vibrant sequin fashion portrait highlighting glamour', featured: true },
  { id: 'pmd-k-03', slug: 'mirrorlight-sequin-knee-dress', name: 'Mirrorlight Sequin Knee Dress', referenceCode: 'RB-PMD-K03', colorSummary: 'Luminous silver-champagne sheen', shortNote: 'Dazzling embellished party dress tuned for dramatic evening light.', src: pexelsUrl('16550501'), alt: 'Woman posing in a sparkling sequin dress against reflective backdrop' },
  { id: 'pmd-k-04', slug: 'confetti-luster-knee-length-dress', name: 'Confetti Luster Knee-Length Dress', referenceCode: 'RB-PMD-K04', colorSummary: 'Multitone shimmering sequins', shortNote: 'Modern embroidered & sequin knee-length celebration piece.', src: pexelsUrl('37869305'), alt: 'Fashion-forward woman in colorful sequin dress' },
  { id: 'pmd-k-05', slug: 'aura-spark-designer-knee-dress', name: 'Aura Spark Designer Knee Dress', referenceCode: 'RB-PMD-K05', colorSummary: 'Rich iridescent party palette', shortNote: 'Bold contemporary knee-length dress with all-over sheen.', src: pexelsUrl('37869304'), alt: 'Portrait of woman wearing colorful sequin dress' },
  { id: 'pmd-k-06', slug: 'crimson-stage-noir-sequin-dress', name: 'Noir Sequin Editorial Knee Dress', referenceCode: 'RB-PMD-K06', colorSummary: 'Black sequin evening finish', shortNote: 'Dramatic black sequined knee-length piece for gala nights.', src: pexelsUrl('31133658'), alt: 'Elegant portrait of woman in black sequin dress' },
  { id: 'pmd-k-07', slug: 'emerald-shimmer-occasion-dress', name: 'Emerald Shimmer Party Knee Dress', referenceCode: 'RB-PMD-K07', colorSummary: 'Deep emerald green sequin', shortNote: 'Striking emerald sequined silhouette crafted for cocktail receptions.', src: pexelsUrl('35999079'), alt: 'Woman in emerald green sequined dress under dramatic lighting' },
  { id: 'pmd-k-08', slug: 'velvet-halo-sequin-knee-dress', name: 'Velvet Halo Sequin Knee Dress', referenceCode: 'RB-PMD-K08', colorSummary: 'Rich dark studio sparkle', shortNote: 'Poised studio-grade embellished party dress with soft luminosity.', src: pexelsUrl('36747249'), alt: 'Studio portrait of woman in an elegant sequin dress' },
  { id: 'pmd-k-09', slug: 'ivory-frost-sparkle-knee-dress', name: 'Ivory Frost Sparkle Knee Dress', referenceCode: 'RB-PMD-K09', colorSummary: 'Light silver-ivory sparkle', shortNote: 'Crisp glittering knee-length dress ideal for modern receptions.', src: pexelsUrl('11046456'), alt: 'Woman in sparkling sequin dress against white background' },
  { id: 'pmd-k-10', slug: 'starlight-weave-sequin-knee-dress', name: 'Starlight Weave Sequin Knee Dress', referenceCode: 'RB-PMD-K10', colorSummary: 'Champagne metallic shimmer', shortNote: 'Refined sequined party silhouette designed for festive evenings.', src: pexelsUrl('19649531'), alt: 'Elegant woman in glittering dress against sequined backdrop' },
];

const PREM_MIDI: DemoDressSpec[] = [
  { id: 'pmd-m-01', slug: 'ornate-heirloom-luxury-midi-dress', name: 'Ornate Heirloom Embroidered Midi', referenceCode: 'RB-PMD-M01', colorSummary: 'Rich ornate evening palette', shortNote: 'Intricately detailed luxury evening midi designed for milestone events.', src: pexelsUrl('35649464'), alt: 'Woman in ornate luxury gown seated indoors', featured: true, newEdition: true },
  { id: 'pmd-m-02', slug: 'gala-poise-designer-midi-dress', name: 'Gala Poise Designer Midi Dress', referenceCode: 'RB-PMD-M02', colorSummary: 'Soft evening champagne & satin', shortNote: 'Refined event-ready designer midi tailored for receptions.', src: pexelsUrl('6234216'), alt: 'Two women in glamorous evening gowns preparing for an event', featured: true },
  { id: 'pmd-m-03', slug: 'chandelier-grace-evening-midi', name: 'Chandelier Grace Evening Midi', referenceCode: 'RB-PMD-M03', colorSummary: 'Muted antique evening tone', shortNote: 'Graceful Indo-Western evening midi finished for quiet elegance.', src: pexelsUrl('18149569'), alt: 'Stylish woman in glamorous evening gown indoors' },
  { id: 'pmd-m-04', slug: 'atelier-duo-evening-midi-edit', name: 'Atelier Studio Couture Midi Dress', referenceCode: 'RB-PMD-M04', colorSummary: 'Neutral & jewel evening tones', shortNote: 'Editorial studio-styled evening dress for upscale occasions.', src: pexelsUrl('39873870'), alt: 'Portrait of two women wearing glamorous evening gowns' },
  { id: 'pmd-m-05', slug: 'bokeh-luster-embellished-midi', name: 'Bokeh Luster Embellished Midi', referenceCode: 'RB-PMD-M05', colorSummary: 'Warm glittering evening tone', shortNote: 'Sparkling mid-calf celebration dress with refined shimmer.', src: pexelsUrl('34362955'), alt: 'Woman posing in sparkling evening gown with bokeh lights' },
  { id: 'pmd-m-06', slug: 'marigold-gold-luxury-midi-dress', name: 'Saffron Gold Luxury Midi Dress', referenceCode: 'RB-PMD-M06', colorSummary: 'Dazzling warm yellow gold', shortNote: 'Radiant festive-to-sangeet designer midi dress with luminous drape.', src: pexelsUrl('36022620'), alt: 'Woman in a dazzling yellow luxury gown indoors' },
  { id: 'pmd-m-07', slug: 'maison-noir-structured-midi-dress', name: 'Maison Noir Structured Midi Dress', referenceCode: 'RB-PMD-M07', colorSummary: 'Classic jet black', shortNote: 'Sleek boutique-styled black luxury midi for formal occasions.', src: pexelsUrl('34188117'), alt: 'Stylish woman in black dress exiting upscale boutique' },
  { id: 'pmd-m-08', slug: 'champagne-sequin-sculpted-midi', name: 'Champagne Sequin Sculpted Midi', referenceCode: 'RB-PMD-M08', colorSummary: 'Warm sequin-embellished finish', shortNote: 'Tailored sequin-embellished evening midi with radiant texture.', src: pexelsUrl('18255962'), alt: 'Woman in glamorous sequin-embellished dress' },
  { id: 'pmd-m-09', slug: 'ruby-beaded-ceremonial-midi-dress', name: 'Ruby Beaded Ceremonial Midi Dress', referenceCode: 'RB-PMD-M09', colorSummary: 'Rich crimson beaded detail', shortNote: 'Hand-beaded red occasion dress conceived for grand celebrations.', src: pexelsUrl('38507236'), alt: 'Woman in red beaded dress posing elegantly' },
  { id: 'pmd-m-10', slug: 'vermilion-terrace-embroidered-midi', name: 'Vermilion Terrace Embroidered Midi', referenceCode: 'RB-PMD-M10', colorSummary: 'Deep red with intricate detail', shortNote: 'Intricately detailed luxury red occasion dress with poised silhouette.', src: pexelsUrl('19294350'), alt: 'Luxurious red evening gown with intricate detailing' },
];

const PREM_LONG: DemoDressSpec[] = [
  { id: 'pmd-l-01', slug: 'midnight-ruby-designer-long-gown', name: 'Midnight Ruby Designer Long Gown', referenceCode: 'RB-PMD-L01', colorSummary: 'Glamorous deep evening red', shortNote: 'Floor-length designer red gown sculpted for formal evening galas.', src: pexelsUrl('36707016'), alt: 'Woman in glamorous red evening gown outdoors at night', featured: true, newEdition: true },
  { id: 'pmd-l-02', slug: 'runway-atelier-couture-long-gown', name: 'Runway Atelier Couture Long Gown', referenceCode: 'RB-PMD-L02', colorSummary: 'High-fashion editorial neutral', shortNote: 'Statement runway-inspired floor-length evening dress.', src: pexelsUrl('1655841'), alt: 'Model walking runway in elegant couture long gown', featured: true },
  { id: 'pmd-l-03', slug: 'regal-velvet-modest-long-gown', name: 'Regal Heritage Modest Long Gown', referenceCode: 'RB-PMD-L03', colorSummary: 'Deep royal evening tones', shortNote: 'Opulent modest floor-length occasion gowns for milestone evenings.', src: pexelsUrl('13252124'), alt: 'Two women in elegant gowns and crowns seated in studio' },
  { id: 'pmd-l-04', slug: 'obsidian-sylvan-long-evening-gown', name: 'Obsidian Forest Long Evening Gown', referenceCode: 'RB-PMD-L04', colorSummary: 'Timeless deep black', shortNote: 'Dramatic long black evening gown with commanding poise.', src: pexelsUrl('32335610'), alt: 'Woman in long black dress posing in a lush forest setting' },
  { id: 'pmd-l-05', slug: 'burnt-saffron-sculpted-long-gown', name: 'Burnt Saffron Designer Long Gown', referenceCode: 'RB-PMD-L05', colorSummary: 'Warm amber-orange couture tone', shortNote: 'Bold luxury evening gown framed for receptions and galas.', src: pexelsUrl('32328387'), alt: 'Portrait of woman in an elegant orange evening gown' },
  { id: 'pmd-l-06', slug: 'garnet-garden-couture-long-gown', name: 'Garnet Garden Couture Long Gown', referenceCode: 'RB-PMD-L06', colorSummary: 'Luminous crimson evening hue', shortNote: 'Rich floor-length red gown designed for celebratory statements.', src: pexelsUrl('38899642'), alt: 'Woman in a red evening gown seated outdoors in lush setting' },
  { id: 'pmd-l-07', slug: 'silver-monochrome-sequin-long-gown', name: 'Silver Monochrome Sequin Long Gown', referenceCode: 'RB-PMD-L07', colorSummary: 'Classic glistening monochrome', shortNote: 'Artistic floor-length sequin gown exuding timeless evening glamour.', src: pexelsUrl('38507962'), alt: 'Black and white portrait of woman in a sequin evening gown' },
  { id: 'pmd-l-08', slug: 'peony-silk-floral-evening-gown', name: 'Peony Silk Floral Long Gown', referenceCode: 'RB-PMD-L08', colorSummary: 'Soft blush pink floral couture', shortNote: 'Romantic floor-length luxury floral gown suited to daytime receptions.', src: pexelsUrl('29248624'), alt: 'Woman in floral pink evening gown posed indoors' },
  { id: 'pmd-l-09', slug: 'sapphire-spark-evening-long-gown', name: 'Sapphire Spark Long Evening Gown', referenceCode: 'RB-PMD-L09', colorSummary: 'Sparkling deep sapphire blue', shortNote: 'Dazzling floor-length blue evening gown with subtle shimmer.', src: pexelsUrl('28115171'), alt: 'Woman in sparkling blue evening gown against brick wall' },
  { id: 'pmd-l-10', slug: 'champagne-salon-evening-long-gown', name: 'Champagne Salon Long Evening Gown', referenceCode: 'RB-PMD-L10', colorSummary: 'Warm luxury champagne palette', shortNote: 'Refined gala-ready long dress celebrating calm international luxury.', src: pexelsUrl('6234213'), alt: 'Two women in elegant long gowns inside a luxurious room' },
];

export const DRESS_DEMO_ITEMS: CreationItem[] = [
  ...REG_SHORT.map((s) =>
    buildDressItem(s, {
      division: 'everyday',
      subcategory: 'printed-dresses',
      dressLength: 'short',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual'],
      lengthLabel: 'Short Dresses',
    }),
  ),
  ...REG_KNEE.map((s) =>
    buildDressItem(s, {
      division: 'everyday',
      subcategory: 'printed-dresses',
      dressLength: 'knee-length',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual'],
      lengthLabel: 'Knee-Length Dresses',
    }),
  ),
  ...REG_MIDI.map((s) =>
    buildDressItem(s, {
      division: 'everyday',
      subcategory: 'printed-dresses',
      dressLength: 'midi',
      priceTier: 'accessible',
      occasions: ['everyday', 'office-casual', 'festive'],
      lengthLabel: 'Midi Dresses',
    }),
  ),
  ...REG_LONG.map((s) =>
    buildDressItem(s, {
      division: 'everyday',
      subcategory: 'printed-dresses',
      dressLength: 'long',
      priceTier: 'accessible',
      occasions: ['everyday', 'festive'],
      lengthLabel: 'Long Dresses',
    }),
  ),
  ...PREM_SHORT.map((s) =>
    buildDressItem(s, {
      division: 'signature',
      subcategory: 'premium-dresses',
      dressLength: 'short',
      priceTier: 'elevated',
      occasions: ['sangeet', 'reception', 'special-celebrations'],
      lengthLabel: 'Short Dresses',
    }),
  ),
  ...PREM_KNEE.map((s) =>
    buildDressItem(s, {
      division: 'signature',
      subcategory: 'premium-dresses',
      dressLength: 'knee-length',
      priceTier: 'elevated',
      occasions: ['festive', 'sangeet', 'special-celebrations'],
      lengthLabel: 'Knee-Length Dresses',
    }),
  ),
  ...PREM_MIDI.map((s) =>
    buildDressItem(s, {
      division: 'signature',
      subcategory: 'premium-dresses',
      dressLength: 'midi',
      priceTier: 'statement',
      occasions: ['reception', 'sangeet', 'special-celebrations'],
      lengthLabel: 'Midi Dresses',
    }),
  ),
  ...PREM_LONG.map((s) =>
    buildDressItem(s, {
      division: 'signature',
      subcategory: 'premium-dresses',
      dressLength: 'long',
      priceTier: 'statement',
      occasions: ['reception', 'bridal', 'special-celebrations'],
      lengthLabel: 'Long Dresses',
    }),
  ),
];
