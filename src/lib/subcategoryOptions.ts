/**
 * Category-dependent subcategory configuration for the RUHA BOUTIQUE Admin Panel.
 *
 * Every slug here matches the exact storefront `subcategory` values used in
 * `src/data/catalog.ts`, `src/data/dressDemoCatalog.ts`,
 * `src/data/jewelleryDemoCatalog.ts`, `src/pages/CollectionsPage.tsx`,
 * `src/pages/DressDepartmentPage.tsx`, and `src/pages/JewelleryDepartmentPage.tsx`.
 *
 * Database safety:
 * - Preserves `public.products.subcategory` column name unchanged.
 * - Strictly honours `202612200001_dress_lengths_and_admin_fields.sql` CHECK constraint:
 *   `printed-dresses` is NEVER paired with `signature`; `premium-dresses` is NEVER
 *   paired with `everyday`.
 */

import type { ProductDepartment, ProductDivision } from './categoryFiltering';

export interface SubcategoryOption {
  slug: string;
  label: string;
  divisions?: Array<'signature' | 'everyday'>;
}

export const CATEGORY_SUBCATEGORY_MAP: Readonly<Record<string, readonly SubcategoryOption[]>> =
  Object.freeze({
    // ---------- Women's Fashion — Premium ----------
    lehengas: [
      { slug: 'designer-lehengas', label: 'Designer Lehengas', divisions: ['signature'] },
      { slug: 'bridal-occasion', label: 'Bridal & Wedding', divisions: ['signature'] },
      { slug: 'festive-occasion-wear', label: 'Festive & Occasion Wear', divisions: ['signature'] },
    ],
    suits: [
      { slug: 'embroidered-suits', label: 'Embroidered Suits', divisions: ['signature'] },
      { slug: 'festive-occasion-wear', label: 'Festive & Occasion Wear', divisions: ['signature'] },
      { slug: 'bridal-occasion', label: 'Bridal & Wedding', divisions: ['signature'] },
      { slug: 'everyday-suits', label: 'Everyday Suits', divisions: ['everyday'] },
      { slug: 'kurta-sets', label: 'Kurta Sets', divisions: ['everyday'] },
      { slug: 'cotton-outfits', label: 'Cotton Outfits', divisions: ['everyday'] },
      { slug: 'affordable-festive', label: 'Festive Daywear', divisions: ['everyday'] },
    ],
    sarees: [
      { slug: 'luxury-sarees', label: 'Luxury Sarees', divisions: ['signature'] },
      { slug: 'bridal-occasion', label: 'Bridal & Wedding', divisions: ['signature'] },
      { slug: 'festive-occasion-wear', label: 'Festive & Occasion Wear', divisions: ['signature'] },
      { slug: 'casual-sarees', label: 'Casual Sarees', divisions: ['everyday'] },
    ],
    'premium-anarkali': [
      { slug: 'premium-anarkali', label: 'Premium Anarkali', divisions: ['signature'] },
      { slug: 'festive-occasion-wear', label: 'Festive & Occasion Wear', divisions: ['signature'] },
      { slug: 'bridal-occasion', label: 'Bridal & Wedding', divisions: ['signature'] },
    ],
    'designer-dupattas': [
      { slug: 'designer-dupattas', label: 'Designer Dupattas', divisions: ['signature'] },
      { slug: 'bridal-occasion', label: 'Bridal & Wedding', divisions: ['signature'] },
    ],
    'premium-dresses': [
      { slug: 'premium-dresses', label: 'Premium Dress', divisions: ['signature'] },
    ],

    // ---------- Women's Fashion — Regular ----------
    'regular-lehengas': [
      { slug: 'regular-lehengas', label: 'Regular Lehenga', divisions: ['everyday'] },
      { slug: 'affordable-festive', label: 'Festive Daywear', divisions: ['everyday'] },
    ],
    'regular-suits': [
      { slug: 'everyday-suits', label: 'Everyday Suits', divisions: ['everyday'] },
      { slug: 'kurta-sets', label: 'Kurta Sets', divisions: ['everyday'] },
      { slug: 'cotton-outfits', label: 'Cotton Outfits', divisions: ['everyday'] },
      { slug: 'affordable-festive', label: 'Festive Daywear', divisions: ['everyday'] },
    ],
    'regular-sarees': [
      { slug: 'casual-sarees', label: 'Casual Sarees', divisions: ['everyday'] },
      { slug: 'affordable-festive', label: 'Festive Daywear', divisions: ['everyday'] },
    ],
    'printed-dresses': [
      { slug: 'printed-dresses', label: 'Printed Dress', divisions: ['everyday'] },
    ],
    anarkali: [
      { slug: 'anarkali', label: 'Anarkali', divisions: ['everyday'] },
      { slug: 'affordable-festive', label: 'Festive Daywear', divisions: ['everyday'] },
    ],
    dupattas: [
      { slug: 'dupattas', label: 'Dupattas', divisions: ['everyday'] },
    ],

    // ---------- Jewellery ----------
    'premium-jewellery': [
      { slug: 'premium-necklaces', label: 'Premium Necklaces', divisions: ['signature'] },
      { slug: 'designer-earrings', label: 'Designer Earrings', divisions: ['signature'] },
      { slug: 'premium-jhumkas', label: 'Premium Jhumkas', divisions: ['signature'] },
      { slug: 'bridal-jewellery', label: 'Bridal Jewellery', divisions: ['signature'] },
      { slug: 'premium-bangles', label: 'Premium Bangles', divisions: ['signature'] },
      { slug: 'statement-rings', label: 'Statement Rings', divisions: ['signature'] },
      { slug: 'premium-maang-tikka', label: 'Maang Tikka', divisions: ['signature'] },
      { slug: 'luxury-bracelets', label: 'Luxury Bracelets', divisions: ['signature'] },
      { slug: 'statement-jewellery', label: 'Statement Jewellery', divisions: ['signature'] },
      { slug: 'festive-jewellery', label: 'Festive Jewellery', divisions: ['signature'] },
    ],
    'regular-jewellery': [
      { slug: 'regular-necklaces', label: 'Necklaces', divisions: ['everyday'] },
      { slug: 'regular-earrings', label: 'Earrings', divisions: ['everyday'] },
      { slug: 'regular-jhumkas', label: 'Jhumkas', divisions: ['everyday'] },
      { slug: 'regular-bangles', label: 'Bangles', divisions: ['everyday'] },
      { slug: 'regular-bracelets', label: 'Bracelets', divisions: ['everyday'] },
      { slug: 'regular-rings', label: 'Rings', divisions: ['everyday'] },
      { slug: 'regular-maang-tikka', label: 'Maang Tikka', divisions: ['everyday'] },
      { slug: 'everyday-jewellery', label: 'Everyday Jewellery', divisions: ['everyday'] },
    ],

    // ---------- Accessories ----------
    clutches: [
      { slug: 'clutches', label: 'Clutches' },
      { slug: 'occasion-accessories', label: 'Occasion Accessories' },
    ],
    'potli-bags': [
      { slug: 'potli-bags', label: 'Potli Bags' },
      { slug: 'occasion-accessories', label: 'Occasion Accessories' },
    ],
    'fashion-accessories': [
      { slug: 'fashion-accessories', label: 'Fashion Accessories' },
      { slug: 'dupattas', label: 'Dupattas' },
    ],
    'occasion-accessories': [
      { slug: 'occasion-accessories', label: 'Occasion Accessories' },
      { slug: 'clutches', label: 'Clutches' },
      { slug: 'potli-bags', label: 'Potli Bags' },
      { slug: 'dupattas', label: 'Dupattas' },
    ],
  });

export function formatSubcategorySlugLabel(slug: string): string {
  return slug
    .trim()
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export interface CategoryLike {
  slug: string;
  title: string;
  department?: ProductDepartment;
  division?: 'everyday' | 'signature' | null;
}

/**
 * Returns the valid subcategory options for a given category (and optional division).
 *
 * - Never returns subcategories belonging to a different category.
 * - Falls back safely to the category's own slug/title when no sub-items are configured.
 * - Preserves an existing product's saved subcategory ONLY when `preserveSavedSlug` is
 *   passed (i.e. while editing a product on its original saved category).
 */
export function getSubcategoryOptionsForCategory(
  category: CategoryLike | null | undefined,
  division: ProductDivision = '',
  preserveSavedSlug?: string | null,
): Array<{ slug: string; label: string }> {
  if (!category) return [];
  const key = category.slug.trim().toLowerCase();
  const rawList = Object.prototype.hasOwnProperty.call(CATEGORY_SUBCATEGORY_MAP, key)
    ? CATEGORY_SUBCATEGORY_MAP[key]
    : undefined;

  let options: Array<{ slug: string; label: string }> = [];
  if (rawList && rawList.length > 0) {
    const filtered = division
      ? rawList.filter((opt) => !opt.divisions || opt.divisions.includes(division))
      : rawList;
    options = (filtered.length > 0 ? filtered : rawList).map(({ slug, label }) => ({ slug, label }));
  } else {
    options = [{ slug: category.slug, label: category.title }];
  }

  const saved = (preserveSavedSlug || '').trim();
  if (saved && !options.some((o) => o.slug === saved)) {
    options = [
      { slug: saved, label: `${formatSubcategorySlugLabel(saved)} (Saved)` },
      ...options,
    ];
  }

  return options;
}

/**
 * Computes the safe next subcategory slug when the admin selects a new category.
 * Always resets to the new category's default option (or category slug) — never
 * retains a previous unrelated category's subcategory.
 */
export function getDefaultSubcategoryForCategory(
  category: CategoryLike | null | undefined,
  division: ProductDivision = '',
): string {
  const options = getSubcategoryOptionsForCategory(category, division);
  return options[0]?.slug || '';
}
