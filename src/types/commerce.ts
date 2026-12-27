/**
 * Shared RUHA BOUTIQUE e-commerce domain types.
 * Aligned 1:1 with Supabase Postgres schema (`public.products`,
 * `public.product_variants`, `public.orders`, `public.order_items`,
 * `public.return_requests`).
 */

export const STANDARD_GARMENT_SIZES = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '3XL',
  '4XL',
  '5XL',
] as const;

export const SAREE_SIZE_OPTIONS = [
  'Free Size',
  'Unstitched Blouse',
  'Blouse XS',
  'Blouse S',
  'Blouse M',
  'Blouse L',
  'Blouse XL',
  'Blouse XXL',
  'Blouse 3XL',
  'Blouse 4XL',
  'Blouse 5XL',
] as const;

export const JEWELLERY_SIZE_OPTIONS = ['Free Size', 'Adjustable'] as const;

export const ACCESSORY_SIZE_OPTIONS = ['Free Size'] as const;

export type StandardGarmentSize = (typeof STANDARD_GARMENT_SIZES)[number];

export type GarmentSize =
  | StandardGarmentSize
  | '2XL'
  | 'Small'
  | 'Medium'
  | 'Large'
  | 'Free Size'
  | 'Unstitched Blouse'
  | 'Adjustable'
  | 'Custom'
  | (string & {});

export type SaleMode = 'standard' | 'custom_made' | 'wholesale' | 'enquiry_only';

export type SupportedCurrency = 'INR' | 'GBP' | 'USD' | 'CAD' | 'AUD';

export interface ProductVariant {
  id?: string;
  size: GarmentSize;
  sku?: string;
  /** Optional per-size price override in minor units (paise/cents). null = inherit product priceMinor. */
  priceMinor: number | null;
  currencyCode?: SupportedCurrency | string;
  /** Exact verified unit stock for this size. null = not tracked / awaiting live stock sync. */
  stockQuantity: number | null;
  isActive: boolean;
}

export type StockStatusKind =
  | 'in_stock'
  | 'low_stock'
  | 'out_of_stock'
  | 'made_to_order'
  | 'unverified';

export interface ResolvedStock {
  kind: StockStatusKind;
  quantity: number | null;
  label: string;
  purchasable: boolean;
}

export interface ResolvedPrice {
  priceMinor: number | null;
  currencyCode: string;
  formatted: string | null;
  label: string;
  /** True when the displayed INR price is a temporary Admin-editable demo price. */
  isDemoPrice: boolean;
}

export type PaymentGatewayProvider = 'razorpay' | 'stripe' | null;

export interface CheckoutCustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateRegion: string;
  postalCode: string;
  country: string;
  notes: string;
}

export interface CheckoutLinePayload {
  productId: string;
  supabaseProductId?: string;
  variantId?: string;
  referenceCode: string;
  name: string;
  size?: string;
  quantity: number;
  unitPriceMinor: number | null;
  currencyCode: string;
}

export interface CheckoutSessionResult {
  ok: boolean;
  mode: 'gateway_ready' | 'unconfigured' | 'error';
  provider: PaymentGatewayProvider;
  sessionId?: string;
  redirectUrl?: string;
  message: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  emailVerifiedAt: string | null;
}

export interface CustomerOrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  currencyCode: string;
  totalMinor: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    referenceCode: string;
    sizeLabel: string | null;
    quantity: number;
    unitPriceMinor: number;
  }>;
}

export interface ReturnRequestRecord {
  id: string;
  requestNumber: string;
  orderId: string;
  orderItemId: string | null;
  requestType: 'return' | 'exchange';
  requestedSize: string | null;
  reason: string;
  status: string;
  createdAt: string;
}
