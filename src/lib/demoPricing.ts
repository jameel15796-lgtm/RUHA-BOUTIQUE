import type { CreationItem } from '../data/catalog';
import {
  ACCESSORY_SIZE_OPTIONS,
  type GarmentSize,
  JEWELLERY_SIZE_OPTIONS,
  SAREE_SIZE_OPTIONS,
  STANDARD_GARMENT_SIZES,
} from '../types/commerce';

/**
 * TEMPORARY EDITABLE DEMO INR PRICING & DEFAULT CONFIGURABLE SIZES
 * ------------------------------------------------------------------
 * Used ONLY when a product does not yet have a live Supabase `price_minor`
 * or custom `product_variants` configured through the Admin Panel.
 *
 * Every amount is stored in integer paise (`₹1,999` = `199900`) and clearly
 * flagged with `isDemoPrice: true` so live Supabase Admin prices always take
 * priority automatically with zero code changes.
 *
 * Zero fake stock counts are invented here (`stockQuantity` remains `null`).
 */

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickStep(code: string, optionsRupees: number[]): number {
  const idx = stableHash(code) % optionsRupees.length;
  return optionsRupees[idx] * 100;
}

export function getDemoPriceMinorINR(item: CreationItem): number {
  const code = item.referenceCode || item.id;
  const isPremium = item.division === 'signature';

  if (item.department === 'jewellery') {
    if (item.subcategory === 'bridal-jewellery') {
      return pickStep(code, [8999, 10499, 12999, 14999]);
    }
    if (isPremium || item.priceTier === 'statement') {
      return pickStep(code, [2999, 3499, 4299, 4999, 5999, 7499]);
    }
    if (item.priceTier === 'elevated') {
      return pickStep(code, [1199, 1499, 1799, 1999]);
    }
    return pickStep(code, [499, 649, 799, 999, 1199]);
  }

  if (item.department === 'accessories') {
    return pickStep(code, isPremium ? [1899, 2499, 2999] : [699, 899, 1199, 1499]);
  }

  // Clothing
  if (item.subcategory === 'printed-dresses') {
    if (item.dressLength === 'short') return pickStep(code, [1299, 1499, 1699]);
    if (item.dressLength === 'knee-length') return pickStep(code, [1499, 1699, 1899]);
    if (item.dressLength === 'midi') return pickStep(code, [1699, 1899, 2099]);
    return pickStep(code, [1899, 2099, 2299, 2499]);
  }

  if (item.subcategory === 'premium-dresses') {
    if (item.dressLength === 'short') return pickStep(code, [4999, 5499, 5999]);
    if (item.dressLength === 'knee-length') return pickStep(code, [5999, 6499, 6999]);
    if (item.dressLength === 'midi') return pickStep(code, [6999, 7499, 8499]);
    return pickStep(code, [8499, 9499, 10999]);
  }

  if (item.collection === 'lehengas') {
    if (item.subcategory === 'bridal-occasion') {
      return pickStep(code, [38999, 44999, 52000, 62000]);
    }
    return pickStep(code, [22999, 26999, 31500, 36999]);
  }

  if (item.collection === 'sarees') {
    return isPremium
      ? pickStep(code, [8999, 11499, 13999, 16999, 18500])
      : pickStep(code, [2499, 2899, 3299, 3799]);
  }

  if (item.subcategory === 'dupattas' || item.subcategory === 'designer-dupattas') {
    return isPremium
      ? pickStep(code, [2999, 3799, 4499, 5299])
      : pickStep(code, [899, 1099, 1299, 1599]);
  }

  // Suits, Kurta Sets, Cotton Outfits, Anarkali
  if (isPremium) {
    return pickStep(code, [6999, 8499, 9999, 11999]);
  }
  return pickStep(code, [1899, 2299, 2599, 2999, 3499]);
}

/**
 * Default configurable sizes per product type when Supabase `product_variants`
 * has not yet been supplied via the Admin Panel.
 */
export function getDefaultConfigurableSizes(item: CreationItem): GarmentSize[] {
  if (item.department === 'jewellery') {
    return [...JEWELLERY_SIZE_OPTIONS];
  }
  if (item.department === 'accessories') {
    return [...ACCESSORY_SIZE_OPTIONS];
  }
  if (item.collection === 'sarees') {
    return [...SAREE_SIZE_OPTIONS];
  }
  if (item.subcategory === 'dupattas' || item.subcategory === 'designer-dupattas') {
    return ['Free Size'];
  }
  return [...STANDARD_GARMENT_SIZES];
}
