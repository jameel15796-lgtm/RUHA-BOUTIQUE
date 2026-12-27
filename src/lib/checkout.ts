import type {
  CheckoutCustomerDetails,
  CheckoutLinePayload,
  CheckoutSessionResult,
  PaymentGatewayProvider,
} from '../types/commerce';

/**
 * Payment-gateway-ready checkout client abstraction.
 *
 * Security rule:
 * - Client NEVER computes authoritative order totals or marks orders as paid.
 * - Server (`Cloudflare Workers` -> `POST /v1/checkout/session`) must re-read
 *   real prices and atomic stock from Supabase Postgres, create a pending order,
 *   and initialize Razorpay / Stripe with server-side secret keys only.
 */

export function getConfiguredPaymentProvider(): PaymentGatewayProvider {
  const raw = String(import.meta.env.VITE_PAYMENT_PROVIDER || '').trim().toLowerCase();
  if (raw === 'razorpay' || raw === 'stripe') return raw;
  return null;
}

export function isOnlineCheckoutConfigured(): boolean {
  const apiUrl = String(import.meta.env.VITE_API_BASE_URL || '').trim();
  const provider = getConfiguredPaymentProvider();
  return Boolean(provider && /^https:\/\//i.test(apiUrl));
}

export async function createCheckoutSession(
  customer: CheckoutCustomerDetails,
  lines: CheckoutLinePayload[],
): Promise<CheckoutSessionResult> {
  const provider = getConfiguredPaymentProvider();
  const apiUrl = String(import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');

  if (!provider || !/^https:\/\//i.test(apiUrl)) {
    return {
      ok: false,
      mode: 'unconfigured',
      provider: null,
      message:
        'Online payment gateway is not connected yet. No payment has been taken. Please share your order summary on WhatsApp or via the Boutique Enquiry Form.',
    };
  }

  try {
    const res = await fetch(`${apiUrl}/v1/checkout/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        customer,
        // Send identifiers, sizes, and quantities only; server re-fetches prices & stock.
        items: lines.map((line) => ({
          productId: line.supabaseProductId || line.productId,
          variantId: line.variantId,
          referenceCode: line.referenceCode,
          size: line.size,
          quantity: line.quantity,
        })),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      sessionId?: string;
      redirectUrl?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        mode: 'error',
        provider,
        message: data.error || 'Unable to start checkout right now. Please try again or contact us on WhatsApp.',
      };
    }

    return {
      ok: true,
      mode: 'gateway_ready',
      provider,
      sessionId: data.sessionId,
      redirectUrl: data.redirectUrl,
      message: 'Checkout session created.',
    };
  } catch {
    return {
      ok: false,
      mode: 'error',
      provider,
      message: 'Unable to reach the checkout service. Please try again or complete your enquiry on WhatsApp.',
    };
  }
}
