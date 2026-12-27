import type { CreationItem } from '../data/catalog';
import { getDefaultConfigurableSizes, getDemoPriceMinorINR } from './demoPricing';
import {
  type ProductVariant,
  type ResolvedPrice,
  type ResolvedStock,
  type SaleMode,
  STANDARD_GARMENT_SIZES,
} from '../types/commerce';

const LOW_STOCK_THRESHOLD = 3;

const CURRENCY_LOCALES: Record<string, string> = {
  INR: 'en-IN',
  GBP: 'en-GB',
  USD: 'en-US',
  CAD: 'en-CA',
  AUD: 'en-AU',
};

const SIZE_DISPLAY_MAP: Record<string, string> = {
  Small: 'S',
  Medium: 'M',
  Large: 'L',
  '2XL': 'XXL',
};

/**
 * Formats an integer minor-unit amount (paise / cents) using Intl.NumberFormat.
 * Returns `null` when price is missing, negative, or non-finite.
 */
export function formatPriceMinor(
  priceMinor: number | null | undefined,
  currencyCode = 'INR',
): string | null {
  if (typeof priceMinor !== 'number' || !Number.isFinite(priceMinor) || priceMinor < 0) {
    return null;
  }
  const code = (currencyCode || 'INR').toUpperCase();
  const locale = CURRENCY_LOCALES[code] || 'en-IN';
  const major = priceMinor / 100;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: major % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${code} ${major.toFixed(major % 1 === 0 ? 0 : 2)}`;
  }
}

export function getDisplaySizeLabel(size: string): string {
  return SIZE_DISPLAY_MAP[size] || size;
}

export function getEffectiveSaleMode(item: CreationItem): SaleMode {
  if (item.saleMode) return item.saleMode;
  return 'standard';
}

export function getProductVariants(item: CreationItem): ProductVariant[] {
  if (item.variants && item.variants.length > 0) {
    return item.variants.filter((v) => v.isActive !== false);
  }
  // If product has explicitly configured custom sizes beyond legacy S/M/L, honour them;
  // otherwise expose full XS–5XL (or saree Free Size/Blouse sizes, or jewellery Free Size/Adjustable).
  const isLegacyOnly =
    item.sizes.length === 0 ||
    (item.sizes.length === 3 &&
      item.sizes.includes('Small') &&
      item.sizes.includes('Medium') &&
      item.sizes.includes('Large'));

  const sizes = isLegacyOnly ? getDefaultConfigurableSizes(item) : item.sizes;
  return sizes.map((size) => ({
    size,
    priceMinor: null,
    currencyCode: item.currencyCode || 'INR',
    stockQuantity: null,
    isActive: true,
  }));
}

export function findVariantForSize(
  item: CreationItem,
  selectedSize?: string,
): ProductVariant | undefined {
  const variants = getProductVariants(item);
  if (variants.length === 0) return undefined;
  if (!selectedSize) return variants[0];
  return (
    variants.find((v) => v.size === selectedSize) ||
    variants.find((v) => getDisplaySizeLabel(v.size) === getDisplaySizeLabel(selectedSize))
  );
}

/**
 * Resolves the real Supabase price if present; otherwise falls back to the
 * editable temporary demo INR price (`isDemoPrice: true`).
 */
export function resolveProductPrice(
  item: CreationItem,
  selectedSize?: string,
): ResolvedPrice {
  const variant = findVariantForSize(item, selectedSize);
  const currencyCode = (variant?.currencyCode || item.currencyCode || 'INR').toUpperCase();

  if (variant && typeof variant.priceMinor === 'number') {
    const formatted = formatPriceMinor(variant.priceMinor, currencyCode);
    return {
      priceMinor: variant.priceMinor,
      currencyCode,
      formatted,
      label: formatted ?? 'Price on enquiry',
      isDemoPrice: false,
    };
  }

  if (typeof item.priceMinor === 'number') {
    const formatted = formatPriceMinor(item.priceMinor, currencyCode);
    return {
      priceMinor: item.priceMinor,
      currencyCode,
      formatted,
      label: formatted ?? 'Price on enquiry',
      isDemoPrice: false,
    };
  }

  const demoMinor = getDemoPriceMinorINR(item);
  const formatted = formatPriceMinor(demoMinor, 'INR');
  return {
    priceMinor: demoMinor,
    currencyCode: 'INR',
    formatted,
    label: formatted ?? 'Price on enquiry',
    isDemoPrice: true,
  };
}

export function resolveProductStock(
  item: CreationItem,
  selectedSize?: string,
): ResolvedStock {
  const saleMode = getEffectiveSaleMode(item);

  if (saleMode === 'custom_made') {
    return {
      kind: 'made_to_order',
      quantity: null,
      label: 'Made to order — custom sizing available',
      purchasable: false,
    };
  }

  if (saleMode === 'wholesale') {
    const minQty = item.wholesaleMinQty && item.wholesaleMinQty > 1 ? item.wholesaleMinQty : null;
    return {
      kind: 'made_to_order',
      quantity: null,
      label: minQty
        ? `Wholesale enquiry (MOQ ${minQty} pcs)`
        : 'Wholesale — enquire on WhatsApp',
      purchasable: false,
    };
  }

  const variant = findVariantForSize(item, selectedSize);
  const stockQuantity =
    variant && typeof variant.stockQuantity === 'number'
      ? variant.stockQuantity
      : typeof item.stockQuantity === 'number'
        ? item.stockQuantity
        : null;

  if (stockQuantity === null) {
    return {
      kind: 'unverified',
      quantity: null,
      label: 'Available to order — stock confirmed before dispatch',
      purchasable: false,
    };
  }

  if (stockQuantity <= 0) {
    return {
      kind: 'out_of_stock',
      quantity: 0,
      label: 'Out of stock',
      purchasable: false,
    };
  }

  if (stockQuantity <= LOW_STOCK_THRESHOLD) {
    return {
      kind: 'low_stock',
      quantity: stockQuantity,
      label: `Only ${stockQuantity} left in stock`,
      purchasable: true,
    };
  }

  return {
    kind: 'in_stock',
    quantity: stockQuantity,
    label: `In stock (${stockQuantity} available)`,
    purchasable: true,
  };
}

export function isProductOnlinePurchasable(
  item: CreationItem,
  selectedSize?: string,
): boolean {
  if (getEffectiveSaleMode(item) !== 'standard') return false;
  const price = resolveProductPrice(item, selectedSize);
  if (price.priceMinor === null || price.isDemoPrice) return false;
  const stock = resolveProductStock(item, selectedSize);
  return stock.purchasable;
}

export function getSizeRangeSummary(item: CreationItem): string | null {
  const variants = getProductVariants(item);
  if (variants.length === 0) return null;
  if (item.collection === 'sarees') {
    return 'Free Size · Blouse XS–5XL';
  }
  const labels = variants.map((v) => getDisplaySizeLabel(v.size));
  const orderedIndices = labels
    .map((label) => (STANDARD_GARMENT_SIZES as readonly string[]).indexOf(label))
    .filter((i) => i >= 0);

  if (orderedIndices.length === labels.length && labels.length >= 3) {
    const minIdx = Math.min(...orderedIndices);
    const maxIdx = Math.max(...orderedIndices);
    return `Sizes ${STANDARD_GARMENT_SIZES[minIdx]}–${STANDARD_GARMENT_SIZES[maxIdx]}`;
  }
  return `Sizes: ${labels.slice(0, 4).join(' · ')}${labels.length > 4 ? '…' : ''}`;
}
