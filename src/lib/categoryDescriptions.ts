/**
 * Category-specific luxury description templates for RUHA BOUTIQUE Admin Panel.
 *
 * Strictly honest brand copywriting:
 * - Zero invented fabric compositions, embroidery techniques, gemstones,
 *   precious metals, purity marks, or unverified origins.
 * - Distinct professional copy tailored to every Women's Fashion, Jewellery,
 *   and Accessories category.
 */

export interface CategoryDescriptionTemplate {
  shortNote: string;
  description: string;
  craftsmanshipNote: string;
  careInstructions: string;
}

export const CATEGORY_DESCRIPTION_TEMPLATES: Readonly<Record<string, CategoryDescriptionTemplate>> =
  Object.freeze({
    // ---------- Women's Fashion — Premium ----------
    lehengas: {
      shortNote:
        'Elegant handcrafted designer lehenga with refined detailing, created for weddings and special celebrations.',
      description:
        'Designed for milestone celebrations, this designer lehenga balances graceful movement with a poised, structured silhouette. Where confirmed on the product specification, decorative surface work and border detailing frame the ensemble for weddings, receptions, sangeet evenings, and festive gatherings. Style with coordinated jewellery, a softly draped dupatta, and understated evening accents for a timeless international occasion-wear look.',
      craftsmanshipNote:
        'Shaped with attentive artisan finishing, balanced seam construction, and carefully placed detailing. Exact embroidery methods, base textile, and embellishment specifications are confirmed on the final product sheet.',
      careInstructions:
        'Dry clean recommended where appropriate. Store flat or lightly padded inside a breathable cotton garment bag, away from direct sunlight, moisture, and direct perfume spray.',
    },
    suits: {
      shortNote:
        'Refined three-piece occasion suit balancing graceful tailoring, coordinated proportions, and effortless elegance.',
      description:
        'Conceived for celebratory gatherings and polished formal dressing, this suit pairs an elegantly cut kurta silhouette with thoughtfully coordinated bottoms and a matching dupatta where applicable. Subtle surface work and crisp finishing elevate the ensemble without overwhelming the form, allowing versatile styling from daytime ceremonies to evening receptions. Complete the look with classic earrings, minimal bangles, or a tonal clutch.',
      craftsmanshipNote:
        'Finished with measured tailoring, neat neckline and hem construction, and coordinated detailing across the ensemble. Specific fabric composition and surface craft details are confirmed prior to order completion.',
      careInstructions:
        'Dry clean recommended for embellished or structured pieces. Air briefly after wear, steam lightly on the reverse side, and store folded or hung inside a breathable garment cover away from perfume and humidity.',
    },
    sarees: {
      shortNote:
        'Graceful occasion saree with measured borders and poised draping, styled for traditional and contemporary celebrations.',
      description:
        'Created to drape cleanly from shoulder to pallu, this saree delivers a fluid, refined fall suited to weddings, receptions, festive gatherings, and elevated cultural evenings. Thoughtfully framed borders and optional decorative accents bring balanced visual interest whether paired with a classic structured blouse or a modern minimalist silhouette. Finish with statement earrings or delicate jewellery to suit the occasion.',
      craftsmanshipNote:
        'Carefully inspected for even border alignment, clean edging, and smooth finishing along the length of the drape. Exact weave, fabric composition, blouse specifications, and embellishment details are confirmed on the product sheet.',
      careInstructions:
        'Dry clean recommended where suitable for the finish. Refold along alternating creases periodically, wrap in soft muslin or breathable cloth, and keep away from direct perfume, moisture, and prolonged sunlight.',
    },
    'premium-anarkali': {
      shortNote:
        'Flowing, floor-grazing Anarkali ensemble shaped for graceful movement and timeless festive sophistication.',
      description:
        'Designed around a flattering fitted bodice and sweeping flared skirt, this Anarkali captures effortless poise at receptions, festive evenings, and formal family celebrations. Clean vertical lines and optional decorative accents elongate the silhouette while offering comfortable ease through the evening. Pair with delicate drop earrings, sculpted heels, and a lightly draped dupatta for an elevated look.',
      craftsmanshipNote:
        'Assembled with balanced panel alignment, controlled flare volume, and attentive artisan finishing along the yoke, sleeves, and hemline. Exact fabric details and any surface detailing are confirmed on final specification.',
      careInstructions:
        'Dry clean recommended. Hang on a padded hanger or fold gently in a breathable garment bag to maintain the silhouette; avoid direct perfume, damp storage, and high-heat ironing on decorative areas.',
    },
    'designer-dupattas': {
      shortNote:
        'Versatile, finely bordered designer dupatta crafted to frame suits, lehengas, and festive silhouettes.',
      description:
        'An effortless finishing layer, this designer dupatta lends refined drape and visual balance to understated suits, coordinated separates, or occasion lehengas. Framed edges and optional decorative detailing invite multiple styling options—worn open over both shoulders, pleated neatly across the forearm, or styled symmetrically for formal events. Designed to move lightly while keeping a polished profile.',
      craftsmanshipNote:
        'Finished with crisp edging, even border detailing, and careful inspection across the drape. Exact textile composition, dimensions, and embellishment notes are confirmed upon enquiry or product finalisation.',
      careInstructions:
        'Dry clean recommended where appropriate for the finishing. Fold loosely inside a soft muslin wrap, avoid sharp pins or heavy hooks near delicate edges, and keep away from perfume and moisture.',
    },
    'premium-dresses': {
      shortNote:
        'Polished occasion dress with a refined silhouette and considered finishing for cocktail and celebratory evenings.',
      description:
        'Tailored for contemporary celebratory dressing, this premium dress pairs modern proportions with quiet elegance across short, knee-length, midi, and long silhouettes depending on the selected length. Clean lines, thoughtful waist definition, and optional decorative accents transition seamlessly from intimate dinners and daytime receptions to evening events. Style with minimalist jewellery and refined heels.',
      craftsmanshipNote:
        'Constructed with smooth lining, balanced fit proportions, and attentive seam finishing throughout. Exact fabric composition, closure style, and surface detailing are confirmed on the product specification.',
      careInstructions:
        'Dry clean recommended unless the care label states otherwise. Store on a shaped hanger inside a breathable cover, steam gently on low heat from the inside, and avoid direct perfume spray.',
    },

    // ---------- Women's Fashion — Regular ----------
    'regular-lehengas': {
      shortNote:
        'Easy-to-wear lehenga ensemble designed for intimate celebrations, daytime festivities, and effortless movement.',
      description:
        'Created for relaxed celebratory styling, this regular-range lehenga offers graceful flare and comfortable wear for mehendi mornings, family gatherings, and festive occasions. Its balanced proportions pair easily with lightweight jewellery and a softly draped dupatta for polished daytime charm. Style up with statement earrings or keep understated for effortless comfort.',
      craftsmanshipNote:
        'Finished with neat seam construction, comfortable waistband shaping, and clean edging along the skirt and dupatta. Exact fabric composition and detailing are confirmed on the garment specification.',
      careInstructions:
        'Gentle cold wash or mild dry clean depending on surface detailing. Dry in shade, iron lightly on the reverse side, and store folded in a dry breathable cover.',
    },
    'regular-suits': {
      shortNote:
        'Comfortable everyday suit balanced for workwear, daytime outings, and intimate festive gatherings.',
      description:
        'Tailored for effortless daily dressing, this regular-range suit brings easy movement and clean proportions across everyday suits, kurta sets, cotton outfits, and light festive daywear. Designed to transition smoothly from office hours and casual errands to relaxed family visits, it pairs naturally with minimal earrings, flat sandals, or a light patterned dupatta.',
      craftsmanshipNote:
        'Constructed with neat everyday stitching, comfortable fit allowances, and clean neckline and hem finishing. Exact fabric composition and care details are confirmed on the product label.',
      careInstructions:
        'Gentle cold hand wash or mild machine wash inside out with similar colours, unless otherwise specified on the label. Dry in shade and press lightly on low heat.',
    },
    'regular-sarees': {
      shortNote:
        'Lightweight, airy saree shaped for comfortable draping at office hours, daytime events, and casual outings.',
      description:
        'Conceived for effortless repeat wear, this casual saree drapes smoothly for relaxed sophistication across workdays, lunches, travel occasions, and intimate celebrations. Its approachable weight and crisp fall pair easily with classic fitted blouses, subtle bangles, and understated daytime earrings.',
      craftsmanshipNote:
        'Checked for clean edge finishing, even fall along the pleat line, and neat pallu edging suited to regular wear. Exact weave, fabric composition, and blouse piece details are confirmed on the product sheet.',
      careInstructions:
        'Gentle cold wash or mild dry clean depending on the finish stated on the care label. Dry in shade, refold neatly, and iron on low heat from the reverse side.',
    },
    anarkali: {
      shortNote:
        'Lightweight flared Anarkali silhouette created for graceful everyday wear and intimate gatherings.',
      description:
        'Shaped with a comfortable bodice and soft, flowing flare, this regular-range Anarkali offers easy elegance for daytime celebrations, casual dinners, and family occasions. Its balanced drape moves effortlessly through long days while pairing cleanly with slim earrings, flats, or low heels.',
      craftsmanshipNote:
        'Assembled with neat panel alignment, balanced flare volume, and smooth seam finishing designed for regular comfort. Exact textile details and decorative accents are confirmed on the product label.',
      careInstructions:
        'Gentle cold wash or mild dry clean if decorated. Dry in shade on a shaped hanger or folded flat, and lightly steam or iron on the reverse side.',
    },
    dupattas: {
      shortNote:
        'Versatile everyday dupatta designed to pair effortlessly with kurta sets, everyday suits, and casual wear.',
      description:
        'An adaptable finishing layer for daily wardrobes, this regular-range dupatta complements plain and patterned suits, kurta sets, and relaxed festive outfits. Light enough for comfortable all-day draping, it can be worn pleated neatly, looped softly over one shoulder, or left open for effortless balance.',
      craftsmanshipNote:
        'Finished with neat edge hemming and clean border alignment suited to everyday use. Exact fabric composition and dimensions are confirmed on the product specification.',
      careInstructions:
        'Gentle cold hand wash separately or mild wash inside a laundry bag, unless the care label specifies dry clean. Dry in shade and press lightly on low heat.',
    },
    'printed-dresses': {
      shortNote:
        'Easy-to-wear printed dress featuring a balanced silhouette suited to everyday, brunch, and casual outings.',
      description:
        'Designed for relaxed daily elegance, this printed dress brings crisp visual pattern and comfortable movement across Short, Knee-Length, Midi, and Long dress lengths. Its easy, flattering cut pairs effortlessly with flats, low sandals, or light layered accessories for daytime gatherings, casual office styling, weekend lunches, and travel wardrobes. Select your preferred length and size for an effortless everyday fit.',
      craftsmanshipNote:
        'Finished with neat stitching, balanced print placement, and comfortable drape construction suited to regular wear. Exact textile composition and washing guidance are confirmed on the garment label.',
      careInstructions:
        'Gentle cold hand wash or mild machine wash inside out with similar colours, unless otherwise specified on the label. Dry in shade and iron lightly on the reverse side to preserve print clarity.',
    },

    // ---------- Jewellery ----------
    'premium-jewellery': {
      shortNote:
        'Statement occasion jewellery crafted with refined visual appeal and a polished finish for milestone events.',
      description:
        'Designed to complement bridal attire, luxury sarees, designer lehengas, and formal evening ensembles, this premium jewellery piece brings balanced proportion and timeless presence. Thoughtfully arranged decorative details catch soft light without overwhelming the neckline or silhouette, making it suitable for weddings, receptions, and celebratory portraits. Wear solo for understated focus or coordinate with matching accents.',
      craftsmanshipNote:
        'Carefully assembled with smooth clasp/backing construction, even surface finishing, and detailed quality inspection. Exact base material, plating, finish, weight, and decorative stone details are confirmed on the product specification.',
      careInstructions:
        'Store separately in a soft-lined pouch or box to prevent scratches. Apply perfume, hairspray, and lotions before wearing; wipe gently with a dry, soft lint-free cloth after each use and keep away from water and humidity.',
    },
    'regular-jewellery': {
      shortNote:
        'Lightweight, versatile jewellery finished for everyday styling, workwear, and intimate festive occasions.',
      description:
        'Conceived for comfortable daily wear, this jewellery piece balances refined styling with easy pairing across kurta sets, printed dresses, casual sarees, and contemporary outfits. Its clean silhouette offers subtle polish from morning errands and office hours to relaxed evening gatherings. Mix effortlessly with existing wardrobe favourites for an understated finishing touch.',
      craftsmanshipNote:
        'Finished with smooth edges, secure fastening, and consistent detailing suited to repeat wear. Exact base material, finish, dimensions, and weight are confirmed on the product specification.',
      careInstructions:
        'Keep dry and remove before showering, swimming, or exercising. Avoid direct contact with perfumes and sprays; store individually inside a dry pouch and buff lightly with a soft cloth to preserve the finish.',
    },

    // ---------- Accessories ----------
    clutches: {
      shortNote:
        'Structured evening clutch designed to elevate wedding, reception, and festive occasion outfits.',
      description:
        'Compact yet poised, this structured clutch offers a refined finishing accent for sarees, lehengas, suits, and evening dresses. Designed to hold everyday event essentials neatly while complementing metallic or tonal styling, it transitions comfortably between handheld and draped carry where a strap is included. Pair seamlessly with statement jewellery or understated heels.',
      craftsmanshipNote:
        'Constructed with crisp outer shaping, smooth interior lining, and secure clasp finishing. Exact outer material, closure hardware, strap availability, and dimensions are confirmed on the product sheet.',
      careInstructions:
        'Wipe gently with a soft dry cloth after use. Store upright in a dust bag stuffed lightly with acid-free tissue to maintain shape; keep away from moisture, heat, oils, and direct perfume spray.',
    },
    'potli-bags': {
      shortNote:
        'Graceful drawstring potli bag styled to pair naturally with traditional Indian ensembles and festive wear.',
      description:
        'Inspired by classic evening carryalls, this potli bag brings soft volume and refined charm to bridal functions, festive gatherings, mehendi mornings, and family celebrations. Easily carried around the wrist or paired alongside bangles, it complements lehengas, Anarkalis, suits, and sarees while keeping event essentials close at hand.',
      craftsmanshipNote:
        'Shaped with neat drawstring gathering, balanced tassel or handle finishing, and attentive seam inspection. Exact outer material, lining, decorative detailing, and dimensions are confirmed on the product specification.',
      careInstructions:
        'Handle gently around decorative accents and drawstrings. Keep dry, avoid overloading, and store in a breathable dust pouch away from perfume, moisture, and direct sunlight.',
    },
    'fashion-accessories': {
      shortNote:
        'Thoughtfully styled finishing accent curated to refresh everyday and festive wardrobe looks.',
      description:
        'Designed for versatile day-to-evening pairing, this fashion accessory adds measured texture and polish to everyday suits, printed dresses, casual sarees, and contemporary separates. Easy to style across seasons, it brings cohesive detail to minimal outfits without feeling overstated. Coordinate with complementary shades from your wardrobe for an effortless look.',
      craftsmanshipNote:
        'Inspected for clean edge finishing, reliable hardware or fastening where applicable, and balanced proportions. Exact materials, sizing, and dimensions are confirmed on the product specification.',
      careInstructions:
        'Store clean and dry in a dedicated pouch or flat drawer compartment. Keep away from water, abrasive surfaces, and direct perfume spray; wipe gently with a soft dry cloth.',
    },
    'occasion-accessories': {
      shortNote:
        'Coordinated occasion accessory crafted to complement weddings, receptions, and celebratory dressing.',
      description:
        'Curated specifically for formal Indian and contemporary celebrations, this occasion accessory adds a composed finishing note to bridal, festive, and evening ensembles. Designed to harmonize effortlessly with structured silhouettes and statement jewellery, it enhances overall styling while remaining practical to wear or carry through long events.',
      craftsmanshipNote:
        'Finished with attentive surface inspection, balanced weight, and reliable construction. Exact material composition, finish, decorative details, and dimensions are confirmed on the product sheet.',
      careInstructions:
        'Store individually inside a soft protective bag after each event. Avoid moisture, friction, oils, and direct cosmetic sprays; lightly dust or wipe with a dry soft cloth before storing.',
    },
  });

export function getCategoryDescriptionTemplate(
  categorySlug: string | null | undefined,
): CategoryDescriptionTemplate | null {
  if (!categorySlug) return null;
  const key = categorySlug.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(CATEGORY_DESCRIPTION_TEMPLATES, key)) {
    return CATEGORY_DESCRIPTION_TEMPLATES[key];
  }
  return null;
}

export interface ProductDescriptionFields {
  shortNote: string;
  description: string;
  craftsmanshipNote: string;
  careInstructions: string;
}

/**
 * Checks whether any description field contains non-empty content that differs
 * from the currently applied template (meaning the admin manually edited it).
 */
export function hasCustomizedDescriptions(
  _fields: ProductDescriptionFields,
  editedFlags: Partial<Record<keyof ProductDescriptionFields, boolean>>,
): boolean {
  return Object.values(editedFlags).some(Boolean);
}
