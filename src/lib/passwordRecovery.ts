import { saveStoredSession } from './supabaseAuth';

/**
 * Dedicated Supabase Auth password-recovery helper (zero extra dependencies).
 * Matches the repository's direct GoTrue REST architecture using ONLY public
 * `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
 *
 * Security design:
 * - Recovery tokens are stored strictly in `sessionStorage` (NOT `localStorage`)
 *   so they survive page refresh on `/auth/reset-password` without promoting an
 *   active `/admin` session.
 * - Tokens are scrubbed from `window.location` immediately after parsing.
 * - Every recovery token is validated live against `GET /auth/v1/user`.
 * - After password update, both the one-time recovery session and any stale
 *   stored session are cleared and the recovery token is logged out.
 * - Never logs, displays, or exposes passwords, tokens, or `service_role` keys.
 */

export const RECOVERY_STORAGE_KEY = 'ruha_password_recovery_v1';
export const PKCE_RECOVERY_VERIFIER_KEY = 'ruha_pkce_recovery_verifier';
export const AUTH_EVENT_NAME = 'ruha:auth-event';

export interface RecoverySession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId?: string;
}

export type ParsedRecoveryCallback =
  | {
      kind: 'hash_tokens';
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
    }
  | { kind: 'token_hash'; tokenHash: string }
  | { kind: 'pkce_code'; code: string }
  | { kind: 'error'; code: string; message: string }
  | { kind: 'none' };

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey || !/^https:\/\//i.test(url)) return null;
  return { url, anonKey };
}

export function isPasswordRecoveryConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

function toSafeRecoveryErrorMessage(code: string, description: string): string {
  const c = code.trim().toLowerCase();
  const d = description.trim().toLowerCase();
  if (c === 'otp_expired' || d.includes('expired')) {
    return 'This password reset link has expired or has already been used. Please request a new password recovery email.';
  }
  if (c === 'access_denied' || d.includes('invalid')) {
    return 'This password reset link is invalid or has already been used. Please request a new password recovery email.';
  }
  return 'Could not verify this password reset link. Please request a new password recovery email.';
}

export function parseRecoveryCallback(search: string, hash: string): ParsedRecoveryCallback {
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

  const errCode = hashParams.get('error_code') || searchParams.get('error_code') || hashParams.get('error') || searchParams.get('error');
  const errDesc = hashParams.get('error_description') || searchParams.get('error_description') || '';
  if (errCode) {
    return {
      kind: 'error',
      code: errCode,
      message: toSafeRecoveryErrorMessage(errCode, errDesc),
    };
  }

  const hashType = (hashParams.get('type') || '').toLowerCase();
  const accessToken = (hashParams.get('access_token') || '').trim();
  if (hashType === 'recovery' && accessToken) {
    const refreshToken = (hashParams.get('refresh_token') || '').trim();
    const rawExpires = Number(hashParams.get('expires_in') || '3600');
    const expiresIn = Number.isFinite(rawExpires) && rawExpires > 0 ? Math.min(rawExpires, 86400) : 3600;
    return { kind: 'hash_tokens', accessToken, refreshToken, expiresIn };
  }

  const searchType = (searchParams.get('type') || '').toLowerCase();
  const tokenHash = (searchParams.get('token_hash') || hashParams.get('token_hash') || '').trim();
  if (tokenHash && (searchType === 'recovery' || hashType === 'recovery')) {
    return { kind: 'token_hash', tokenHash };
  }

  const code = (searchParams.get('code') || '').trim();
  if (code) {
    return { kind: 'pkce_code', code };
  }

  return { kind: 'none' };
}

/**
 * Detects Supabase recovery parameters on ANY route (including the Site URL `/`),
 * so Dashboard-initiated "Send password recovery" emails always redirect to `/auth/reset-password`.
 */
export function hasSupabaseRecoveryParams(search: string, hash: string): boolean {
  const searchParams = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);

  const hashType = (hashParams.get('type') || '').toLowerCase();
  const searchType = (searchParams.get('type') || '').toLowerCase();

  if (hashType === 'recovery' || searchType === 'recovery') return true;
  if (hashParams.get('access_token') && hashType === 'recovery') return true;
  if (searchParams.get('token_hash') && searchType === 'recovery') return true;

  const errCode = (hashParams.get('error_code') || searchParams.get('error_code') || '').toLowerCase();
  if (errCode === 'otp_expired') return true;

  // PKCE code only triggers global redirect if a recovery PKCE verifier was explicitly started.
  if (searchParams.get('code') && typeof window !== 'undefined') {
    try {
      if (window.sessionStorage.getItem(PKCE_RECOVERY_VERIFIER_KEY)) return true;
    } catch {
      // ignore storage errors
    }
  }

  return false;
}

export function loadRecoverySession(): RecoverySession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(RECOVERY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RecoverySession>;
    if (
      typeof parsed.accessToken !== 'string' ||
      !parsed.accessToken ||
      typeof parsed.expiresAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() >= parsed.expiresAt) {
      window.sessionStorage.removeItem(RECOVERY_STORAGE_KEY);
      return null;
    }
    return {
      accessToken: parsed.accessToken,
      refreshToken: typeof parsed.refreshToken === 'string' ? parsed.refreshToken : '',
      expiresAt: parsed.expiresAt,
      userId: typeof parsed.userId === 'string' ? parsed.userId : undefined,
    };
  } catch {
    return null;
  }
}

export function saveRecoverySession(session: RecoverySession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session) window.sessionStorage.removeItem(RECOVERY_STORAGE_KEY);
    else window.sessionStorage.setItem(RECOVERY_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore private-mode storage errors
  }
}

function scrubRecoveryUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    window.history.replaceState(null, '', '/auth/reset-password');
  } catch {
    // Ignore history API restrictions
  }
}

function emitPasswordRecoveryEvent(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(AUTH_EVENT_NAME, { detail: { event: 'PASSWORD_RECOVERY' } }));
}

async function verifyTokenWithSupabase(
  cfg: { url: string; anonKey: string },
  accessToken: string,
): Promise<{ ok: true; userId?: string } | { ok: false; message: string }> {
  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      return {
        ok: false,
        message: 'This password reset link is invalid or has expired. Please request a new password recovery email.',
      };
    }
    const user = (await res.json().catch(() => ({}))) as { id?: string };
    return { ok: true, userId: typeof user.id === 'string' ? user.id : undefined };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the authentication service. Please check your connection and try again.',
    };
  }
}

export function validateNewPassword(
  password: string,
  confirmPassword: string,
): { ok: true } | { ok: false; message: string } {
  if (!password) return { ok: false, message: 'Please enter a new password.' };
  if (password.length < 8) {
    return { ok: false, message: 'Password must be at least 8 characters long.' };
  }
  if (password.length > 128) {
    return { ok: false, message: 'Password must be 128 characters or fewer.' };
  }
  if (password !== confirmPassword) {
    return { ok: false, message: 'New password and confirmation password do not match.' };
  }
  return { ok: true };
}

/**
 * Resolves and validates a Supabase password recovery session from:
 * 1) Implicit hash tokens (`#access_token=...&type=recovery`)
 * 2) Query `token_hash` (`?token_hash=...&type=recovery`)
 * 3) PKCE `?code=...` (when code verifier exists in sessionStorage)
 * 4) Existing `sessionStorage` recovery session (supports safe page refresh)
 */
export async function resolveRecoverySession(
  search: string,
  hash: string,
): Promise<{ ok: true; session: RecoverySession; event: 'PASSWORD_RECOVERY' } | { ok: false; message: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      ok: false,
      message: 'Authentication service is not configured yet. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }

  const parsed = parseRecoveryCallback(search, hash);

  if (parsed.kind === 'error') {
    saveRecoverySession(null);
    scrubRecoveryUrl();
    return { ok: false, message: parsed.message };
  }

  if (parsed.kind === 'hash_tokens') {
    const check = await verifyTokenWithSupabase(cfg, parsed.accessToken);
    if (!check.ok) {
      saveRecoverySession(null);
      scrubRecoveryUrl();
      return { ok: false, message: check.message };
    }
    const session: RecoverySession = {
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      expiresAt: Date.now() + parsed.expiresIn * 1000,
      userId: check.userId,
    };
    saveRecoverySession(session);
    scrubRecoveryUrl();
    emitPasswordRecoveryEvent();
    return { ok: true, session, event: 'PASSWORD_RECOVERY' };
  }

  if (parsed.kind === 'token_hash') {
    try {
      const res = await fetch(`${cfg.url}/auth/v1/verify`, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'recovery',
          token_hash: parsed.tokenHash,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        user?: { id?: string };
      };
      if (!res.ok || !data.access_token) {
        saveRecoverySession(null);
        scrubRecoveryUrl();
        return {
          ok: false,
          message: 'This password reset link is invalid or has expired. Please request a new password recovery email.',
        };
      }
      const session: RecoverySession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token || '',
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        userId: data.user?.id,
      };
      saveRecoverySession(session);
      scrubRecoveryUrl();
      emitPasswordRecoveryEvent();
      return { ok: true, session, event: 'PASSWORD_RECOVERY' };
    } catch {
      scrubRecoveryUrl();
      return { ok: false, message: 'Network error verifying password reset link. Please try again.' };
    }
  }

  if (parsed.kind === 'pkce_code') {
    let verifier = '';
    try {
      verifier = window.sessionStorage.getItem(PKCE_RECOVERY_VERIFIER_KEY) || '';
    } catch {
      verifier = '';
    }
    if (!verifier) {
      scrubRecoveryUrl();
      saveRecoverySession(null);
      return {
        ok: false,
        message:
          'This recovery link uses PKCE verification without a matching browser session. Open the link in the same browser where it was requested, or request a new recovery email.',
      };
    }
    try {
      const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=pkce`, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          auth_code: parsed.code,
          code_verifier: verifier,
        }),
      });
      window.sessionStorage.removeItem(PKCE_RECOVERY_VERIFIER_KEY);
      const data = (await res.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        user?: { id?: string };
      };
      if (!res.ok || !data.access_token) {
        saveRecoverySession(null);
        scrubRecoveryUrl();
        return {
          ok: false,
          message: 'This password reset link is invalid or has expired. Please request a new password recovery email.',
        };
      }
      const session: RecoverySession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token || '',
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        userId: data.user?.id,
      };
      saveRecoverySession(session);
      scrubRecoveryUrl();
      emitPasswordRecoveryEvent();
      return { ok: true, session, event: 'PASSWORD_RECOVERY' };
    } catch {
      scrubRecoveryUrl();
      return { ok: false, message: 'Network error exchanging recovery code. Please try again.' };
    }
  }

  // Fallback for page refresh on /auth/reset-password after URL scrubbing
  const existing = loadRecoverySession();
  if (!existing) {
    return {
      ok: false,
      message: 'No active password reset session was found. Open the recovery link from your email to set a new password.',
    };
  }
  const recheck = await verifyTokenWithSupabase(cfg, existing.accessToken);
  if (!recheck.ok) {
    saveRecoverySession(null);
    return { ok: false, message: recheck.message };
  }
  return { ok: true, session: existing, event: 'PASSWORD_RECOVERY' };
}

/**
 * Updates the authenticated user's password via Supabase Auth's `PUT /auth/v1/user`
 * (the exact endpoint invoked by `supabase.auth.updateUser({ password })`), then
 * logs out the one-time recovery session and clears any stale local session so
 * the user signs in cleanly at `/admin` with `ruhaadmin` and the new password.
 */
export async function updatePasswordWithRecoverySession(
  session: RecoverySession,
  newPassword: string,
): Promise<{ ok: boolean; message: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, message: 'Authentication service is not configured.' };
  }
  if (!session?.accessToken || Date.now() >= session.expiresAt) {
    saveRecoverySession(null);
    return {
      ok: false,
      message: 'Your password reset session has expired. Please request a new recovery link.',
    };
  }

  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password: newPassword }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { msg?: string; error_description?: string; message?: string };
      const detail = err.msg || err.error_description || err.message || '';
      if (res.status === 401 || res.status === 403) {
        saveRecoverySession(null);
        return {
          ok: false,
          message: 'Your password reset link has expired or is invalid. Please request a new recovery email.',
        };
      }
      return {
        ok: false,
        message: detail || 'Could not update password. Please choose a stronger password and try again.',
      };
    }

    // Best-effort revoke one-time recovery session & clear any stale stored login
    await fetch(`${cfg.url}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
      },
    }).catch(() => {});

    saveRecoverySession(null);
    saveStoredSession(null);
    return {
      ok: true,
      message: 'Password updated successfully. Redirecting to Admin login…',
    };
  } catch {
    return {
      ok: false,
      message: 'Network error updating password. Please check your connection and try again.',
    };
  }
}
