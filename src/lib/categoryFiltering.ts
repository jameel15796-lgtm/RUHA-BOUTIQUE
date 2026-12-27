import type { AdminCollectionRow } from '../pages/admin/AdminTypes';

export type ProductDepartment = 'clothing' | 'jewellery' | 'accessories';
export type ProductDivision = 'everyday' | 'signature' | '';

/**
 * Smart department + division category filtering for the Admin Product form.
 *
 * Rules:
 * - Women's Fashion (`clothing`) + Premium (`signature`): active clothing/signature categories only.
 * - Women's Fashion (`clothing`) + Regular (`everyday`): active clothing/everyday categories only.
 * - Jewellery (`jewellery`) + Premium (`signature`): active jewellery/signature categories only.
 * - Jewellery (`jewellery`) + Regular (`everyday`): active jewellery/everyday categories only.
 * - Accessories (`accessories`): active accessories categories (matches division if set on category).
 * - If a product is edited with an already-assigned category that became inactive, it remains
 *   selectable ONLY when `preserveCollectionId` matches so existing assignments are never broken.
 */
export function filterCollectionsForProduct(
  collections: AdminCollectionRow[],
  department: ProductDepartment,
  division: ProductDivision,
  preserveCollectionId?: string,
): AdminCollectionRow[] {
  return collections.filter((c) => {
    const isPreserved = Boolean(preserveCollectionId && c.id === preserveCollectionId);
    if (!isPreserved && c.is_active === false) return false;
    if (c.department !== department) return false;

    if (department === 'accessories') {
      if (!division) return true;
      return c.division === null || c.division === division;
    }

    if (!division) return true;
    return c.division === division;
  });
}

export function isCollectionCompatible(
  collection: AdminCollectionRow | undefined,
  department: ProductDepartment,
  division: ProductDivision,
): boolean {
  if (!collection) return false;
  if (collection.department !== department) return false;
  if (department === 'accessories') {
    if (!division) return true;
    return collection.division === null || collection.division === division;
  }
  if (!division) return true;
  return collection.division === division;
}

export function shouldShowDressLength(department: ProductDepartment): boolean {
  return department === 'clothing';
}

export function formatDepartmentLabel(department: ProductDepartment): string {
  if (department === 'clothing') return 'Women’s Fashion';
  if (department === 'jewellery') return 'Jewellery';
  return 'Accessories';
}

export function formatDivisionLabel(division: 'everyday' | 'signature' | null | undefined): string {
  if (division === 'signature') return 'Premium';
  if (division === 'everyday') return 'Regular';
  return 'All Ranges';
}

export function canSafelyDeleteCategory(assignedProductCount: number): boolean {
  return assignedProductCount === 0;
}
