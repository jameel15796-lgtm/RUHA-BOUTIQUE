export function resolveCorsHeaders(request: Request, allowedOriginsCsv: string): Headers {
  const headers = new Headers({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    Vary: 'Origin',
  });

  const origin = request.headers.get('Origin');
  if (!origin) return headers;

  const allowList = allowedOriginsCsv
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (allowList.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    headers.set(
      'Access-Control-Allow-Headers',
      'Authorization, Content-Type, X-Firebase-AppCheck, CF-Turnstile-Token',
    );
    headers.set('Access-Control-Max-Age', '600');
  }

  return headers;
}

export function isOriginAllowed(request: Request, allowedOriginsCsv: string): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Mobile apps & server-to-server requests send no Origin header
  const allowList = allowedOriginsCsv
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return allowList.includes(origin);
}
