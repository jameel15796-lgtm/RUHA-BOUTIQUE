import { jsonResponse } from '../types';

/**
 * Enforces per-IP rate limits using Cloudflare's native Rate Limiting binding.
 * Never store mutable request counters in module-level memory on Workers.
 */
export async function enforceRateLimit(
  request: Request,
  limiter: RateLimit,
  routeKey: string,
  corsHeaders: Headers,
): Promise<Response | null> {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await limiter.limit({ key: `${routeKey}:${ip}` });
  if (!success) {
    return jsonResponse(
      { error: 'Too many requests. Please wait a moment and try again.' },
      429,
      corsHeaders,
    );
  }
  return null;
}
