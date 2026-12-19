/**
 * CENTRAL WHATSAPP BUSINESS CONFIGURATION — RUHA BOUTIQUE
 *
 * Enter your official WhatsApp Business number below in international format
 * (with or without "+", spaces, or dashes — they are stripped automatically
 * inside the generated `https://wa.me/...` URL),
 * OR set `BOUTIQUE_WHATSAPP` in `.env` (which takes priority automatically).
 *
 * Do NOT use a fake/placeholder number. Leave empty (`''`) until supplied.
 */
export const WHATSAPP_CONFIG = {
  businessNumber: '+919082120216' as string,
  brandName: 'RUHA BOUTIQUE',
};

export interface WhatsAppProductPayload {
  name: string;
  category: string;
  referenceCode?: string;
  url: string;
  size?: string;
  colorSummary?: string;
}

/**
 * Strips "+", spaces, dashes, and any non-digit characters and validates
 * standard E.164 international phone number digit length (8–15 digits).
 */
export function sanitizeWhatsAppNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

/**
 * Resolves the single authoritative WhatsApp business number:
 * server env `BOUTIQUE_WHATSAPP` (via `/api/config`), then `WHATSAPP_CONFIG.businessNumber`.
 */
export function resolveWhatsAppNumber(envNumber?: string | null): string | null {
  return sanitizeWhatsAppNumber(envNumber) || sanitizeWhatsAppNumber(WHATSAPP_CONFIG.businessNumber);
}

/**
 * Detects touch/mobile browsers so `wa.me` links navigate directly (`_self`)
 * on Android/iOS instead of spawning a blank intermediate tab via `target="_blank"`.
 */
export function isMobileWhatsAppClient(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || '',
  );
}

/**
 * Builds the pre-filled WhatsApp enquiry message containing the selected product's
 * name, collection/category, product page URL, and selected size/colour when applicable.
 *
 * Never auto-sends: WhatsApp always displays the message for the customer to review and press Send.
 */
export function buildWhatsAppProductMessage(payload: WhatsAppProductPayload): string {
  const details = [
    `Product: ${payload.name}`,
    `Category: ${payload.category}`,
    payload.size ? `Size: ${payload.size}` : '',
    payload.colorSummary ? `Colour: ${payload.colorSummary}` : '',
    payload.url ? `Product Link: ${payload.url}` : '',
  ].filter(Boolean);

  return [
    `Hello ${WHATSAPP_CONFIG.brandName},`,
    '',
    'I am interested in this product:',
    '',
    ...details,
    '',
    'Please share more details about availability, pricing and ordering.',
    '',
    'Thank you.',
  ].join('\n');
}

export function buildWhatsAppCollectionMessage(categoryLabel: string, url: string): string {
  return [
    `Hello ${WHATSAPP_CONFIG.brandName},`,
    '',
    `I would like to enquire about your ${categoryLabel} collection.`,
    url ? `Link: ${url}` : '',
    '',
    'Please share more details about availability, pricing and ordering.',
    '',
    'Thank you.',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
}

/**
 * Official WhatsApp Click to Chat URL:
 * https://wa.me/INTERNATIONAL_PHONE_NUMBER?text=ENCODED_MESSAGE
 *
 * Number contains digits only (no "+", spaces, or dashes).
 * Returns `null` when no valid number is configured.
 */
export function buildWhatsAppUrl(
  rawNumber: string | null | undefined,
  message: string,
): string | null {
  const digits = sanitizeWhatsAppNumber(rawNumber);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Official browser-based WhatsApp fallback destination (useful when an OS/app handler fails).
 */
export function buildWhatsAppWebFallbackUrl(
  rawNumber: string | null | undefined,
  message: string,
): string | null {
  const digits = sanitizeWhatsAppNumber(rawNumber);
  if (!digits) return null;
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`;
}

export function getAbsoluteProductUrl(slug: string): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/product/${slug}`;
  }
  return `/product/${slug}`;
}

export function getAbsoluteCurrentUrl(): string {
  if (typeof window !== 'undefined' && window.location?.href) {
    return window.location.href;
  }
  return '/';
}
