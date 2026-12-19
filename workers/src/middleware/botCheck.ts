import type { WorkerEnv } from '../types';
import {
  decodeBase64Url,
  decodeJwtJson,
  selectJwkByKid,
  validateJwtClaims,
} from '../lib/security';

/**
 * Verifies Cloudflare Turnstile tokens (web) or Firebase App Check tokens (mobile).
 * Never trusts client-side boolean flags.
 */
export async function verifyTurnstileToken(
  request: Request,
  env: WorkerEnv,
): Promise<{ ok: boolean; reason?: string }> {
  if (!env.TURNSTILE_SECRET_KEY) {
    return { ok: false, reason: 'turnstile_not_configured' };
  }
  const token = request.headers.get('CF-Turnstile-Token')?.trim();
  if (!token) {
    return { ok: false, reason: 'missing_turnstile_token' };
  }

  const form = new URLSearchParams();
  form.set('secret', env.TURNSTILE_SECRET_KEY);
  form.set('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) form.set('remoteip', ip);

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  if (!response.ok) {
    return { ok: false, reason: 'turnstile_verify_failed' };
  }

  const data = (await response.json()) as { success?: boolean };
  return data.success ? { ok: true } : { ok: false, reason: 'invalid_turnstile_token' };
}

/**
 * Verifies Firebase App Check RS256 JWT tokens against Google's public JWKS
 * for Flutter Android (Play Integrity) and iOS (App Attest) requests.
 */
export async function verifyAppCheckToken(
  request: Request,
  env: WorkerEnv,
): Promise<{ ok: boolean; reason?: string }> {
  const token = request.headers.get('X-Firebase-AppCheck')?.trim();
  if (!token) return { ok: false, reason: 'missing_appcheck_token' };
  if (!env.FIREBASE_PROJECT_NUMBER) return { ok: false, reason: 'appcheck_not_configured' };

  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false, reason: 'malformed_appcheck_token' };

  try {
    const header = decodeJwtJson<{ kid?: string; alg?: string }>(parts[0]);
    const payload = decodeJwtJson<{
      sub?: string;
      iss?: string;
      aud?: string | string[];
      exp?: number;
      nbf?: number;
    }>(parts[1]);

    if (header.alg !== 'RS256') return { ok: false, reason: 'unsupported_alg' };
    if (!header.kid) return { ok: false, reason: 'missing_kid' };

    const claimCheck = validateJwtClaims(
      header,
      payload,
      `https://firebaseappcheck.googleapis.com/${env.FIREBASE_PROJECT_NUMBER}`,
      `projects/${env.FIREBASE_PROJECT_NUMBER}`,
    );
    if (!claimCheck.ok) return { ok: false, reason: claimCheck.reason };

    const jwksRes = await fetch('https://firebaseappcheck.googleapis.com/v1/jwks');
    if (!jwksRes.ok) return { ok: false, reason: 'jwks_unavailable' };
    const jwks = (await jwksRes.json()) as { keys: Array<JsonWebKey & { kid?: string }> };
    const jwk = selectJwkByKid(jwks.keys, header.kid);
    if (!jwk) return { ok: false, reason: 'unknown_kid' };

    const key = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const sigBytes = decodeBase64Url(parts[2]);
    const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sigBytes, signedData);
    return valid ? { ok: true } : { ok: false, reason: 'invalid_signature' };
  } catch {
    return { ok: false, reason: 'appcheck_parse_error' };
  }
}
