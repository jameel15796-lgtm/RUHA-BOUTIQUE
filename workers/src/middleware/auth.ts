import type { WorkerEnv } from '../types';
import { supabaseAdminRequest } from '../lib/supabase';
import { decodeBase64Url, decodeJwtJson, selectJwkByKid, validateJwtClaims } from '../lib/security';

export interface VerifiedIdentity {
  sub: string;
  email?: string;
}

/**
 * Verifies the bearer JWT signature, algorithm allow-list (`ES256`/`RS256`),
 * issuer (`iss`), audience (`aud`), expiry (`exp`), and `nbf` against Supabase JWKS.
 * Never trusts client metadata for role decisions.
 */
export async function verifyBearerJwt(
  request: Request,
  env: WorkerEnv,
): Promise<VerifiedIdentity | null> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const baseSupabase = env.SUPABASE_URL.replace(/\/$/, '');
  const expectedIssuer = `${baseSupabase}/auth/v1`;
  const expectedAudience = 'authenticated';
  const jwksUrl = env.SUPABASE_JWKS_URL || `${expectedIssuer}/.well-known/jwks.json`;

  try {
    const header = decodeJwtJson<{ kid?: string; alg?: string }>(parts[0]);
    const payload = decodeJwtJson<{
      sub?: string;
      email?: string;
      iss?: string;
      aud?: string | string[];
      exp?: number;
      nbf?: number;
    }>(parts[1]);

    const claimCheck = validateJwtClaims(header, payload, expectedIssuer, expectedAudience);
    if (!claimCheck.ok) return null;

    const jwksRes = await fetch(jwksUrl);
    if (!jwksRes.ok) return null;
    const jwks = (await jwksRes.json()) as { keys: Array<JsonWebKey & { kid?: string }> };
    const jwk = selectJwkByKid(jwks.keys, header.kid);
    if (!jwk) return null;

    const algParams =
      header.alg === 'ES256'
        ? { name: 'ECDSA', namedCurve: 'P-256' }
        : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };

    const key = await crypto.subtle.importKey('jwk', jwk, algParams, false, ['verify']);
    const sigBytes = decodeBase64Url(parts[2]);
    const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const verifyParams =
      header.alg === 'ES256' ? { name: 'ECDSA', hash: 'SHA-256' } : 'RSASSA-PKCS1-v1_5';

    const valid = await crypto.subtle.verify(verifyParams, key, sigBytes, data);
    if (!valid || !payload.sub) return null;

    return { sub: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export interface AdminAccessProfile {
  role: 'user' | 'staff' | 'admin';
  permissions: Record<string, boolean>;
}

export async function getAdminAccessProfile(
  sub: string,
  env: WorkerEnv,
): Promise<AdminAccessProfile | null> {
  const res = await supabaseAdminRequest(
    env,
    `/rest/v1/profiles?id=eq.${encodeURIComponent(sub)}&select=role,permissions&limit=1`,
    { method: 'GET' },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{ role?: string; permissions?: Record<string, boolean> }>;
  const row = rows[0];
  if (!row?.role) return null;
  if (row.role !== 'admin' && row.role !== 'staff' && row.role !== 'user') return null;
  return {
    role: row.role,
    permissions: row.permissions && typeof row.permissions === 'object' ? row.permissions : {},
  };
}

export function hasPermission(profile: AdminAccessProfile | null, perm: string): boolean {
  if (!profile) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'staff') {
    const val = profile.permissions[perm] as unknown;
    return val === true || val === 'true';
  }
  return false;
}

export async function isProfileAdmin(sub: string, env: WorkerEnv): Promise<boolean> {
  const profile = await getAdminAccessProfile(sub, env);
  return profile?.role === 'admin';
}
