import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.join(__dirname, 'data');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');
const NEWSLETTER_FILE = path.join(DATA_DIR, 'newsletter.json');

const PORT = Number(process.env.PORT || 8787);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const rateLimitStore = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

async function ensureDataFile(filePath) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, '[]\n', 'utf-8');
  }
}

async function readJsonArray(filePath) {
  await ensureDataFile(filePath);
  const raw = await fs.readFile(filePath, 'utf-8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeJsonArrayAtomic(filePath, records) {
  await ensureDataFile(filePath);
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(records, null, 2) + '\n', 'utf-8');
  await fs.rename(tmpPath, filePath);
}

function getSecurityHeaders(contentType) {
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  if (ALLOWED_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = ALLOWED_ORIGIN;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return headers;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, getSecurityHeaders('application/json; charset=utf-8'));
  res.end(body);
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  entry.count += 1;
  rateLimitStore.set(ip, entry);
  return entry.count <= RATE_LIMIT_MAX_REQUESTS;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request payload exceeds allowed size.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload.'), { status: 400 }));
      }
    });
    req.on('error', () => {
      reject(Object.assign(new Error('Failed to read request body.'), { status: 400 }));
    });
  });
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r/g, '').trim().slice(0, maxLen);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(phone);
}

function createReferenceId() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `RB-${y}${m}${d}-${rand}`;
}

function getEmailDeliveryStatus() {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.NOTIFICATION_EMAIL &&
      process.env.FROM_EMAIL,
  );
}

async function sendResendNotification(record) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFICATION_EMAIL;
  const from = process.env.FROM_EMAIL;
  if (!apiKey || !to || !from) return { sent: false, reason: 'not_configured' };

  const textBody = [
    `New RUHA BOUTIQUE Enquiry (${record.referenceId})`,
    `Received: ${record.createdAt}`,
    `Name: ${record.name}`,
    `Phone / WhatsApp: ${record.phone}`,
    `Email: ${record.email || 'Not provided'}`,
    `Country: ${record.country}`,
    `Interest: ${record.interest}`,
    record.productName ? `Creation: ${record.productName}` : '',
    record.preferredSize ? `Size: ${record.preferredSize}` : '',
    '',
    'Message:',
    record.message,
  ]
    .filter(Boolean)
    .join('\n');

  const emailPayload = {
    from,
    to: [to],
    subject: `RUHA BOUTIQUE Enquiry — ${record.referenceId} (${record.name})`,
    text: textBody,
  };
  if (record.email) {
    emailPayload.reply_to = record.email;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(emailPayload),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    return { sent: false, reason: `provider_error_${response.status}`, detail: errText.slice(0, 200) };
  }

  return { sent: true };
}

function getPublicContactConfig() {
  return {
    email: process.env.BOUTIQUE_EMAIL?.trim() || null,
    whatsapp: process.env.BOUTIQUE_WHATSAPP?.trim() || null,
    phone: process.env.BOUTIQUE_PHONE?.trim() || null,
    instagramUrl: process.env.INSTAGRAM_URL?.trim() || null,
    emailDeliveryConfigured: getEmailDeliveryStatus(),
  };
}

async function handleApiRequest(req, res, pathname) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, getSecurityHeaders());
    res.end();
    return;
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    const contact = getPublicContactConfig();
    sendJson(res, 200, {
      status: 'ok',
      service: 'ruha-boutique-api',
      persistence: 'local-json-store',
      emailDeliveryConfigured: contact.emailDeliveryConfigured,
      verifiedContactChannels: {
        email: Boolean(contact.email),
        whatsapp: Boolean(contact.whatsapp),
        instagram: Boolean(contact.instagramUrl),
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (pathname === '/api/config' && req.method === 'GET') {
    sendJson(res, 200, getPublicContactConfig());
    return;
  }

  const clientIp = getClientIp(req);
  if ((pathname === '/api/enquiries' || pathname === '/api/newsletter') && req.method === 'POST') {
    if (!checkRateLimit(clientIp)) {
      sendJson(res, 429, {
        error: 'Too many requests were sent from this connection. Please wait a few minutes and try again.',
      });
      return;
    }
  }

  if (pathname === '/api/enquiries' && req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err.status || 400, { error: err.message });
      return;
    }

    // Silent honeypot check for automated spam bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      sendJson(res, 201, {
        ok: true,
        referenceId: createReferenceId(),
        emailDelivery: 'pending_configuration',
        message: 'Thank you. Your enquiry has been received.',
      });
      return;
    }

    const name = sanitizeText(body.name, 120);
    const phone = sanitizeText(body.phone, 32);
    const email = sanitizeText(body.email, 160).toLowerCase();
    const country = sanitizeText(body.country, 80);
    const interest = sanitizeText(body.interest, 120);
    const productName = sanitizeText(body.productName, 140);
    const preferredSize = sanitizeText(body.preferredSize, 24);
    const message = sanitizeText(body.message, 3000);

    const fieldErrors = {};
    if (name.length < 2) fieldErrors.name = 'Please enter your full name.';
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Please enter a valid phone or WhatsApp number (include country code if outside India).';
    }
    if (email && !isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address, or leave it blank.';
    }
    if (country.length < 2) fieldErrors.country = 'Please select or enter your country.';
    if (interest.length < 2) fieldErrors.interest = 'Please choose a collection or enquiry subject.';
    if (message.length < 10) fieldErrors.message = 'Please share a brief note (at least 10 characters).';

    if (Object.keys(fieldErrors).length > 0) {
      sendJson(res, 400, {
        error: 'Please review the highlighted fields before submitting your enquiry.',
        fieldErrors,
      });
      return;
    }

    const record = {
      referenceId: createReferenceId(),
      name,
      phone,
      email: email || null,
      country,
      interest,
      productName: productName || null,
      preferredSize: preferredSize || null,
      message,
      createdAt: new Date().toISOString(),
      emailDelivery: 'pending_configuration',
    };

    try {
      const delivery = await sendResendNotification(record);
      record.emailDelivery = delivery.sent ? 'sent' : delivery.reason;
    } catch {
      record.emailDelivery = 'provider_unreachable';
    }

    const existing = await readJsonArray(ENQUIRIES_FILE);
    existing.push(record);
    await writeJsonArrayAtomic(ENQUIRIES_FILE, existing);

    sendJson(res, 201, {
      ok: true,
      referenceId: record.referenceId,
      savedLocally: true,
      emailDelivery: record.emailDelivery,
      message:
        record.emailDelivery === 'sent'
          ? 'Thank you for writing to RUHA BOUTIQUE. Your enquiry has been recorded and forwarded to our boutique inbox.'
          : 'Your enquiry has been validated and saved to the local server store. Live email delivery is awaiting SMTP/Resend configuration on the server.',
    });
    return;
  }

  if (pathname === '/api/newsletter' && req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err.status || 400, { error: err.message });
      return;
    }

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      sendJson(res, 201, { ok: true, status: 'subscribed' });
      return;
    }

    const email = sanitizeText(body.email, 160).toLowerCase();
    const region = sanitizeText(body.region, 80) || 'Not specified';

    if (!isValidEmail(email)) {
      sendJson(res, 400, { error: 'Please enter a valid email address.' });
      return;
    }

    const existing = await readJsonArray(NEWSLETTER_FILE);
    const alreadyExists = existing.some((item) => item.email === email);
    if (alreadyExists) {
      sendJson(res, 200, {
        ok: true,
        status: 'already_subscribed',
        providerConfigured: getEmailDeliveryStatus(),
        message: 'This email address is already recorded on our local dispatch list.',
      });
      return;
    }

    const record = {
      id: `NL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      email,
      region,
      subscribedAt: new Date().toISOString(),
    };
    existing.push(record);
    await writeJsonArrayAtomic(NEWSLETTER_FILE, existing);

    sendJson(res, 201, {
      ok: true,
      status: 'subscribed',
      providerConfigured: getEmailDeliveryStatus(),
      message: getEmailDeliveryStatus()
        ? 'Thank you. Your address has been added for future collection notes and journal releases.'
        : 'Your address has been saved to the local server subscription list. Automated email dispatch requires an external mailing provider configuration.',
    });
    return;
  }

  sendJson(res, 404, { error: 'API endpoint not found.' });
}

async function serveStatic(res, pathname) {
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let targetPath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

  const relativePath = path.relative(DIST_DIR, targetPath);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    res.writeHead(403, getSecurityHeaders('text/plain; charset=utf-8'));
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(targetPath);
    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
    }
    const content = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const cacheControl =
      ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable';
    res.writeHead(200, {
      ...getSecurityHeaders(MIME_TYPES[ext] || 'application/octet-stream'),
      'Cache-Control': cacheControl,
    });
    res.end(content);
  } catch {
    // SPA fallback to index.html for client-side routes
    try {
      const indexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'));
      res.writeHead(200, {
        ...getSecurityHeaders('text/html; charset=utf-8'),
        'Cache-Control': 'no-cache',
      });
      res.end(indexHtml);
    } catch {
      res.writeHead(404, getSecurityHeaders('text/plain; charset=utf-8'));
      res.end('Production build not found. Run npm run build first.');
    }
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = requestUrl.pathname;

    if (pathname.startsWith('/api/')) {
      await handleApiRequest(req, res, pathname);
      return;
    }

    await serveStatic(res, pathname);
  } catch (err) {
    sendJson(res, 500, { error: 'An unexpected server error occurred.' });
    console.error('[ruha-boutique-api]', err);
  }
});

server.listen(PORT, () => {
  console.log(`RUHA BOUTIQUE server listening on http://localhost:${PORT}`);
});
