import type { SupabaseSession } from './supabaseAuth';
import { formatColourSummary, normalizeHex, type SavedProductColour } from './colourPalette';
import { computeNextSku } from './skuGenerator';
import type {
  AdminAuditLogRow,
  AdminBannerRow,
  AdminCollectionRow,
  AdminCustomerRow,
  AdminEnquiryRow,
  AdminMediaRow,
  AdminOrderRow,
  AdminPermissionKey,
  AdminProductRow,
  AdminReturnRow,
  AdminRole,
  AdminUserProfile,
  AdminVariantRow,
  AnnouncementBarSetting,
  PaymentSettingsValue,
  ReturnPolicySetting,
} from '../pages/admin/AdminTypes';

/**
 * Production Admin Panel Supabase REST & Workers client.
 * Uses ONLY public `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` and the
 * verified admin/staff Bearer JWT. NEVER contains or requests `service_role`.
 * Every write is strictly enforced by Supabase RLS & Workers authorization.
 */

function getEnv(): { url: string; anonKey: string; apiUrl: string; mediaBaseUrl: string } | null {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const apiUrl = String(import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
  const mediaBaseUrl = String(import.meta.env.VITE_MEDIA_PUBLIC_BASE_URL || '').trim().replace(/\/$/, '');
  if (!url || !anonKey || !/^https:\/\//i.test(url)) return null;
  return { url, anonKey, apiUrl, mediaBaseUrl };
}

function sanitizeSearchTerm(raw: string): string {
  return raw.trim().replace(/[(),*%"\\]/g, '').slice(0, 80);
}

function isSafeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  return /^https:\/\/[^\s]+$/i.test(trimmed);
}

function assertSafeUrl(raw: string | undefined, fieldLabel: string): void {
  if (raw && !isSafeUrl(raw)) {
    throw new Error(`${fieldLabel} must start with https:// or a relative / path.`);
  }
}

export function isAdminBackendConfigured(): boolean {
  return getEnv() !== null;
}

export function isMediaUploadConfigured(): boolean {
  const env = getEnv();
  return Boolean(env && /^https:\/\//i.test(env.apiUrl));
}

export function isMediaPreviewConfigured(): boolean {
  const env = getEnv();
  return Boolean(env && /^https:\/\//i.test(env.mediaBaseUrl));
}

export function getPublicMediaUrl(r2ObjectKey: string): string | null {
  if (/^https:\/\//i.test(r2ObjectKey)) return r2ObjectKey;
  if (r2ObjectKey.startsWith('/')) return r2ObjectKey;
  const env = getEnv();
  if (!env || !/^https:\/\//i.test(env.mediaBaseUrl)) return null;
  return `${env.mediaBaseUrl}/${r2ObjectKey.replace(/^\/+/, '')}`;
}

export function isSessionExpired(session: SupabaseSession | null): boolean {
  if (!session) return true;
  return Date.now() >= session.expiresAt;
}

export function canAccess(
  profile: AdminUserProfile | null,
  perm: AdminPermissionKey,
): boolean {
  if (!profile) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'staff') {
    const raw = profile.permissions?.[perm] as unknown;
    return raw === true || raw === 'true';
  }
  return false;
}

async function readSupabaseError(res: Response, fallback: string): Promise<string> {
  const text = await res.text().catch(() => '');
  if (!text) return `${fallback} (HTTP ${res.status})`;
  try {
    const parsed = JSON.parse(text) as { message?: string; error?: string; hint?: string; details?: string };
    const detail = parsed.message || parsed.error || parsed.details || '';
    if (res.status === 401) return 'Session expired or unauthorized. Please sign in again.';
    if (res.status === 403) return detail || 'Permission denied by database security policy.';
    return detail ? `${fallback}: ${detail}` : `${fallback} (HTTP ${res.status})`;
  } catch {
    if (res.status === 401) return 'Session expired or unauthorized. Please sign in again.';
    if (res.status === 403) return 'Permission denied by database security policy.';
    return `${fallback} (HTTP ${res.status})`;
  }
}

async function sbFetch(
  session: SupabaseSession,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const env = getEnv();
  if (!env) throw new Error('Supabase URL and public anon key are not configured.');
  if (isSessionExpired(session)) {
    throw new Error('Your admin session has expired. Please sign in again.');
  }
  const headers = new Headers(init.headers);
  headers.set('apikey', env.anonKey);
  headers.set('Authorization', `Bearer ${session.accessToken}`);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(`${env.url}${path}`, { ...init, headers });
}

const ADMIN_USERNAME_EMAIL_MAP: Readonly<Record<string, string>> = Object.freeze({
  ruhaadmin: 'jameel15796@gmail.com',
});

export function resolveAdminLoginIdentifier(identifier: string): string | null {
  const cleaned = identifier.trim().toLowerCase();
  if (!cleaned) return null;
  if (Object.prototype.hasOwnProperty.call(ADMIN_USERNAME_EMAIL_MAP, cleaned)) {
    return ADMIN_USERNAME_EMAIL_MAP[cleaned];
  }
  // Allow staff accounts to continue authenticating with their registered email if needed.
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned) && cleaned.length <= 160) {
    return cleaned;
  }
  return null;
}

export async function signInAdminWithPassword(
  identifier: string,
  password: string,
): Promise<{ ok: boolean; session?: SupabaseSession; profile?: AdminUserProfile; message: string }> {
  const env = getEnv();
  if (!env) {
    return {
      ok: false,
      message: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first.',
    };
  }
  const resolvedEmail = resolveAdminLoginIdentifier(identifier);
  if (!resolvedEmail || !password) {
    return { ok: false, message: 'Invalid admin username or password.' };
  }
  try {
    const res = await fetch(`${env.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: env.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: resolvedEmail, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string; email?: string };
      error_description?: string;
      msg?: string;
    };
    if (!res.ok || !data.access_token || !data.user?.id) {
      return { ok: false, message: 'Invalid admin username or password.' };
    }
    const session: SupabaseSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || '',
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      userId: data.user.id,
      email: data.user.email || resolvedEmail,
    };
    const profile = await fetchAdminProfile(session);
    if (!profile || (profile.role !== 'admin' && profile.role !== 'staff')) {
      return {
        ok: false,
        message: 'Access denied. This account does not have Owner or Staff permissions.',
      };
    }
    return { ok: true, session, profile, message: 'Signed in successfully.' };
  } catch {
    return { ok: false, message: 'Network error contacting authentication server.' };
  }
}

export async function fetchAdminProfile(session: SupabaseSession): Promise<AdminUserProfile | null> {
  if (isSessionExpired(session)) return null;
  const res = await sbFetch(
    session,
    `/rest/v1/profiles?id=eq.${encodeURIComponent(session.userId)}&select=id,email,full_name,phone,role,permissions&limit=1`,
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{
    id: string;
    email: string | null;
    full_name: string | null;
    phone: string | null;
    role: AdminRole;
    permissions: Partial<Record<AdminPermissionKey, boolean>> | null;
  }>;
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email || session.email,
    fullName: row.full_name || '',
    phone: row.phone || '',
    role: row.role,
    permissions: row.permissions || {},
  };
}

export async function logAdminActivity(
  session: SupabaseSession,
  action: string,
  entityType: string,
  entityId?: string,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  await sbFetch(session, '/rest/v1/audit_logs', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      actor_id: session.userId,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      metadata,
    }),
  }).catch(() => {});
}

// ---------- Collections / Categories ----------
export async function fetchAllCollections(session: SupabaseSession): Promise<AdminCollectionRow[]> {
  const res = await sbFetch(
    session,
    '/rest/v1/collections?order=sort_order.asc,title.asc&select=id,slug,title,short_description,department,division,parent_id,image_url,sort_order,is_active,is_hidden',
  );
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load categories'));
  return (await res.json()) as AdminCollectionRow[];
}

export async function upsertCollection(
  session: SupabaseSession,
  payload: Partial<AdminCollectionRow> & { slug: string; title: string },
): Promise<AdminCollectionRow> {
  const isEdit = Boolean(payload.id);
  const path = isEdit
    ? `/rest/v1/collections?id=eq.${encodeURIComponent(payload.id!)}`
    : '/rest/v1/collections';
  const body = { ...payload };
  delete body.id;
  if (body.parent_id === '') body.parent_id = null;
  assertSafeUrl(body.image_url, 'Category image URL');
  const res = await sbFetch(session, path, {
    method: isEdit ? 'PATCH' : 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to save category'));
  const rows = (await res.json()) as AdminCollectionRow[];
  await logAdminActivity(session, isEdit ? 'category.updated' : 'category.created', 'collections', rows[0]?.id, {
    slug: payload.slug,
    department: payload.department,
    division: payload.division,
    parent_id: payload.parent_id ?? null,
  });
  return rows[0];
}

export async function deleteCollection(session: SupabaseSession, id: string): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/collections?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error(await readSupabaseError(res, 'Cannot delete category (it may still have assigned products)'));
  }
  await logAdminActivity(session, 'category.deleted', 'collections', id);
}

export async function reassignProductCategory(
  session: SupabaseSession,
  productId: string,
  collectionId: string,
): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ collection_id: collectionId }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to reassign product category'));
  await logAdminActivity(session, 'product.category_reassigned', 'products', productId, { collectionId });
}

// ---------- Category-Based Sequential SKU Allocation ----------
export function isDuplicateSkuError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return /products_reference_code_key|duplicate key.*reference_code|23505|HTTP 409/i.test(msg);
}

async function fetchExistingSkusForPrefix(
  session: SupabaseSession,
  prefix: string,
): Promise<string[]> {
  const cleanPrefix = prefix.trim().toUpperCase();
  const res = await sbFetch(
    session,
    `/rest/v1/products?reference_code=ilike.${encodeURIComponent(`RUH-${cleanPrefix}-*`)}&select=reference_code&limit=5000`,
  );
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to check existing SKUs'));
  const rows = (await res.json()) as Array<{ reference_code?: string | null }>;
  return rows.map((r) => (r.reference_code || '').trim()).filter(Boolean);
}

let skuPeekRpcAvailable: boolean | null = null;
let skuAllocateRpcAvailable: boolean | null = null;

/**
 * Read-only preview of the next sequential SKU for a category prefix.
 * Uses `peek_next_product_sku` RPC when deployed, and caches 404/missing-RPC
 * detection so the fallback PostgREST scan runs cleanly with zero repeated 404 noise.
 */
export async function fetchNextSkuPreview(
  session: SupabaseSession,
  prefix: string,
): Promise<string> {
  const cleanPrefix = prefix.trim().toUpperCase();
  if (skuPeekRpcAvailable !== false) {
    try {
      const rpcRes = await sbFetch(session, '/rest/v1/rpc/peek_next_product_sku', {
        method: 'POST',
        body: JSON.stringify({ p_prefix: cleanPrefix }),
      });
      if (rpcRes.ok) {
        skuPeekRpcAvailable = true;
        const value = (await rpcRes.json()) as unknown;
        if (typeof value === 'string' && value.trim()) return value.trim().toUpperCase();
      } else if (rpcRes.status === 404) {
        skuPeekRpcAvailable = false;
      }
    } catch {
      // Fall back to direct read scan below when RPC migration is not yet applied.
    }
  }
  const existing = await fetchExistingSkusForPrefix(session, cleanPrefix);
  return computeNextSku(cleanPrefix, existing).sku;
}

/**
 * Atomically allocates the next unique SKU at Save time.
 * Uses Postgres row-locked `allocate_next_product_sku` RPC when deployed,
 * falling back to computing from existing `products.reference_code` (paired
 * with UNIQUE constraint retry in `AdminProductsView.handleSave`).
 */
export async function allocateNextSku(
  session: SupabaseSession,
  prefix: string,
): Promise<string> {
  const cleanPrefix = prefix.trim().toUpperCase();
  if (skuAllocateRpcAvailable !== false) {
    try {
      const rpcRes = await sbFetch(session, '/rest/v1/rpc/allocate_next_product_sku', {
        method: 'POST',
        body: JSON.stringify({ p_prefix: cleanPrefix }),
      });
      if (rpcRes.ok) {
        skuAllocateRpcAvailable = true;
        const value = (await rpcRes.json()) as unknown;
        if (typeof value === 'string' && value.trim()) return value.trim().toUpperCase();
      } else if (rpcRes.status === 404) {
        skuAllocateRpcAvailable = false;
      }
    } catch {
      // Fall back cleanly if RPC migration has not yet been applied.
    }
  }
  const existing = await fetchExistingSkusForPrefix(session, cleanPrefix);
  return computeNextSku(cleanPrefix, existing).sku;
}

// ---------- Products & Variants ----------
export async function fetchAdminProducts(
  session: SupabaseSession,
  opts: {
    page: number;
    pageSize: number;
    search?: string;
    department?: string;
    collectionId?: string;
    status?: 'all' | 'published' | 'draft' | 'archived';
  },
): Promise<{ rows: AdminProductRow[]; total: number }> {
  const from = (opts.page - 1) * opts.pageSize;
  const to = from + opts.pageSize - 1;
  const params = new URLSearchParams();
  params.set(
    'select',
    '*,collections(id,slug,title),product_variants(id,product_id,sku,size_label,price_minor,currency_code,stock_quantity,sort_order,is_active),product_media(id,product_id,r2_object_key,content_type,byte_size,alt_text,caption,is_detail,visibility,sort_order)',
  );
  params.set('order', 'updated_at.desc');
  if (opts.department && opts.department !== 'all') {
    params.set('department', `eq.${opts.department}`);
  }
  if (opts.collectionId && opts.collectionId !== 'all') {
    params.set('collection_id', `eq.${opts.collectionId}`);
  }
  if (opts.status === 'published') {
    params.set('is_published', 'eq.true');
    params.set('is_archived', 'eq.false');
  } else if (opts.status === 'draft') {
    params.set('is_published', 'eq.false');
    params.set('is_archived', 'eq.false');
  } else if (opts.status === 'archived') {
    params.set('is_archived', 'eq.true');
  }
  if (opts.search?.trim()) {
    const q = sanitizeSearchTerm(opts.search);
    if (q) {
      params.set('or', `(name.ilike.*${q}*,reference_code.ilike.*${q}*,slug.ilike.*${q}*,color_summary.ilike.*${q}*)`);
    }
  }

  const res = await sbFetch(session, `/rest/v1/products?${params.toString()}`, {
    headers: {
      Range: `${from}-${to}`,
      Prefer: 'count=exact',
    },
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load products'));
  const range = res.headers.get('content-range') || '0-0/0';
  const total = Number(range.split('/')[1] || 0);
  const rows = (await res.json()) as AdminProductRow[];
  return { rows, total };
}

export async function saveProductWithVariants(
  session: SupabaseSession,
  productPayload: Partial<AdminProductRow>,
  variants: Array<Omit<AdminVariantRow, 'product_id'>>,
  removedVariantIds: string[] = [],
): Promise<AdminProductRow> {
  const isEdit = Boolean(productPayload.id);
  const body: Record<string, unknown> = { ...productPayload };
  delete body.id;
  delete body.collections;
  delete body.product_variants;
  delete body.product_media;
  delete body.created_at;
  delete body.updated_at;
  if (body.is_archived === true) {
    body.is_published = false;
  }

  // Keep human-readable `color_summary` strictly in sync with structured `colors`.
  if (Array.isArray(productPayload.colors)) {
    const cleanColors: SavedProductColour[] = productPayload.colors
      .filter((c) => c && typeof c.name === 'string' && c.name.trim())
      .map((c) => ({
        name: c.name.trim(),
        hex: normalizeHex(c.hex) || '#B59264',
        ...(c.family ? { family: c.family } : {}),
        ...(c.isCustom ? { isCustom: true } : {}),
      }));
    body.colors = cleanColors;
    body.color_summary = formatColourSummary(cleanColors);
  }

  const activeSizes = variants.filter((v) => v.size_label.trim() && v.is_active !== false);
  if (variants.length > 0) {
    body.sizes = activeSizes.map((v) => v.size_label.trim());
    const hasUnlimited = activeSizes.some((v) => v.stock_quantity === null);
    if (!hasUnlimited) {
      body.stock_quantity = activeSizes.reduce(
        (sum, v) => sum + (typeof v.stock_quantity === 'number' ? Math.max(0, v.stock_quantity) : 0),
        0,
      );
    }
  }

  const path = isEdit
    ? `/rest/v1/products?id=eq.${encodeURIComponent(productPayload.id!)}`
    : '/rest/v1/products';
  const res = await sbFetch(session, path, {
    method: isEdit ? 'PATCH' : 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(await readSupabaseError(res, 'Failed to save product'));
  }
  const savedRows = (await res.json()) as AdminProductRow[];
  const saved = savedRows[0];

  // Delete explicitly removed variants strictly scoped to this product
  if (isEdit && saved?.id && removedVariantIds.length > 0) {
    const validIds = removedVariantIds.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    if (validIds.length > 0) {
      const delRes = await sbFetch(
        session,
        `/rest/v1/product_variants?product_id=eq.${encodeURIComponent(saved.id)}&id=in.(${validIds.join(',')})`,
        { method: 'DELETE', headers: { Prefer: 'return=minimal' } },
      );
      if (!delRes.ok) {
        throw new Error(await readSupabaseError(delRes, 'Product saved, but failed to remove deleted size variants'));
      }
    }
  }

  // Upsert per-size variants cleanly
  if (variants.length > 0 && saved?.id) {
    const variantRows = variants.map((v, idx) => ({
      product_id: saved.id,
      sku: v.sku?.trim() || `${saved.reference_code}-${v.size_label.trim().replace(/\s+/g, '')}`,
      size_label: v.size_label.trim(),
      price_minor: v.price_minor,
      currency_code: v.currency_code || saved.currency_code || 'INR',
      stock_quantity: v.stock_quantity,
      sort_order: idx,
      is_active: v.is_active !== false,
    }));
    const vRes = await sbFetch(session, '/rest/v1/product_variants?on_conflict=product_id,size_label', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(variantRows),
    });
    if (!vRes.ok) {
      throw new Error(await readSupabaseError(vRes, 'Product saved, but failed to sync size variants'));
    }
  }

  await logAdminActivity(
    session,
    isEdit ? 'product.updated' : 'product.created',
    'products',
    saved.id,
    { sku: saved.reference_code, name: saved.name, variantCount: variants.length },
  );
  return saved;
}

export async function updateProductFlags(
  session: SupabaseSession,
  productId: string,
  patch: Partial<
    Pick<
      AdminProductRow,
      'is_published' | 'is_archived' | 'is_featured' | 'is_best_seller' | 'track_inventory' | 'low_stock_threshold'
    >
  >,
  actionLabel: string,
): Promise<void> {
  const safePatch = { ...patch };
  if (safePatch.is_archived === true) {
    safePatch.is_published = false;
  }
  const res = await sbFetch(session, `/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(safePatch),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update product'));
  await logAdminActivity(session, actionLabel, 'products', productId, safePatch as Record<string, unknown>);
}

export async function deleteProductPermanently(
  session: SupabaseSession,
  productId: string,
  sku: string,
): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to delete product'));
  await logAdminActivity(session, 'product.deleted', 'products', productId, { sku });
}

export async function updateVariantDetails(
  session: SupabaseSession,
  variantId: string,
  productId: string,
  patch: {
    stock_quantity?: number | null;
    sku?: string | null;
    price_minor?: number | null;
    is_active?: boolean;
  },
): Promise<void> {
  const body: Record<string, unknown> = {};
  if ('stock_quantity' in patch) {
    body.stock_quantity =
      patch.stock_quantity === null || patch.stock_quantity === undefined
        ? null
        : Math.max(0, Math.floor(patch.stock_quantity));
  }
  if ('sku' in patch) body.sku = patch.sku ? patch.sku.trim() : null;
  if ('price_minor' in patch) {
    body.price_minor =
      patch.price_minor === null || patch.price_minor === undefined
        ? null
        : Math.max(0, Math.round(patch.price_minor));
  }
  if (typeof patch.is_active === 'boolean') body.is_active = patch.is_active;

  const res = await sbFetch(
    session,
    `/rest/v1/product_variants?id=eq.${encodeURIComponent(variantId)}&product_id=eq.${encodeURIComponent(productId)}`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update variant stock'));
  await logAdminActivity(session, 'inventory.updated', 'product_variants', variantId, {
    productId,
    ...body,
  });
}

// Keep backward-compatible alias
export async function updateVariantStock(
  session: SupabaseSession,
  variantId: string,
  productId: string,
  stockQuantity: number | null,
): Promise<void> {
  return updateVariantDetails(session, variantId, productId, { stock_quantity: stockQuantity });
}

// ---------- Secure Media Upload / Sort / Replace / Delete via Workers -> R2 + RPC ----------
export async function uploadProductMediaFile(
  session: SupabaseSession,
  productId: string,
  file: File,
  opts?: { altText?: string; caption?: string; isDetail?: boolean; sortOrder?: number; visibility?: 'public' | 'private' },
): Promise<{ ok: boolean; id?: string | null; publicUrl?: string | null; key?: string; message: string }> {
  const env = getEnv();
  if (!env || !/^https:\/\//i.test(env.apiUrl)) {
    return {
      ok: false,
      message: 'Cloudflare Workers API URL (VITE_API_BASE_URL) is not configured for R2 image uploads.',
    };
  }
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { ok: false, message: 'Only JPEG, PNG, and WebP images are permitted.' };
  }
  if (file.size <= 0 || file.size > 15 * 1024 * 1024) {
    return { ok: false, message: 'Image must be between 1 byte and 15 MB.' };
  }
  const params = new URLSearchParams({
    productId,
    visibility: opts?.visibility === 'private' ? 'private' : 'public',
  });
  if (opts?.altText) params.set('altText', opts.altText.slice(0, 200));
  if (opts?.caption) params.set('caption', opts.caption.slice(0, 240));
  if (opts?.isDetail) params.set('isDetail', 'true');
  if (typeof opts?.sortOrder === 'number') params.set('sortOrder', String(Math.max(0, Math.floor(opts.sortOrder))));

  try {
    const res = await fetch(`${env.apiUrl}/v1/admin/media/upload?${params.toString()}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': file.type,
      },
      body: file,
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string | null;
      error?: string;
      key?: string;
      publicUrl?: string | null;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, message: data.error || `Image upload failed (HTTP ${res.status}).` };
    }
    return { ok: true, id: data.id ?? null, key: data.key, publicUrl: data.publicUrl, message: 'Uploaded to R2.' };
  } catch {
    return { ok: false, message: 'Network error uploading image to R2.' };
  }
}

export async function updateProductMediaMetadata(
  session: SupabaseSession,
  mediaId: string,
  patch: Partial<Pick<AdminMediaRow, 'alt_text' | 'caption' | 'is_detail' | 'visibility'>>,
): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/product_media?id=eq.${encodeURIComponent(mediaId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update image details'));
  await logAdminActivity(session, 'media.metadata_updated', 'product_media', mediaId, patch as Record<string, unknown>);
}

export async function reorderProductMedia(
  session: SupabaseSession,
  productId: string,
  orderedIds: string[],
): Promise<void> {
  const res = await sbFetch(session, '/rest/v1/rpc/reorder_product_media', {
    method: 'POST',
    body: JSON.stringify({
      p_product_id: productId,
      p_ordered_ids: orderedIds,
    }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to reorder images'));
  await logAdminActivity(session, 'media.reordered', 'products', productId, { orderedIds });
}

export async function deleteProductMediaFile(
  session: SupabaseSession,
  mediaId: string,
): Promise<void> {
  const env = getEnv();
  if (!env || !/^https:\/\//i.test(env.apiUrl)) {
    throw new Error('VITE_API_BASE_URL is not configured for R2 media deletion.');
  }
  const res = await fetch(`${env.apiUrl}/v1/admin/media?id=${encodeURIComponent(mediaId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || `Failed to delete image (HTTP ${res.status}).`);
  }
}

// ---------- Orders ----------
export async function fetchAdminOrders(
  session: SupabaseSession,
  opts: { page: number; pageSize: number; status?: string; search?: string },
): Promise<{ rows: AdminOrderRow[]; total: number }> {
  const from = (opts.page - 1) * opts.pageSize;
  const to = from + opts.pageSize - 1;
  const params = new URLSearchParams();
  params.set(
    'select',
    '*,order_items(id,product_id,variant_id,product_name,reference_code,size_label,quantity,unit_price_minor,line_total_minor,currency_code)',
  );
  params.set('order', 'created_at.desc');
  if (opts.status && opts.status !== 'all') params.set('status', `eq.${opts.status}`);
  if (opts.search?.trim()) {
    const q = sanitizeSearchTerm(opts.search);
    if (q) {
      params.set('or', `(order_number.ilike.*${q}*,customer_name.ilike.*${q}*,customer_phone.ilike.*${q}*,customer_email.ilike.*${q}*)`);
    }
  }
  const res = await sbFetch(session, `/rest/v1/orders?${params.toString()}`, {
    headers: { Range: `${from}-${to}`, Prefer: 'count=exact' },
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load orders'));
  const total = Number((res.headers.get('content-range') || '0-0/0').split('/')[1] || 0);
  return { rows: (await res.json()) as AdminOrderRow[], total };
}

export async function updateOrderStatus(
  session: SupabaseSession,
  orderId: string,
  status: AdminOrderRow['status'],
): Promise<void> {
  // Never allow client UI to mark payment_status='verified' — only signed gateway webhook can.
  const res = await sbFetch(session, `/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update order status'));
  await logAdminActivity(session, 'order.status_updated', 'orders', orderId, { status });
}

// ---------- Enquiries ----------
export async function fetchAdminEnquiries(
  session: SupabaseSession,
  opts: { status?: string; search?: string },
): Promise<AdminEnquiryRow[]> {
  const params = new URLSearchParams();
  params.set('select', '*');
  params.set('order', 'created_at.desc');
  params.set('limit', '200');
  if (opts.status && opts.status !== 'all') params.set('status', `eq.${opts.status}`);
  if (opts.search?.trim()) {
    const q = sanitizeSearchTerm(opts.search);
    if (q) {
      params.set(
        'or',
        `(reference_id.ilike.*${q}*,customer_name.ilike.*${q}*,phone.ilike.*${q}*,email.ilike.*${q}*,product_name.ilike.*${q}*)`,
      );
    }
  }
  const res = await sbFetch(session, `/rest/v1/enquiries?${params.toString()}`);
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load enquiries'));
  return (await res.json()) as AdminEnquiryRow[];
}

export async function updateEnquiry(
  session: SupabaseSession,
  enquiryId: string,
  patch: { status: AdminEnquiryRow['status']; admin_notes: string },
): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/enquiries?id=eq.${encodeURIComponent(enquiryId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      status: patch.status,
      admin_notes: patch.admin_notes.trim(),
    }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update enquiry'));
  await logAdminActivity(session, 'enquiry.updated', 'enquiries', enquiryId, { status: patch.status });
}

// ---------- Customers & Staff Team ----------
export async function fetchAdminProfiles(
  session: SupabaseSession,
  roleFilter?: 'all' | 'user' | 'staff' | 'admin',
  search?: string,
): Promise<AdminCustomerRow[]> {
  const params = new URLSearchParams();
  params.set('select', 'id,email,phone,full_name,role,permissions,email_verified_at,created_at');
  params.set('order', 'created_at.desc');
  if (roleFilter && roleFilter !== 'all') params.set('role', `eq.${roleFilter}`);
  if (search?.trim()) {
    const q = sanitizeSearchTerm(search);
    if (q) {
      params.set('or', `(full_name.ilike.*${q}*,email.ilike.*${q}*,phone.ilike.*${q}*)`);
    }
  }
  const res = await sbFetch(session, `/rest/v1/profiles?${params.toString()}`);
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load accounts'));
  return (await res.json()) as AdminCustomerRow[];
}

export async function updateStaffAccess(
  session: SupabaseSession,
  targetUserId: string,
  role: AdminRole,
  permissions: Partial<Record<AdminPermissionKey, boolean>>,
): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/profiles?id=eq.${encodeURIComponent(targetUserId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ role, permissions }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update staff role/permissions'));
  await logAdminActivity(session, 'staff.permissions_updated', 'profiles', targetUserId, { role, permissions });
}

// ---------- Return & Exchange Requests ----------
export async function fetchAdminReturns(
  session: SupabaseSession,
  status?: string,
): Promise<AdminReturnRow[]> {
  const params = new URLSearchParams();
  params.set('select', '*,orders(order_number,customer_name,customer_phone)');
  params.set('order', 'created_at.desc');
  if (status && status !== 'all') params.set('status', `eq.${status}`);
  const res = await sbFetch(session, `/rest/v1/return_requests?${params.toString()}`);
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load return requests'));
  return (await res.json()) as AdminReturnRow[];
}

export async function updateReturnStatus(
  session: SupabaseSession,
  returnId: string,
  status: AdminReturnRow['status'],
  adminNotes: string,
): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/return_requests?id=eq.${encodeURIComponent(returnId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ status, admin_notes: adminNotes.trim() }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to update return request'));
  await logAdminActivity(session, 'return.updated', 'return_requests', returnId, { status });
}

// ---------- Website Management (Banners + Store Settings) ----------
export async function fetchAdminBanners(session: SupabaseSession): Promise<AdminBannerRow[]> {
  const res = await sbFetch(session, '/rest/v1/homepage_banners?order=sort_order.asc');
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load homepage banners'));
  return (await res.json()) as AdminBannerRow[];
}

export async function upsertBanner(
  session: SupabaseSession,
  banner: Partial<AdminBannerRow> & { title: string; image_url: string },
): Promise<void> {
  const isEdit = Boolean(banner.id);
  const body = { ...banner };
  delete body.id;
  assertSafeUrl(body.image_url, 'Banner image URL');
  assertSafeUrl(body.cta_link, 'Banner CTA link');
  assertSafeUrl(body.secondary_link, 'Banner secondary link');
  const res = await sbFetch(
    session,
    isEdit ? `/rest/v1/homepage_banners?id=eq.${encodeURIComponent(banner.id!)}` : '/rest/v1/homepage_banners',
    { method: isEdit ? 'PATCH' : 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(body) },
  );
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to save banner'));
  await logAdminActivity(session, isEdit ? 'banner.updated' : 'banner.created', 'homepage_banners', banner.id, {
    title: banner.title,
  });
}

export async function deleteBanner(session: SupabaseSession, id: string): Promise<void> {
  const res = await sbFetch(session, `/rest/v1/homepage_banners?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to delete banner'));
  await logAdminActivity(session, 'banner.deleted', 'homepage_banners', id);
}

export async function fetchStoreSettings(session: SupabaseSession): Promise<{
  returnPolicy: ReturnPolicySetting | null;
  paymentSettings: PaymentSettingsValue | null;
  announcementBar: AnnouncementBarSetting | null;
}> {
  const res = await sbFetch(session, '/rest/v1/store_settings?select=key,value');
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load store settings'));
  const rows = (await res.json()) as Array<{ key: string; value: unknown }>;
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  return {
    returnPolicy: (byKey.get('return_policy') as ReturnPolicySetting | undefined) ?? null,
    paymentSettings: (byKey.get('payment_settings') as PaymentSettingsValue | undefined) ?? null,
    announcementBar: (byKey.get('announcement_bar') as AnnouncementBarSetting | undefined) ?? null,
  };
}

export async function saveReturnPolicySetting(
  session: SupabaseSession,
  value: ReturnPolicySetting,
): Promise<void> {
  const res = await sbFetch(session, '/rest/v1/store_settings?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: 'return_policy', value, updated_by: session.userId }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to save return policy settings'));
  await logAdminActivity(
    session,
    'settings.return_policy_updated',
    'store_settings',
    'return_policy',
    value as unknown as Record<string, unknown>,
  );
}

export async function saveAnnouncementBarSetting(
  session: SupabaseSession,
  value: AnnouncementBarSetting,
): Promise<void> {
  assertSafeUrl(value.link, 'Announcement bar link');
  const res = await sbFetch(session, '/rest/v1/store_settings?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      key: 'announcement_bar',
      value: {
        enabled: Boolean(value.enabled),
        text: value.text.trim().slice(0, 220),
        link: value.link.trim().slice(0, 200),
      },
      updated_by: session.userId,
    }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to save announcement bar settings'));
  await logAdminActivity(
    session,
    'settings.announcement_updated',
    'store_settings',
    'announcement_bar',
    value as unknown as Record<string, unknown>,
  );
}

export async function savePaymentCurrencySetting(
  session: SupabaseSession,
  currency: string,
): Promise<void> {
  const cleanCurrency = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(cleanCurrency)) {
    throw new Error('Currency must be a valid 3-letter ISO code (e.g. INR, GBP, USD, CAD, AUD).');
  }
  // COD is strictly prohibited here, in RLS, and by table CHECK constraint chk_store_settings_cod_disabled.
  const lockedValue: PaymentSettingsValue = {
    online_only: true,
    cod_enabled: false,
    currency: cleanCurrency,
  };
  const res = await sbFetch(session, '/rest/v1/store_settings?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: 'payment_settings', value: lockedValue, updated_by: session.userId }),
  });
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to save payment settings'));
  await logAdminActivity(
    session,
    'settings.payment_currency_updated',
    'store_settings',
    'payment_settings',
    lockedValue as unknown as Record<string, unknown>,
  );
}

// ---------- Global Custom Colours Library (store_settings + localStorage fallback) ----------
const CUSTOM_COLOURS_STORAGE_KEY = 'ruha_admin_custom_colours_v1';

function readLocalCustomColours(): SavedProductColour[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_COLOURS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: SavedProductColour[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as { name?: unknown; hex?: unknown; family?: unknown };
      const name = typeof obj.name === 'string' ? obj.name.trim() : '';
      const hex = typeof obj.hex === 'string' ? normalizeHex(obj.hex) : null;
      if (!name || !hex) continue;
      out.push({
        name,
        hex,
        family: typeof obj.family === 'string' ? obj.family : 'Custom',
        isCustom: true,
      });
    }
    return out;
  } catch {
    return [];
  }
}

function writeLocalCustomColours(colours: readonly SavedProductColour[]): void {
  try {
    window.localStorage.setItem(CUSTOM_COLOURS_STORAGE_KEY, JSON.stringify(colours));
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
}

export async function fetchCustomColours(session: SupabaseSession): Promise<SavedProductColour[]> {
  const local = readLocalCustomColours();
  try {
    const res = await sbFetch(
      session,
      '/rest/v1/store_settings?key=eq.custom_colours&select=value&limit=1',
    );
    if (!res.ok) return local;
    const rows = (await res.json()) as Array<{ value?: unknown }>;
    const remoteRaw = rows[0]?.value;
    if (!Array.isArray(remoteRaw)) return local;

    const merged = new Map<string, SavedProductColour>();
    for (const item of [...remoteRaw, ...local]) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as { name?: unknown; hex?: unknown; family?: unknown };
      const name = typeof obj.name === 'string' ? obj.name.trim() : '';
      const hex = typeof obj.hex === 'string' ? normalizeHex(obj.hex) : null;
      if (!name || !hex) continue;
      const key = name.toLowerCase();
      if (!merged.has(key)) {
        merged.set(key, {
          name,
          hex,
          family: typeof obj.family === 'string' ? obj.family : 'Custom',
          isCustom: true,
        });
      }
    }
    const list = Array.from(merged.values());
    writeLocalCustomColours(list);
    return list;
  } catch {
    return local;
  }
}

export async function saveCustomColours(
  session: SupabaseSession,
  colours: readonly SavedProductColour[],
): Promise<{ syncedToDb: boolean }> {
  const clean: SavedProductColour[] = [];
  const seenNames = new Set<string>();
  for (const c of colours) {
    const name = c.name.trim();
    const hex = normalizeHex(c.hex);
    if (!name || !hex) continue;
    const key = name.toLowerCase();
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    clean.push({ name, hex, family: c.family || 'Custom', isCustom: true });
  }
  writeLocalCustomColours(clean);

  try {
    const res = await sbFetch(session, '/rest/v1/store_settings?on_conflict=key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        key: 'custom_colours',
        value: clean,
        updated_by: session.userId,
      }),
    });
    return { syncedToDb: res.ok };
  } catch {
    return { syncedToDb: false };
  }
}

// ---------- Activity Logs ----------
export async function fetchAuditLogs(
  session: SupabaseSession,
  opts?: { actionPrefix?: string; entityType?: string; limit?: number },
): Promise<AdminAuditLogRow[]> {
  const params = new URLSearchParams();
  params.set('order', 'created_at.desc');
  params.set('limit', String(opts?.limit ?? 200));
  if (opts?.entityType && opts.entityType !== 'all') {
    params.set('entity_type', `eq.${opts.entityType}`);
  }
  if (opts?.actionPrefix?.trim()) {
    const clean = sanitizeSearchTerm(opts.actionPrefix);
    if (clean) params.set('action', `ilike.*${clean}*`);
  }
  const res = await sbFetch(session, `/rest/v1/audit_logs?${params.toString()}`);
  if (!res.ok) throw new Error(await readSupabaseError(res, 'Failed to load activity logs'));
  return (await res.json()) as AdminAuditLogRow[];
}
