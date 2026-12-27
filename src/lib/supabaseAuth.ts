import type {
  CustomerOrderSummary,
  CustomerProfile,
  ReturnRequestRecord,
} from '../types/commerce';

/**
 * Real Supabase Auth (Email OTP) + Customer Profile / Orders / Returns REST client.
 * Uses ONLY public `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`.
 * Zero fake accounts, zero simulated OTP verification, zero service_role keys.
 */

const SESSION_STORAGE_KEY = 'ruha_supabase_session_v1';

export interface SupabaseSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId: string;
  email: string;
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey || !/^https:\/\//i.test(url)) return null;
  return { url, anonKey };
}

export function isSupabaseAuthConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function loadStoredSession(): SupabaseSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseSession>;
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.userId !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.expiresAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.expiresAt) return null;
    return {
      accessToken: parsed.accessToken,
      refreshToken: typeof parsed.refreshToken === 'string' ? parsed.refreshToken : '',
      expiresAt: parsed.expiresAt,
      userId: parsed.userId,
      email: parsed.email,
    };
  } catch {
    return null;
  }
}

export function saveStoredSession(session: SupabaseSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session) window.localStorage.removeItem(SESSION_STORAGE_KEY);
    else window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export async function sendEmailOtp(
  email: string,
  fullName: string,
  phone: string,
): Promise<{ ok: boolean; message: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      ok: false,
      message:
        'Supabase Authentication is not connected yet. Email OTP verification activates automatically once your Supabase URL and public anon key are configured.',
    };
  }

  try {
    const res = await fetch(`${cfg.url}/auth/v1/otp`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        create_user: true,
        data: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
      }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { msg?: string; error_description?: string };
      return {
        ok: false,
        message: err.msg || err.error_description || 'Could not send OTP email. Please try again.',
      };
    }

    return {
      ok: true,
      message: `A verification code has been sent to ${email.trim().toLowerCase()}. Please check your inbox and enter the 6-digit OTP.`,
    };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the authentication service. Please check your connection and try again.',
    };
  }
}

export async function verifyEmailOtpAndSaveProfile(
  email: string,
  token: string,
  fullName: string,
  phone: string,
): Promise<{ ok: boolean; session?: SupabaseSession; profile?: CustomerProfile; message: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, message: 'Supabase Authentication is not connected yet.' };
  }

  try {
    const res = await fetch(`${cfg.url}/auth/v1/verify`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'email',
        email: email.trim().toLowerCase(),
        token: token.trim(),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string; email?: string; email_confirmed_at?: string; user_metadata?: { full_name?: string; phone?: string } };
      msg?: string;
      error_description?: string;
    };

    if (!res.ok || !data.access_token || !data.user?.id) {
      return {
        ok: false,
        message: data.msg || data.error_description || 'Invalid or expired OTP code. Please try again.',
      };
    }

    const session: SupabaseSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || '',
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      userId: data.user.id,
      email: data.user.email || email.trim().toLowerCase(),
    };

    const resolvedName = fullName.trim() || data.user.user_metadata?.full_name || '';
    const resolvedPhone = phone.trim() || data.user.user_metadata?.phone || '';
    const verifiedAt = data.user.email_confirmed_at || new Date().toISOString();

    // Upsert customer profile securely under authenticated user's JWT (RLS enforces id = auth sub & role = 'user')
    await fetch(`${cfg.url}/rest/v1/profiles?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: session.userId,
        email: session.email,
        full_name: resolvedName,
        phone: resolvedPhone,
        email_verified_at: verifiedAt,
      }),
    });

    saveStoredSession(session);
    return {
      ok: true,
      session,
      profile: {
        id: session.userId,
        email: session.email,
        fullName: resolvedName,
        phone: resolvedPhone,
        emailVerifiedAt: verifiedAt,
      },
      message: 'Email verified and account signed in.',
    };
  } catch {
    return { ok: false, message: 'Unable to verify OTP right now. Please try again.' };
  }
}

export async function fetchMyProfile(session: SupabaseSession): Promise<CustomerProfile | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(session.userId)}&select=id,email,phone,full_name,email_verified_at`,
      {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          Accept: 'application/json',
        },
      },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      id: string;
      email: string | null;
      phone: string | null;
      full_name: string | null;
      email_verified_at: string | null;
    }>;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email || session.email,
      phone: row.phone || '',
      fullName: row.full_name || '',
      emailVerifiedAt: row.email_verified_at,
    };
  } catch {
    return null;
  }
}

export async function fetchMyOrders(session: SupabaseSession): Promise<CustomerOrderSummary[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) return [];
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/orders?user_id=eq.${encodeURIComponent(session.userId)}&order=created_at.desc&select=id,order_number,status,payment_status,currency_code,total_minor,created_at,order_items(id,product_name,reference_code,size_label,quantity,unit_price_minor)`,
      {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          Accept: 'application/json',
        },
      },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      id: string;
      order_number: string;
      status: string;
      payment_status: string;
      currency_code: string;
      total_minor: number;
      created_at: string;
      order_items?: Array<{
        id: string;
        product_name: string;
        reference_code: string;
        size_label: string | null;
        quantity: number;
        unit_price_minor: number;
      }>;
    }>;
    return rows.map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      status: row.status,
      paymentStatus: row.payment_status,
      currencyCode: row.currency_code,
      totalMinor: row.total_minor,
      createdAt: row.created_at,
      items: (row.order_items || []).map((it) => ({
        id: it.id,
        productName: it.product_name,
        referenceCode: it.reference_code,
        sizeLabel: it.size_label,
        quantity: it.quantity,
        unitPriceMinor: it.unit_price_minor,
      })),
    }));
  } catch {
    return [];
  }
}

export async function fetchMyReturnRequests(session: SupabaseSession): Promise<ReturnRequestRecord[]> {
  const cfg = getSupabaseConfig();
  if (!cfg) return [];
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/return_requests?user_id=eq.${encodeURIComponent(session.userId)}&order=created_at.desc&select=id,request_number,order_id,order_item_id,request_type,requested_size,reason,status,created_at`,
      {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          Accept: 'application/json',
        },
      },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      id: string;
      request_number: string;
      order_id: string;
      order_item_id: string | null;
      request_type: 'return' | 'exchange';
      requested_size: string | null;
      reason: string;
      status: string;
      created_at: string;
    }>;
    return rows.map((r) => ({
      id: r.id,
      requestNumber: r.request_number,
      orderId: r.order_id,
      orderItemId: r.order_item_id,
      requestType: r.request_type,
      requestedSize: r.requested_size,
      reason: r.reason,
      status: r.status,
      createdAt: r.created_at,
    }));
  } catch {
    return [];
  }
}

export async function submitReturnRequest(
  session: SupabaseSession,
  payload: {
    orderId: string;
    orderItemId?: string;
    requestType: 'return' | 'exchange';
    requestedSize?: string;
    reason: string;
  },
): Promise<{ ok: boolean; message: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, message: 'Supabase is not connected yet.' };
  }
  const requestNumber = `RR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
  try {
    const res = await fetch(`${cfg.url}/rest/v1/return_requests`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        request_number: requestNumber,
        order_id: payload.orderId,
        order_item_id: payload.orderItemId || null,
        user_id: session.userId,
        request_type: payload.requestType,
        requested_size: payload.requestedSize?.trim() || null,
        reason: payload.reason.trim(),
        status: 'requested',
      }),
    });
    if (!res.ok) {
      return {
        ok: false,
        message: 'Could not submit return/exchange request. Please verify the order ID or contact us on WhatsApp.',
      };
    }
    return {
      ok: true,
      message: `Request ${requestNumber} submitted for review.`,
    };
  } catch {
    return { ok: false, message: 'Network error submitting request. Please try again.' };
  }
}

export async function signOutSupabase(session: SupabaseSession | null): Promise<void> {
  const cfg = getSupabaseConfig();
  saveStoredSession(null);
  if (!cfg || !session?.accessToken) return;
  try {
    await fetch(`${cfg.url}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
  } catch {
    // Session cleared locally regardless
  }
}
