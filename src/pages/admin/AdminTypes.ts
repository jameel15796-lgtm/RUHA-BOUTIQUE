import type { SavedProductColour } from '../../lib/colourPalette';

export type AdminRole = 'user' | 'staff' | 'admin';

export type AdminPermissionKey =
  | 'products'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'returns'
  | 'website'
  | 'reports';

export const ALL_ADMIN_PERMISSIONS: Array<{ key: AdminPermissionKey; label: string; note: string }> = [
  { key: 'products', label: 'Products & Images', note: 'Create, edit, publish, archive, media & CSV import' },
  { key: 'inventory', label: 'Inventory', note: 'Update per-size stock, tracking & low-stock thresholds' },
  { key: 'orders', label: 'Orders & Enquiries', note: 'View and update order statuses and customer enquiries' },
  { key: 'customers', label: 'Customers', note: 'View customer profiles & verification status' },
  { key: 'returns', label: 'Returns & Exchanges', note: 'Approve, reject, and update return requests' },
  { key: 'website', label: 'Website & Settings', note: 'Banners, categories, featured edits & store settings' },
  { key: 'reports', label: 'Reports', note: 'View sales summaries & date-wise reports' },
];

export interface AdminUserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: AdminRole;
  permissions: Partial<Record<AdminPermissionKey, boolean>>;
}

export interface AdminCollectionRow {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  department: 'clothing' | 'jewellery' | 'accessories';
  division: 'everyday' | 'signature' | null;
  parent_id: string | null;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  is_hidden: boolean;
}

export interface AdminVariantRow {
  id?: string;
  product_id?: string;
  sku?: string | null;
  size_label: string;
  price_minor: number | null;
  currency_code: string | null;
  stock_quantity: number | null;
  sort_order: number;
  is_active: boolean;
}

export interface AdminMediaRow {
  id: string;
  product_id: string;
  r2_object_key: string;
  content_type: string;
  byte_size: number;
  alt_text: string;
  caption: string;
  is_detail: boolean;
  visibility: 'public' | 'private';
  sort_order: number;
}

export interface AdminProductRow {
  id: string;
  reference_code: string;
  slug: string;
  collection_id: string;
  name: string;
  department: 'clothing' | 'jewellery' | 'accessories';
  division: 'everyday' | 'signature' | null;
  subcategory: string | null;
  dress_length: 'short' | 'knee-length' | 'midi' | 'long' | null;
  short_note: string;
  description: string;
  craftsmanship_note: string;
  color_summary: string;
  colors?: SavedProductColour[];
  fabric_status: string;
  embroidery_status: string;
  care_instructions: string;
  price_minor: number | null;
  sale_price_minor: number | null;
  currency_code: string;
  stock_quantity: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  sale_mode: 'standard' | 'custom_made' | 'wholesale' | 'enquiry_only';
  wholesale_min_qty: number | null;
  sizes: string[];
  is_featured: boolean;
  is_best_seller: boolean;
  is_published: boolean;
  is_archived: boolean;
  archived_at: string | null;
  updated_at: string;
  created_at: string;
  collections?: { id: string; slug: string; title: string } | null;
  product_variants?: AdminVariantRow[];
  product_media?: AdminMediaRow[];
}

export interface AdminOrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  status: 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  payment_status: 'unpaid' | 'pending' | 'verified' | 'failed' | 'refunded';
  payment_method: string;
  payment_provider: string | null;
  provider_order_id: string | null;
  provider_payment_id: string | null;
  stock_decremented_at: string | null;
  currency_code: string;
  subtotal_minor: number;
  shipping_minor: number;
  tax_minor: number;
  total_minor: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: Record<string, unknown>;
  notes: string;
  created_at: string;
  order_items?: Array<{
    id: string;
    product_id: string | null;
    variant_id: string | null;
    product_name: string;
    reference_code: string;
    size_label: string | null;
    quantity: number;
    unit_price_minor: number;
    line_total_minor: number;
    currency_code: string;
  }>;
}

export interface AdminEnquiryRow {
  id: string;
  reference_id: string;
  user_id: string | null;
  product_id: string | null;
  product_name: string | null;
  customer_name: string;
  phone: string;
  email: string | null;
  country: string;
  interest: string;
  preferred_size: string | null;
  message: string;
  status: 'new' | 'contacted' | 'confirmed' | 'closed' | 'archived';
  admin_notes: string;
  source: 'web' | 'mobile' | 'whatsapp';
  email_delivery_status: string;
  created_at: string;
  updated_at: string;
}

export interface AdminCustomerRow {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string;
  role: AdminRole;
  permissions: Partial<Record<AdminPermissionKey, boolean>>;
  email_verified_at: string | null;
  created_at: string;
}

export interface AdminReturnRow {
  id: string;
  request_number: string;
  order_id: string;
  order_item_id: string | null;
  user_id: string;
  request_type: 'return' | 'exchange';
  requested_size: string | null;
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'received' | 'completed';
  admin_notes: string;
  created_at: string;
  orders?: { order_number: string; customer_name: string; customer_phone: string } | null;
}

export interface AdminBannerRow {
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
  is_active: boolean;
}

export interface AdminAuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ReturnPolicySetting {
  window_days: number;
  allow_returns: boolean;
  allow_exchanges: boolean;
  custom_orders_returnable: boolean;
  summary: string;
}

export interface PaymentSettingsValue {
  online_only: boolean;
  cod_enabled: boolean;
  currency: string;
}

export interface AnnouncementBarSetting {
  enabled: boolean;
  text: string;
  link: string;
}

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'enquiries'
  | 'customers'
  | 'returns'
  | 'website'
  | 'reports'
  | 'team'
  | 'logs';
