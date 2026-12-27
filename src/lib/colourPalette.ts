/**
 * RUHA BOUTIQUE — Comprehensive Fashion Colour & Shade Library (270+ unique shades).
 *
 * Guarantees:
 * - Every shade has a unique human-readable name and a unique valid 6-digit HEX code.
 * - Zero fake duplicates (no identical HEX under different names).
 * - Multi-family cross-tagging for `Pastels`, `Neons`, and `Earthy Shades` filters
 *   so browsing feels intuitive like a luxury fashion swatch book.
 */

export interface ColourShade {
  name: string;
  hex: string;
  family: PrimaryColourFamily;
  tags?: Array<'pastel' | 'neon' | 'earthy' | 'jewel' | 'metallic' | 'muted' | 'multi'>;
}

export interface SavedProductColour {
  name: string;
  hex: string;
  family?: string;
  isCustom?: boolean;
}

export type PrimaryColourFamily =
  | 'White & Neutrals'
  | 'Black & Grey'
  | 'Red & Maroon'
  | 'Pink'
  | 'Orange & Peach'
  | 'Yellow'
  | 'Gold & Metallic'
  | 'Green'
  | 'Blue'
  | 'Purple'
  | 'Brown'
  | 'Multicolour';

export type ColourFilterKey =
  | 'All Colours'
  | 'White & Neutrals'
  | 'Black & Grey'
  | 'Red & Maroon'
  | 'Pink'
  | 'Orange & Peach'
  | 'Yellow'
  | 'Gold & Metallic'
  | 'Green'
  | 'Blue'
  | 'Purple'
  | 'Brown'
  | 'Pastels'
  | 'Neons'
  | 'Earthy Shades';

export const COLOUR_FILTER_KEYS: readonly ColourFilterKey[] = [
  'All Colours',
  'White & Neutrals',
  'Black & Grey',
  'Red & Maroon',
  'Pink',
  'Orange & Peach',
  'Yellow',
  'Gold & Metallic',
  'Green',
  'Blue',
  'Purple',
  'Brown',
  'Pastels',
  'Neons',
  'Earthy Shades',
] as const;

export const FASHION_COLOUR_LIBRARY: readonly ColourShade[] = [
  // ---------- WHITE, IVORY, BEIGE & NEUTRALS (38) ----------
  { name: 'Pure White', hex: '#FFFFFF', family: 'White & Neutrals' },
  { name: 'Snow White', hex: '#FFFAFA', family: 'White & Neutrals' },
  { name: 'Pearl White', hex: '#F4F1EA', family: 'White & Neutrals' },
  { name: 'Ivory', hex: '#FFFFF0', family: 'White & Neutrals' },
  { name: 'Antique White', hex: '#FAEBD7', family: 'White & Neutrals', tags: ['muted'] },
  { name: 'Off White', hex: '#FAF8F4', family: 'White & Neutrals' },
  { name: 'Cream', hex: '#FFFDD0', family: 'White & Neutrals', tags: ['pastel'] },
  { name: 'Vanilla', hex: '#F3E5AB', family: 'White & Neutrals', tags: ['pastel'] },
  { name: 'Alabaster', hex: '#EDEAE0', family: 'White & Neutrals' },
  { name: 'Ecru', hex: '#C2B280', family: 'White & Neutrals', tags: ['earthy', 'muted'] },
  { name: 'Eggshell', hex: '#F0EAD6', family: 'White & Neutrals' },
  { name: 'Milk White', hex: '#FDFFF5', family: 'White & Neutrals' },
  { name: 'Chalk White', hex: '#F7F7F2', family: 'White & Neutrals' },
  { name: 'Porcelain', hex: '#EFF2F1', family: 'White & Neutrals' },
  { name: 'Champagne White', hex: '#F6EEDF', family: 'White & Neutrals' },
  { name: 'Soft Silk White', hex: '#F2ECE1', family: 'White & Neutrals' },
  { name: 'Parchment', hex: '#F1E9D2', family: 'White & Neutrals', tags: ['muted'] },
  { name: 'Beige', hex: '#F5F5DC', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Warm Beige', hex: '#E3C9A8', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Cool Beige', hex: '#D8CEBE', family: 'White & Neutrals', tags: ['muted'] },
  { name: 'Sand', hex: '#C9B396', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Warm Sand', hex: '#DEC7A4', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Nude', hex: '#E6C6AF', family: 'White & Neutrals', tags: ['pastel'] },
  { name: 'Warm Nude', hex: '#D9AE94', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Almond', hex: '#EFDECD', family: 'White & Neutrals', tags: ['pastel'] },
  { name: 'Oat', hex: '#DDD3BE', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Oatmeal', hex: '#CFC3AB', family: 'White & Neutrals', tags: ['earthy', 'muted'] },
  { name: 'Wheat', hex: '#F5DEB3', family: 'White & Neutrals', tags: ['pastel'] },
  { name: 'Linen', hex: '#E9DCC9', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Taupe', hex: '#8B7D6B', family: 'White & Neutrals', tags: ['earthy', 'muted'] },
  { name: 'Light Taupe', hex: '#B3A394', family: 'White & Neutrals', tags: ['muted'] },
  { name: 'Greige', hex: '#BEB7AB', family: 'White & Neutrals', tags: ['muted'] },
  { name: 'Mushroom', hex: '#A5978B', family: 'White & Neutrals', tags: ['earthy', 'muted'] },
  { name: 'Stone', hex: '#9E9689', family: 'White & Neutrals', tags: ['earthy', 'muted'] },
  { name: 'Khaki', hex: '#C3B091', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Biscuit', hex: '#E4CCA9', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Latte', hex: '#C8A986', family: 'White & Neutrals', tags: ['earthy'] },
  { name: 'Cashmere', hex: '#D1BEA8', family: 'White & Neutrals', tags: ['muted'] },

  // ---------- BLACK & GREY (24) ----------
  { name: 'Jet Black', hex: '#0A0A0A', family: 'Black & Grey' },
  { name: 'Soft Black', hex: '#1F1F21', family: 'Black & Grey' },
  { name: 'Onyx', hex: '#141418', family: 'Black & Grey' },
  { name: 'Carbon Black', hex: '#28282B', family: 'Black & Grey' },
  { name: 'Obsidian', hex: '#1B1D24', family: 'Black & Grey' },
  { name: 'Charcoal', hex: '#36454F', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Deep Charcoal', hex: '#2C3135', family: 'Black & Grey' },
  { name: 'Graphite', hex: '#41464B', family: 'Black & Grey' },
  { name: 'Anthracite', hex: '#383E42', family: 'Black & Grey' },
  { name: 'Slate Grey', hex: '#708090', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Dark Slate', hex: '#4E5D6C', family: 'Black & Grey' },
  { name: 'Ash Grey', hex: '#B2BEB5', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Dove Grey', hex: '#C9CBC8', family: 'Black & Grey', tags: ['pastel', 'muted'] },
  { name: 'Smoke Grey', hex: '#7A7D7F', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Silver Grey', hex: '#C0C0C0', family: 'Black & Grey', tags: ['metallic'] },
  { name: 'Cloud Grey', hex: '#DCE0E3', family: 'Black & Grey', tags: ['pastel'] },
  { name: 'Fog Grey', hex: '#CDD2D4', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Mist Grey', hex: '#E3E5E6', family: 'Black & Grey', tags: ['pastel'] },
  { name: 'Steel Grey', hex: '#636D76', family: 'Black & Grey' },
  { name: 'Gunmetal', hex: '#2A3439', family: 'Black & Grey', tags: ['metallic'] },
  { name: 'Storm Grey', hex: '#5D666E', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Warm Grey', hex: '#9A918A', family: 'Black & Grey', tags: ['earthy', 'muted'] },
  { name: 'Cool Grey', hex: '#8C92AC', family: 'Black & Grey', tags: ['muted'] },
  { name: 'Iron Grey', hex: '#525558', family: 'Black & Grey' },

  // ---------- RED, MAROON & WINE (34) ----------
  { name: 'Classic Red', hex: '#C81D25', family: 'Red & Maroon' },
  { name: 'Bridal Red', hex: '#A50E1E', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Crimson', hex: '#DC143C', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Deep Crimson', hex: '#990F2A', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Scarlet', hex: '#FF2400', family: 'Red & Maroon' },
  { name: 'Ruby Red', hex: '#9B111E', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Cherry Red', hex: '#D2042D', family: 'Red & Maroon' },
  { name: 'Poppy Red', hex: '#E35335', family: 'Red & Maroon' },
  { name: 'Cardinal Red', hex: '#C41E3A', family: 'Red & Maroon' },
  { name: 'Brick Red', hex: '#9C3B2B', family: 'Red & Maroon', tags: ['earthy'] },
  { name: 'Tomato Red', hex: '#FF6347', family: 'Red & Maroon' },
  { name: 'Blood Red', hex: '#880808', family: 'Red & Maroon' },
  { name: 'Carmine', hex: '#960018', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Raspberry Red', hex: '#B3244A', family: 'Red & Maroon' },
  { name: 'Vermilion', hex: '#E34234', family: 'Red & Maroon' },
  { name: 'Sindoor Red', hex: '#B8141A', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Chilli Red', hex: '#C1272D', family: 'Red & Maroon' },
  { name: 'Neon Red', hex: '#FF073A', family: 'Red & Maroon', tags: ['neon'] },
  { name: 'Maroon', hex: '#6D1A2B', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Deep Maroon', hex: '#4B0E1D', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Royal Maroon', hex: '#5D1225', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Burgundy', hex: '#800020', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Dark Burgundy', hex: '#56071A', family: 'Red & Maroon' },
  { name: 'Wine', hex: '#722F37', family: 'Red & Maroon', tags: ['jewel', 'muted'] },
  { name: 'Deep Wine', hex: '#4C1B24', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Oxblood', hex: '#4A0404', family: 'Red & Maroon', tags: ['earthy'] },
  { name: 'Claret', hex: '#7F1734', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Garnet', hex: '#733635', family: 'Red & Maroon', tags: ['earthy', 'jewel'] },
  { name: 'Berry', hex: '#8E244D', family: 'Red & Maroon' },
  { name: 'Cranberry', hex: '#9E1B42', family: 'Red & Maroon' },
  { name: 'Mulberry', hex: '#70193D', family: 'Red & Maroon', tags: ['jewel'] },
  { name: 'Merlot', hex: '#5B2333', family: 'Red & Maroon', tags: ['muted'] },
  { name: 'Sangria', hex: '#92000A', family: 'Red & Maroon' },
  { name: 'Mahogany Red', hex: '#671D1A', family: 'Red & Maroon', tags: ['earthy'] },

  // ---------- PINK (32) ----------
  { name: 'Pink', hex: '#FFC0CB', family: 'Pink', tags: ['pastel'] },
  { name: 'Baby Pink', hex: '#F4C2C2', family: 'Pink', tags: ['pastel'] },
  { name: 'Blush Pink', hex: '#F2C6CE', family: 'Pink', tags: ['pastel'] },
  { name: 'Soft Blush', hex: '#F8DDE0', family: 'Pink', tags: ['pastel'] },
  { name: 'Powder Pink', hex: '#EFC9D1', family: 'Pink', tags: ['pastel'] },
  { name: 'Rose Pink', hex: '#E88DA1', family: 'Pink' },
  { name: 'Dusty Rose', hex: '#C08081', family: 'Pink', tags: ['muted', 'earthy'] },
  { name: 'Soft Dusty Rose', hex: '#D4A5A5', family: 'Pink', tags: ['pastel', 'muted'] },
  { name: 'Deep Dusty Rose', hex: '#A56368', family: 'Pink', tags: ['muted'] },
  { name: 'Antique Rose', hex: '#B57B84', family: 'Pink', tags: ['muted'] },
  { name: 'Ballet Pink', hex: '#F4D3D7', family: 'Pink', tags: ['pastel'] },
  { name: 'Petal Pink', hex: '#FBE0E6', family: 'Pink', tags: ['pastel'] },
  { name: 'Pastel Pink', hex: '#FFD1DC', family: 'Pink', tags: ['pastel'] },
  { name: 'Candy Pink', hex: '#E4717A', family: 'Pink' },
  { name: 'Bubblegum Pink', hex: '#FF85B3', family: 'Pink' },
  { name: 'Hot Pink', hex: '#FF69B4', family: 'Pink' },
  { name: 'Neon Pink', hex: '#FF10F0', family: 'Pink', tags: ['neon'] },
  { name: 'Fuchsia', hex: '#D91A80', family: 'Pink', tags: ['jewel'] },
  { name: 'Magenta', hex: '#C2185B', family: 'Pink', tags: ['jewel'] },
  { name: 'Rani Pink', hex: '#E60073', family: 'Pink', tags: ['jewel'] },
  { name: 'Deep Rani Pink', hex: '#B4005A', family: 'Pink', tags: ['jewel'] },
  { name: 'Raspberry Pink', hex: '#E30B5C', family: 'Pink' },
  { name: 'Coral Pink', hex: '#F88379', family: 'Pink' },
  { name: 'Salmon Pink', hex: '#FF91A4', family: 'Pink' },
  { name: 'Flamingo Pink', hex: '#FC8EAC', family: 'Pink' },
  { name: 'Rosewood', hex: '#9E545E', family: 'Pink', tags: ['earthy', 'muted'] },
  { name: 'Tea Rose', hex: '#F4B6C2', family: 'Pink', tags: ['pastel'] },
  { name: 'Carnation Pink', hex: '#FFA6C9', family: 'Pink', tags: ['pastel'] },
  { name: 'Peony Pink', hex: '#EC6E9B', family: 'Pink' },
  { name: 'Lotus Pink', hex: '#DE90A8', family: 'Pink', tags: ['muted'] },
  { name: 'Cerise', hex: '#DE3163', family: 'Pink' },
  { name: 'Electric Pink', hex: '#FF2A85', family: 'Pink', tags: ['neon'] },

  // ---------- ORANGE & PEACH (25) ----------
  { name: 'Peach', hex: '#FFDAB9', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Soft Peach', hex: '#FFE5CF', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Warm Peach', hex: '#F6BA93', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Muted Peach', hex: '#E0A88A', family: 'Orange & Peach', tags: ['muted'] },
  { name: 'Peach Blossom', hex: '#F9C5B0', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Apricot', hex: '#FBCEB1', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Soft Apricot', hex: '#FCD9BE', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Coral', hex: '#FF7F50', family: 'Orange & Peach' },
  { name: 'Warm Coral', hex: '#F26B5B', family: 'Orange & Peach' },
  { name: 'Soft Coral', hex: '#F4A28E', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Salmon', hex: '#FA8072', family: 'Orange & Peach' },
  { name: 'Tangerine', hex: '#F28500', family: 'Orange & Peach' },
  { name: 'Mandarin', hex: '#E86A17', family: 'Orange & Peach' },
  { name: 'Burnt Orange', hex: '#CC5500', family: 'Orange & Peach', tags: ['earthy'] },
  { name: 'Rust', hex: '#B7410E', family: 'Orange & Peach', tags: ['earthy'] },
  { name: 'Deep Rust', hex: '#8B300C', family: 'Orange & Peach', tags: ['earthy'] },
  { name: 'Terracotta', hex: '#C66B4F', family: 'Orange & Peach', tags: ['earthy', 'muted'] },
  { name: 'Baked Clay', hex: '#B55B40', family: 'Orange & Peach', tags: ['earthy'] },
  { name: 'Papaya', hex: '#FF9E64', family: 'Orange & Peach' },
  { name: 'Pumpkin', hex: '#D96B27', family: 'Orange & Peach', tags: ['earthy'] },
  { name: 'Amber Orange', hex: '#FF8C00', family: 'Orange & Peach' },
  { name: 'Copper Orange', hex: '#C86428', family: 'Orange & Peach', tags: ['earthy', 'metallic'] },
  { name: 'Persimmon', hex: '#EC5800', family: 'Orange & Peach' },
  { name: 'Cantaloupe', hex: '#FFA775', family: 'Orange & Peach', tags: ['pastel'] },
  { name: 'Neon Orange', hex: '#FF5F1F', family: 'Orange & Peach', tags: ['neon'] },

  // ---------- YELLOW (21) ----------
  { name: 'Yellow', hex: '#FFD700', family: 'Yellow' },
  { name: 'Lemon Yellow', hex: '#FFF44F', family: 'Yellow' },
  { name: 'Bright Lemon', hex: '#FFEE32', family: 'Yellow' },
  { name: 'Butter Yellow', hex: '#F9E79F', family: 'Yellow', tags: ['pastel'] },
  { name: 'Pastel Yellow', hex: '#FDFD96', family: 'Yellow', tags: ['pastel'] },
  { name: 'Pale Yellow', hex: '#FFF9C4', family: 'Yellow', tags: ['pastel'] },
  { name: 'Soft Mango', hex: '#FDE08D', family: 'Yellow', tags: ['pastel'] },
  { name: 'Sunshine Yellow', hex: '#FFDB3A', family: 'Yellow' },
  { name: 'Golden Yellow', hex: '#FFDF00', family: 'Yellow' },
  { name: 'Mustard', hex: '#D4A017', family: 'Yellow', tags: ['earthy'] },
  { name: 'Deep Mustard', hex: '#B58916', family: 'Yellow', tags: ['earthy', 'muted'] },
  { name: 'Haldi Yellow', hex: '#E6B800', family: 'Yellow' },
  { name: 'Saffron', hex: '#F4A900', family: 'Yellow' },
  { name: 'Honey', hex: '#E3A82B', family: 'Yellow', tags: ['earthy'] },
  { name: 'Ochre', hex: '#CC7722', family: 'Yellow', tags: ['earthy'] },
  { name: 'Warm Ochre', hex: '#D68E35', family: 'Yellow', tags: ['earthy'] },
  { name: 'Marigold', hex: '#EAA221', family: 'Yellow' },
  { name: 'Daffodil', hex: '#FFFF31', family: 'Yellow' },
  { name: 'Canary Yellow', hex: '#FFEF00', family: 'Yellow' },
  { name: 'Chamomile', hex: '#F2E2A2', family: 'Yellow', tags: ['pastel', 'muted'] },
  { name: 'Neon Yellow', hex: '#E6FF00', family: 'Yellow', tags: ['neon'] },

  // ---------- GOLD & METALLIC (20) ----------
  { name: 'Gold', hex: '#C9A227', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Antique Gold', hex: '#B59264', family: 'Gold & Metallic', tags: ['metallic', 'muted'] },
  { name: 'Deep Antique Gold', hex: '#8F6F42', family: 'Gold & Metallic', tags: ['metallic', 'earthy'] },
  { name: 'Champagne Gold', hex: '#D5BA94', family: 'Gold & Metallic', tags: ['metallic', 'pastel'] },
  { name: 'Soft Champagne', hex: '#E6D4B8', family: 'Gold & Metallic', tags: ['metallic', 'pastel'] },
  { name: 'Rose Gold', hex: '#B76E79', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Soft Rose Gold', hex: '#D4A1A8', family: 'Gold & Metallic', tags: ['metallic', 'pastel'] },
  { name: 'Yellow Gold', hex: '#E5B94C', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Pale Gold', hex: '#E6BE8A', family: 'Gold & Metallic', tags: ['metallic', 'pastel'] },
  { name: 'Old Gold', hex: '#CFB53B', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Brushed Gold', hex: '#C09A5B', family: 'Gold & Metallic', tags: ['metallic', 'muted'] },
  { name: 'Metallic Gold', hex: '#D4AF37', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Zari Gold', hex: '#CCA028', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Bronze', hex: '#8C6239', family: 'Gold & Metallic', tags: ['metallic', 'earthy'] },
  { name: 'Warm Bronze', hex: '#A67547', family: 'Gold & Metallic', tags: ['metallic', 'earthy'] },
  { name: 'Copper', hex: '#B87333', family: 'Gold & Metallic', tags: ['metallic', 'earthy'] },
  { name: 'Silver', hex: '#CBD0D3', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Platinum', hex: '#E5E4E2', family: 'Gold & Metallic', tags: ['metallic'] },
  { name: 'Pewter', hex: '#8A8D8F', family: 'Gold & Metallic', tags: ['metallic', 'muted'] },
  { name: 'Metallic Rose', hex: '#C6828E', family: 'Gold & Metallic', tags: ['metallic'] },

  // ---------- GREEN (34) ----------
  { name: 'Green', hex: '#2E7D32', family: 'Green' },
  { name: 'Emerald', hex: '#0F6B4E', family: 'Green', tags: ['jewel'] },
  { name: 'Deep Emerald', hex: '#074C36', family: 'Green', tags: ['jewel'] },
  { name: 'Bottle Green', hex: '#0A4732', family: 'Green', tags: ['jewel'] },
  { name: 'Forest Green', hex: '#224F2E', family: 'Green', tags: ['earthy'] },
  { name: 'Hunter Green', hex: '#355E3B', family: 'Green', tags: ['earthy'] },
  { name: 'Olive', hex: '#6B7034', family: 'Green', tags: ['earthy', 'muted'] },
  { name: 'Light Olive', hex: '#989C56', family: 'Green', tags: ['earthy', 'muted'] },
  { name: 'Dark Olive', hex: '#4B4F24', family: 'Green', tags: ['earthy'] },
  { name: 'Mehendi Green', hex: '#7A7D28', family: 'Green', tags: ['earthy'] },
  { name: 'Sage', hex: '#9CAF88', family: 'Green', tags: ['pastel', 'muted', 'earthy'] },
  { name: 'Soft Sage', hex: '#C4D1B8', family: 'Green', tags: ['pastel', 'muted'] },
  { name: 'Deep Sage', hex: '#738564', family: 'Green', tags: ['muted', 'earthy'] },
  { name: 'Mint', hex: '#A7E3C3', family: 'Green', tags: ['pastel'] },
  { name: 'Soft Mint', hex: '#D0F0DF', family: 'Green', tags: ['pastel'] },
  { name: 'Cool Mint', hex: '#7CD0A8', family: 'Green', tags: ['pastel'] },
  { name: 'Pistachio', hex: '#B9D68A', family: 'Green', tags: ['pastel'] },
  { name: 'Sea Green', hex: '#2E8B57', family: 'Green' },
  { name: 'Light Sea Green', hex: '#4EAB8C', family: 'Green' },
  { name: 'Moss Green', hex: '#5A6E3E', family: 'Green', tags: ['earthy'] },
  { name: 'Fern Green', hex: '#4F7942', family: 'Green', tags: ['earthy'] },
  { name: 'Jade', hex: '#00A86B', family: 'Green', tags: ['jewel'] },
  { name: 'Soft Jade', hex: '#63B896', family: 'Green', tags: ['muted'] },
  { name: 'Lime Green', hex: '#88C425', family: 'Green' },
  { name: 'Leaf Green', hex: '#528F3A', family: 'Green' },
  { name: 'Apple Green', hex: '#8DB600', family: 'Green' },
  { name: 'Celadon', hex: '#ACE1AF', family: 'Green', tags: ['pastel', 'muted'] },
  { name: 'Eucalyptus', hex: '#82A391', family: 'Green', tags: ['muted', 'earthy'] },
  { name: 'Matcha', hex: '#A6B472', family: 'Green', tags: ['earthy', 'muted'] },
  { name: 'Teal Green', hex: '#006D6A', family: 'Green', tags: ['jewel'] },
  { name: 'Pine Green', hex: '#144B3C', family: 'Green' },
  { name: 'Parrot Green', hex: '#57B947', family: 'Green' },
  { name: 'Neon Green', hex: '#39FF14', family: 'Green', tags: ['neon'] },
  { name: 'Neon Lime', hex: '#BFFF00', family: 'Green', tags: ['neon'] },

  // ---------- BLUE (30) ----------
  { name: 'Blue', hex: '#1E64B7', family: 'Blue' },
  { name: 'Navy Blue', hex: '#14213D', family: 'Blue' },
  { name: 'Midnight Blue', hex: '#0F1A36', family: 'Blue' },
  { name: 'Royal Blue', hex: '#1D4ED8', family: 'Blue', tags: ['jewel'] },
  { name: 'Cobalt Blue', hex: '#0047AB', family: 'Blue', tags: ['jewel'] },
  { name: 'Sapphire Blue', hex: '#0F52BA', family: 'Blue', tags: ['jewel'] },
  { name: 'Deep Sapphire', hex: '#0B357A', family: 'Blue', tags: ['jewel'] },
  { name: 'Sky Blue', hex: '#87CEEB', family: 'Blue', tags: ['pastel'] },
  { name: 'Soft Sky', hex: '#B8E0F2', family: 'Blue', tags: ['pastel'] },
  { name: 'Powder Blue', hex: '#B0D2E5', family: 'Blue', tags: ['pastel', 'muted'] },
  { name: 'Baby Blue', hex: '#A7D8F5', family: 'Blue', tags: ['pastel'] },
  { name: 'Ice Blue', hex: '#D8EDF7', family: 'Blue', tags: ['pastel'] },
  { name: 'Steel Blue', hex: '#4682B4', family: 'Blue', tags: ['muted'] },
  { name: 'Denim Blue', hex: '#3B6488', family: 'Blue', tags: ['muted'] },
  { name: 'Dusty Blue', hex: '#6F8FA8', family: 'Blue', tags: ['muted'] },
  { name: 'Ocean Blue', hex: '#006994', family: 'Blue' },
  { name: 'Cerulean', hex: '#007BA7', family: 'Blue' },
  { name: 'Azure', hex: '#008CFF', family: 'Blue' },
  { name: 'Turquoise', hex: '#30D5C8', family: 'Blue' },
  { name: 'Deep Turquoise', hex: '#0D9488', family: 'Blue', tags: ['jewel'] },
  { name: 'Aqua', hex: '#7FDBDA', family: 'Blue', tags: ['pastel'] },
  { name: 'Firozi Blue', hex: '#28A9B8', family: 'Blue', tags: ['jewel'] },
  { name: 'Peacock Blue', hex: '#005F73', family: 'Blue', tags: ['jewel'] },
  { name: 'Petrol Blue', hex: '#1B4965', family: 'Blue', tags: ['muted'] },
  { name: 'Indigo', hex: '#2B3A67', family: 'Blue', tags: ['jewel'] },
  { name: 'Slate Blue', hex: '#5D7296', family: 'Blue', tags: ['muted'] },
  { name: 'Cornflower Blue', hex: '#6495ED', family: 'Blue' },
  { name: 'Robin Egg Blue', hex: '#96DED1', family: 'Blue', tags: ['pastel'] },
  { name: 'Electric Blue', hex: '#00BFFF', family: 'Blue', tags: ['neon'] },
  { name: 'Neon Cyan', hex: '#00F5FF', family: 'Blue', tags: ['neon'] },

  // ---------- PURPLE & MAUVE (23) ----------
  { name: 'Purple', hex: '#6A1B9A', family: 'Purple', tags: ['jewel'] },
  { name: 'Deep Purple', hex: '#3F1457', family: 'Purple', tags: ['jewel'] },
  { name: 'Royal Purple', hex: '#582C83', family: 'Purple', tags: ['jewel'] },
  { name: 'Lavender', hex: '#C6B4E2', family: 'Purple', tags: ['pastel'] },
  { name: 'Soft Lavender', hex: '#DDD3EC', family: 'Purple', tags: ['pastel'] },
  { name: 'French Lavender', hex: '#A78BCA', family: 'Purple', tags: ['pastel', 'muted'] },
  { name: 'Lilac', hex: '#C8A2C8', family: 'Purple', tags: ['pastel'] },
  { name: 'Soft Lilac', hex: '#E1C8E1', family: 'Purple', tags: ['pastel'] },
  { name: 'Mauve', hex: '#A57C92', family: 'Purple', tags: ['muted'] },
  { name: 'Dusty Mauve', hex: '#8F6A7E', family: 'Purple', tags: ['muted'] },
  { name: 'Plum', hex: '#673147', family: 'Purple', tags: ['jewel'] },
  { name: 'Deep Plum', hex: '#4B1F33', family: 'Purple', tags: ['jewel'] },
  { name: 'Violet', hex: '#7F00FF', family: 'Purple' },
  { name: 'Orchid', hex: '#DA70D6', family: 'Purple' },
  { name: 'Soft Orchid', hex: '#E0A3D8', family: 'Purple', tags: ['pastel'] },
  { name: 'Amethyst', hex: '#9966CC', family: 'Purple', tags: ['jewel'] },
  { name: 'Grape', hex: '#5E2D79', family: 'Purple', tags: ['jewel'] },
  { name: 'Wisteria', hex: '#B9A0DC', family: 'Purple', tags: ['pastel'] },
  { name: 'Periwinkle', hex: '#9FA8DA', family: 'Purple', tags: ['pastel'] },
  { name: 'Heather', hex: '#9E8CA3', family: 'Purple', tags: ['muted'] },
  { name: 'Iris', hex: '#5A4FCF', family: 'Purple' },
  { name: 'Eggplant', hex: '#3B1E32', family: 'Purple' },
  { name: 'Neon Purple', hex: '#BC13FE', family: 'Purple', tags: ['neon'] },

  // ---------- BROWN (22) ----------
  { name: 'Brown', hex: '#6E473B', family: 'Brown', tags: ['earthy'] },
  { name: 'Chocolate', hex: '#4A2C2A', family: 'Brown', tags: ['earthy'] },
  { name: 'Dark Chocolate', hex: '#351E16', family: 'Brown', tags: ['earthy'] },
  { name: 'Coffee', hex: '#6F4E37', family: 'Brown', tags: ['earthy'] },
  { name: 'Coffee Bean', hex: '#3D271E', family: 'Brown', tags: ['earthy'] },
  { name: 'Mocha', hex: '#7B5B47', family: 'Brown', tags: ['earthy', 'muted'] },
  { name: 'Espresso', hex: '#3E2B22', family: 'Brown', tags: ['earthy'] },
  { name: 'Caramel', hex: '#AF6E4D', family: 'Brown', tags: ['earthy'] },
  { name: 'Warm Caramel', hex: '#C68642', family: 'Brown', tags: ['earthy'] },
  { name: 'Tan', hex: '#D2B48C', family: 'Brown', tags: ['earthy'] },
  { name: 'Camel', hex: '#C19A6B', family: 'Brown', tags: ['earthy'] },
  { name: 'Warm Camel', hex: '#B28451', family: 'Brown', tags: ['earthy'] },
  { name: 'Chestnut', hex: '#8B4513', family: 'Brown', tags: ['earthy'] },
  { name: 'Walnut', hex: '#5C4033', family: 'Brown', tags: ['earthy'] },
  { name: 'Cinnamon', hex: '#9A4B2A', family: 'Brown', tags: ['earthy'] },
  { name: 'Cocoa', hex: '#5D4037', family: 'Brown', tags: ['earthy'] },
  { name: 'Hazelnut', hex: '#9C7A54', family: 'Brown', tags: ['earthy', 'muted'] },
  { name: 'Toffee', hex: '#9E6235', family: 'Brown', tags: ['earthy'] },
  { name: 'Tobacco Brown', hex: '#715336', family: 'Brown', tags: ['earthy'] },
  { name: 'Saddle Brown', hex: '#7E4A24', family: 'Brown', tags: ['earthy'] },
  { name: 'Sienna', hex: '#A0522D', family: 'Brown', tags: ['earthy'] },
  { name: 'Umber', hex: '#635147', family: 'Brown', tags: ['earthy', 'muted'] },

  // ---------- MULTICOLOUR (1) ----------
  { name: 'Multicolour', hex: '#C48F65', family: 'Multicolour', tags: ['multi'] },
];

export const MULTICOLOUR_GRADIENT =
  'conic-gradient(#C81D25, #EAA221, #0F6B4E, #1D4ED8, #6A1B9A, #E60073, #C81D25)';

export function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(cleaned)) return cleaned;
  if (/^[0-9A-F]{6}$/.test(cleaned)) return `#${cleaned}`;
  if (/^#[0-9A-F]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return null;
}

export function isMulticolourSwatch(colour: { name: string; hex?: string }): boolean {
  return colour.name.trim().toLowerCase() === 'multicolour';
}

export function filterColourShades(
  shades: readonly ColourShade[],
  filter: ColourFilterKey,
  searchQuery: string,
): ColourShade[] {
  const q = searchQuery.trim().toLowerCase();
  return shades.filter((s) => {
    if (filter !== 'All Colours') {
      if (filter === 'Pastels') {
        if (!s.tags?.includes('pastel')) return false;
      } else if (filter === 'Neons') {
        if (!s.tags?.includes('neon')) return false;
      } else if (filter === 'Earthy Shades') {
        if (!s.tags?.includes('earthy')) return false;
      } else if (s.family !== filter) {
        return false;
      }
    }
    if (q) {
      const hay = `${s.name} ${s.family} ${s.hex}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function formatColourSummary(colours: readonly SavedProductColour[]): string {
  return colours
    .map((c) => c.name.trim())
    .filter(Boolean)
    .join(', ');
}

/**
 * Parses saved structured `products.colors` JSONB, or gracefully converts legacy
 * comma-separated `color_summary` text into structured colour chips when editing
 * older products.
 */
export function hydrateProductColours(
  savedColors: unknown,
  legacySummary: string | null | undefined,
  customColours: readonly SavedProductColour[] = [],
): SavedProductColour[] {
  const lookupByName = new Map<string, SavedProductColour>();
  for (const s of FASHION_COLOUR_LIBRARY) {
    lookupByName.set(s.name.toLowerCase(), { name: s.name, hex: s.hex, family: s.family });
  }
  for (const c of customColours) {
    lookupByName.set(c.name.toLowerCase(), { ...c, isCustom: true });
  }

  if (Array.isArray(savedColors) && savedColors.length > 0) {
    const out: SavedProductColour[] = [];
    const seen = new Set<string>();
    for (const item of savedColors) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as { name?: unknown; hex?: unknown; family?: unknown; isCustom?: unknown };
      const name = typeof obj.name === 'string' ? obj.name.trim() : '';
      const hex = typeof obj.hex === 'string' ? normalizeHex(obj.hex) : null;
      if (!name || !hex) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        name,
        hex,
        family: typeof obj.family === 'string' ? obj.family : undefined,
        isCustom: Boolean(obj.isCustom),
      });
    }
    if (out.length > 0) return out;
  }

  if (!legacySummary?.trim()) return [];
  const parts = legacySummary
    .split(/[,&/|]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const out: SavedProductColour[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const key = part.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const matched = lookupByName.get(key);
    out.push(
      matched
        ? matched
        : { name: part, hex: '#B59264', family: 'Custom', isCustom: true },
    );
  }
  return out;
}
