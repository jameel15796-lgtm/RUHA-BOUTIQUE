import type { CreationItem, CollectionSlug, DressLengthSlug, OccasionSlug, PriceTier } from '../data/catalog';
import type { ProductVariant, SaleMode } from '../types/commerce';
import { formatColourSummary, normalizeHex } from './colourPalette';

/**
 * Optional read-only Supabase public storefront client (anon/publishable key ONLY).
 * Never put `SUPABASE_SERVICE_ROLE_KEY` in Vite env vars.
 *
 * Expected public Vite env vars when connecting live Supabase:
 * - `VITE_SUPABASE_URL`
 * - `VITE_SUPABASE_ANON_KEY`
 *
 * Reads ONLY published, non-archived rows allowed by Supabase RLS policies.
 */

interface SupabaseProductMediaRow {
  r2_object_key: string;
  alt_text?: string | null;
  caption?: string | null;
  is_detail?: boolean | null;
  visibility?: string | null;
  sort_order?: number | null;
}

interface SupabaseVariantRow {
  id: string;
  sku?: string | null;
  size_label: string;
  price_minor?: number | null;
  currency_code?: string | null;
  stock_quantity?: number | null;
  sort_order?: number | null;
  is_active?: boolean | null;
}

interface SupabaseCollectionRow {
  slug?: string | null;
  title?: string | null;
}

interface SupabaseProductRow {
  id: string;
  reference_code: string;
  slug: string;
  name: string;
  department?: string | null;
  division?: string | null;
  subcategory?: string | null;
  dress_length?: string | null;
  occasions?: string[] | null;
  price_tier?: string | null;
  is_featured?: boolean | null;
  short_note?: string | null;
  description?: string | null;
  craftsmanship_note?: string | null;
  fabric_status?: string | null;
  embroidery_status?: string | null;
  availability_status?: string | null;
  badge_label?: string | null;
  color_summary?: string | null;
  colors?: Array<{ name?: unknown; hex?: unknown }> | null;
  sizes?: string[] | null;
  price_minor?: number | null;
  sale_price_minor?: number | null;
  currency_code?: string | null;
  currency?: string | null;
  stock_quantity?: number | null;
  track_inventory?: boolean | null;
  sale_mode?: string | null;
  wholesale_min_qty?: number | null;
  is_best_seller?: boolean | null;
  is_placeholder_preview?: boolean | null;
  components?: string[] | null;
  care_instructions?: string | null;
  material_status?: string | null;
  finish_status?: string | null;
  stone_details?: string | null;
  dimensions_text?: string | null;
  weight_text?: string | null;
  collections?: SupabaseCollectionRow | null;
  product_variants?: SupabaseVariantRow[] | null;
  product_media?: SupabaseProductMediaRow[] | null;
}

export function isSupabaseStorefrontConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && /^https:\/\//i.test(url));
}

function buildPublicMediaUrl(r2ObjectKey: string): string {
  const base = (import.meta.env.VITE_MEDIA_PUBLIC_BASE_URL || '').replace(/\/$/, '');
  if (!base) return '/images/collection-suits.jpg';
  if (/^https:\/\//i.test(r2ObjectKey)) return r2ObjectKey;
  return `${base}/${r2ObjectKey.replace(/^\/+/, '')}`;
}

function normalizeSaleMode(raw?: string | null): SaleMode {
  if (raw === 'standard' || raw === 'custom_made' || raw === 'wholesale' || raw === 'enquiry_only') {
    return raw;
  }
  return 'enquiry_only';
}

function normalizeDepartment(raw?: string | null): 'clothing' | 'jewellery' | 'accessories' {
  if (raw === 'jewellery' || raw === 'accessories') return raw;
  return 'clothing';
}

function normalizeDivision(raw?: string | null): 'everyday' | 'signature' | undefined {
  if (raw === 'everyday' || raw === 'signature') return raw;
  return undefined;
}

function normalizePriceTier(raw?: string | null): PriceTier {
  if (raw === 'accessible' || raw === 'statement') return raw;
  return 'elevated';
}

function mapRowToCreationItem(row: SupabaseProductRow): CreationItem {
  const department = normalizeDepartment(row.department);
  const collectionSlug = (row.collections?.slug || (department === 'clothing' ? 'suits' : department)) as
    | CollectionSlug
    | 'jewellery'
    | 'accessories';
  const currencyCode = (row.currency_code || row.currency || 'INR').toUpperCase();
  const saleMode = normalizeSaleMode(row.sale_mode);

  const rawVariants = Array.isArray(row.product_variants) ? [...row.product_variants] : [];
  rawVariants.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const variants: ProductVariant[] =
    rawVariants.length > 0
      ? rawVariants
          .filter((v) => v.is_active !== false)
          .map((v) => ({
            id: v.id,
            sku: v.sku || undefined,
            size: v.size_label,
            priceMinor: typeof v.price_minor === 'number' ? v.price_minor : null,
            currencyCode: (v.currency_code || currencyCode).toUpperCase(),
            stockQuantity:
              row.track_inventory === false
                ? null
                : typeof v.stock_quantity === 'number'
                  ? v.stock_quantity
                  : null,
            isActive: v.is_active !== false,
          }))
      : (row.sizes || []).map((size) => ({
          size,
          priceMinor: null,
          currencyCode,
          stockQuantity:
            row.track_inventory === false
              ? null
              : typeof row.stock_quantity === 'number'
                ? row.stock_quantity
                : null,
          isActive: true,
        }));

  const sortedMedia = (row.product_media || [])
    .filter((m) => m.visibility !== 'private')
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const images =
    sortedMedia.length > 0
      ? sortedMedia.map((m) => ({
          src: buildPublicMediaUrl(m.r2_object_key),
          alt: m.alt_text || row.name,
          caption: m.caption || row.name,
          isDetail: Boolean(m.is_detail),
        }))
      : [
          {
            src: '/images/collection-suits.jpg',
            alt: row.name,
            caption: row.name,
          },
        ];

  const structuredColors = Array.isArray(row.colors)
    ? row.colors
        .map((c) => {
          const name = typeof c?.name === 'string' ? c.name.trim() : '';
          const hex = typeof c?.hex === 'string' ? normalizeHex(c.hex) : null;
          return name && hex ? { name, hex } : null;
        })
        .filter((c): c is { name: string; hex: string } => c !== null)
    : [];
  const rawSummary = (row.color_summary || '').trim();
  const safeColorSummary =
    structuredColors.length > 0
      ? formatColourSummary(structuredColors)
      : rawSummary.startsWith('[') || rawSummary.startsWith('{')
        ? ''
        : rawSummary;

  return {
    id: row.id,
    supabaseProductId: row.id,
    slug: row.slug,
    name: row.name,
    referenceCode: row.reference_code,
    department,
    division: normalizeDivision(row.division),
    collection: collectionSlug,
    subcategory: row.subcategory || collectionSlug,
    dressLength: (row.dress_length || undefined) as DressLengthSlug | undefined,
    occasions: (Array.isArray(row.occasions) ? row.occasions : []) as OccasionSlug[],
    priceTier: normalizePriceTier(row.price_tier),
    featured: Boolean(row.is_featured || row.is_best_seller),
    newEdition: false,
    colorSummary: safeColorSummary,
    colors: structuredColors.length > 0 ? structuredColors : undefined,
    shortNote: row.short_note || '',
    description: row.description || '',
    craftsmanshipNote: row.craftsmanship_note || '',
    fabricStatus: row.fabric_status || 'Confirmed upon enquiry',
    embroideryStatus: row.embroidery_status || 'Confirmed upon enquiry',
    availabilityStatus: row.availability_status || 'Confirmed upon enquiry',
    priceStatus: typeof row.price_minor === 'number' ? '' : 'Price on enquiry',
    badgeLabel: row.badge_label || (row.is_best_seller ? 'Best Seller' : 'Live Catalogue'),
    sizes: variants.map((v) => v.size),
    variants,
    priceMinor:
      typeof row.sale_price_minor === 'number' && row.sale_price_minor >= 0
        ? row.sale_price_minor
        : typeof row.price_minor === 'number'
          ? row.price_minor
          : null,
    currencyCode,
    stockQuantity:
      row.track_inventory === false
        ? null
        : typeof row.stock_quantity === 'number'
          ? row.stock_quantity
          : null,
    trackInventory: row.track_inventory !== false,
    saleMode,
    wholesaleMinQty:
      typeof row.wholesale_min_qty === 'number' ? row.wholesale_min_qty : undefined,
    materialStatus: row.material_status || undefined,
    finishStatus: row.finish_status || undefined,
    stoneDetailsStatus: row.stone_details || undefined,
    dimensionsStatus: row.dimensions_text || undefined,
    weightStatus: row.weight_text || undefined,
    components: Array.isArray(row.components) ? row.components : undefined,
    careInstructions: row.care_instructions || undefined,
    images,
    isPlaceholderPreview: Boolean(row.is_placeholder_preview),
  };
}

/**
 * Fetches published, non-archived products from Supabase PostgREST using the
 * public anon key (strictly governed by RLS). Returns `null` when unconfigured
 * or if the remote fetch fails, allowing graceful fallback without faking data.
 */
export interface PublicHomepageBanner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  sortOrder: number;
}

/**
 * Fetches active homepage hero banners from Supabase (`public.homepage_banners`).
 * Returns `null` when unconfigured, empty, or unreachable so the storefront
 * cleanly retains its approved default hero slides.
 */
export async function fetchActiveHomepageBanners(): Promise<PublicHomepageBanner[] | null> {
  if (!isSupabaseStorefrontConfigured()) return null;
  const baseUrl = String(import.meta.env.VITE_SUPABASE_URL).replace(/\/$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY);
  try {
    const res = await fetch(
      `${baseUrl}/rest/v1/homepage_banners?is_active=eq.true&order=sort_order.asc&select=id,eyebrow,title,subtitle,image_url,cta_label,cta_link,secondary_label,secondary_link,sort_order`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          Accept: 'application/json',
        },
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      id: string;
      eyebrow: string;
      title: string;
      subtitle: string;
      image_url: string;
      cta_label: string;
      cta_link: string;
      secondary_label: string;
      secondary_link: string;
      sort_order: number;
    }>;
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const isSafeUrl = (u: string | null | undefined): boolean => {
      if (!u) return false;
      const t = u.trim();
      if (t.startsWith('/') && !t.startsWith('//')) return true;
      return /^https:\/\/[^\s]+$/i.test(t);
    };
    return rows
      .filter((r) => isSafeUrl(r.image_url))
      .map((r) => ({
        id: r.id,
        eyebrow: r.eyebrow || '',
        title: r.title,
        subtitle: r.subtitle || '',
        imageUrl: r.image_url,
        ctaLabel: r.cta_label || 'Explore Collection',
        ctaLink: isSafeUrl(r.cta_link) ? r.cta_link : '/collections',
        secondaryLabel: r.secondary_label || '',
        secondaryLink: isSafeUrl(r.secondary_link) ? r.secondary_link : '',
        sortOrder: r.sort_order ?? 0,
      }));
  } catch {
    return null;
  }
}

export async function fetchPublishedSupabaseProducts(): Promise<CreationItem[] | null> {
  if (!isSupabaseStorefrontConfigured()) return null;

  const baseUrl = String(import.meta.env.VITE_SUPABASE_URL).replace(/\/$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY);
  const select = [
    'id,reference_code,slug,name,department,division,subcategory,dress_length',
    'occasions,price_tier,is_featured,short_note,description,craftsmanship_note',
    'fabric_status,embroidery_status,availability_status,badge_label,color_summary,colors',
    'sizes,price_minor,sale_price_minor,currency_code,currency,stock_quantity,track_inventory',
    'sale_mode,wholesale_min_qty,is_best_seller,is_placeholder_preview,components,care_instructions',
    'material_status,finish_status,stone_details,dimensions_text,weight_text',
    'collections(slug,title)',
    'product_variants(id,sku,size_label,price_minor,currency_code,stock_quantity,sort_order,is_active)',
    'product_media(r2_object_key,alt_text,caption,is_detail,visibility,sort_order)',
  ].join(',');

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(
      `${baseUrl}/rest/v1/products?is_published=eq.true&is_archived=eq.false&order=is_featured.desc,updated_at.desc&select=${encodeURIComponent(select)}`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as SupabaseProductRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map(mapRowToCreationItem);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}
