/**
 * Shared pure-Web-Crypto security validators (usable in Workers AND Node tests).
 */

export const MAX_JSON_BODY_BYTES = 32 * 1024; // 32 KB
export const ALLOWED_SIZES = ['Small', 'Medium', 'Large'] as const;

const SAFE_SIZE_LABEL_REGEX = /^[A-Za-z0-9 .:/-]+$/;

/**
 * Validates future clothing, free-size, custom, and jewellery size labels
 * (e.g. "XS", "Small", "XL", "XXL", "Free Size", "2.6", "US 7", "18 in").
 */
export function isValidSizeLabel(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= 1 && trimmed.length <= 32 && SAFE_SIZE_LABEL_REGEX.test(trimmed);
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 160;
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(value);
}

export function decodeBase64Url(segment: string): Uint8Array {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function decodeJwtJson<T>(segment: string): T {
  const bytes = decodeBase64Url(segment);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text) as T;
}

/**
 * Selects a JWK strictly matching a non-empty `kid`.
 * Never falls back to the first key in the JWKS set.
 */
export function selectJwkByKid<T extends { kid?: string }>(
  keys: T[],
  kid: string | undefined,
): T | null {
  if (!kid || typeof kid !== 'string' || kid.trim().length === 0) return null;
  return keys.find((k) => k.kid === kid) ?? null;
}

/**
 * Strictly validates JWT header algorithm and core claims (`iss`, `aud`, `exp`, `nbf`, `sub`).
 */
export function validateJwtClaims(
  header: { alg?: string; kid?: string },
  payload: {
    sub?: string;
    iss?: string;
    aud?: string | string[];
    exp?: number;
    nbf?: number;
  },
  expectedIssuer: string,
  expectedAudience: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): { ok: boolean; reason?: string } {
  const allowedAlgs = ['ES256', 'RS256'];
  if (!header.alg || !allowedAlgs.includes(header.alg)) {
    return { ok: false, reason: 'disallowed_alg' };
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    return { ok: false, reason: 'missing_sub' };
  }
  if (payload.iss !== expectedIssuer) {
    return { ok: false, reason: 'invalid_issuer' };
  }
  const audMatch = Array.isArray(payload.aud)
    ? payload.aud.includes(expectedAudience)
    : payload.aud === expectedAudience;
  if (!audMatch) {
    return { ok: false, reason: 'invalid_audience' };
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) {
    return { ok: false, reason: 'token_expired' };
  }
  if (typeof payload.nbf === 'number' && payload.nbf > nowSeconds) {
    return { ok: false, reason: 'token_not_yet_valid' };
  }
  return { ok: true };
}

/**
 * Reads a JSON request body with strict byte-size enforcement (even when Content-Length is omitted/spoofed).
 */
export async function readJsonBodyWithLimit(
  request: Request,
  maxBytes = MAX_JSON_BODY_BYTES,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
  const declared = Number(request.headers.get('Content-Length') || '0');
  if (declared > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload exceeds allowed size limit.' };
  }

  if (!request.body) {
    return { ok: false, status: 400, error: 'Empty request body.' };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return { ok: false, status: 413, error: 'Request payload exceeds allowed size limit.' };
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const parsed = JSON.parse(new TextDecoder().decode(merged));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Expected a JSON object payload.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON payload.' };
  }
}

/**
 * Verifies actual binary magic-byte signature against the declared MIME type.
 */
export function verifyFileMagicBytes(bytes: Uint8Array, contentType: string): boolean {
  if (bytes.length < 12) return false;

  if (contentType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (contentType === 'image/webp') {
    return (
      bytes[0] === 0x52 && // R
      bytes[1] === 0x49 && // I
      bytes[2] === 0x46 && // F
      bytes[3] === 0x46 && // F
      bytes[8] === 0x57 && // W
      bytes[9] === 0x45 && // E
      bytes[10] === 0x42 && // B
      bytes[11] === 0x50 // P
    );
  }
  if (contentType === 'application/pdf') {
    return (
      bytes[0] === 0x25 && // %
      bytes[1] === 0x50 && // P
      bytes[2] === 0x44 && // D
      bytes[3] === 0x46 && // F
      bytes[4] === 0x2d // -
    );
  }
  return false;
}
