export interface WorkerEnv {
  // Bindings (regenerate exact types with `npm run types` once Wrangler is installed)
  MEDIA_PUBLIC: R2Bucket;
  MEDIA_PRIVATE: R2Bucket;
  API_RATE_LIMITER: RateLimit;
  SUBMIT_RATE_LIMITER: RateLimit;

  // Secrets & env vars
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_JWKS_URL?: string;
  ALLOWED_ORIGINS: string;
  TURNSTILE_SECRET_KEY?: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_PROJECT_NUMBER?: string;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  NOTIFICATION_EMAIL?: string;
  R2_PUBLIC_BASE_URL?: string;
}

export function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: Headers,
): Response {
  const headers = new Headers(corsHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(body), { status, headers });
}
