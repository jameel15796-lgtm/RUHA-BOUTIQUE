import { jsonResponse, type WorkerEnv } from './types';
import { isOriginAllowed, resolveCorsHeaders } from './middleware/cors';
import { enforceRateLimit } from './middleware/rateLimit';
import { verifyAppCheckToken, verifyTurnstileToken } from './middleware/botCheck';
import { getAdminAccessProfile, hasPermission, verifyBearerJwt } from './middleware/auth';
import { supabaseAdminRequest, writeAuditLog } from './lib/supabase';
import { sendResendEmail } from './lib/resend';
import {
  ALLOWED_MEDIA_TYPES,
  buildSafeR2Key,
  getBucketForVisibility,
  MAX_UPLOAD_BYTES,
  readBoundedUploadBytes,
} from './lib/r2';
import {
  isValidEmail,
  isValidPhone,
  isValidSizeLabel,
  isValidUuid,
  readJsonBodyWithLimit,
  verifyFileMagicBytes,
} from './lib/security';

function createReferenceId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `RB-${y}${m}${d}-${rand}`;
}

async function verifyBotProtection(request: Request, env: WorkerEnv) {
  const isMobileClient = request.headers.has('X-Firebase-AppCheck');
  return {
    isMobileClient,
    result: isMobileClient
      ? await verifyAppCheckToken(request, env)
      : await verifyTurnstileToken(request, env),
  };
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    const corsHeaders = resolveCorsHeaders(request, env.ALLOWED_ORIGINS || '');
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (!isOriginAllowed(request, env.ALLOWED_ORIGINS || '')) {
      return jsonResponse({ error: 'Origin not permitted.' }, 403, corsHeaders);
    }

    const generalLimit = await enforceRateLimit(request, env.API_RATE_LIMITER, 'api', corsHeaders);
    if (generalLimit) return generalLimit;

    if (url.pathname === '/v1/health' && request.method === 'GET') {
      return jsonResponse({ status: 'ok', service: 'ruha-boutique-api' }, 200, corsHeaders);
    }

    // -----------------------------------------------------------------------
    // POST /v1/enquiries (32 KB cap, honeypot, Turnstile/App Check, phone req)
    // -----------------------------------------------------------------------
    if (url.pathname === '/v1/enquiries' && request.method === 'POST') {
      const submitLimit = await enforceRateLimit(
        request,
        env.SUBMIT_RATE_LIMITER,
        'enquiries',
        corsHeaders,
      );
      if (submitLimit) return submitLimit;

      const parsed = await readJsonBodyWithLimit(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, corsHeaders);
      const body = parsed.data;

      // Silent honeypot spam check
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        return jsonResponse({ ok: true, referenceId: createReferenceId() }, 201, corsHeaders);
      }

      const { isMobileClient, result: botCheck } = await verifyBotProtection(request, env);
      if (!botCheck.ok) {
        return jsonResponse(
          { error: 'Bot verification failed.', reason: botCheck.reason },
          403,
          corsHeaders,
        );
      }

      const name = String(body.name ?? '').trim().slice(0, 120);
      const phone = String(body.phone ?? '').trim().slice(0, 32);
      const email = String(body.email ?? '').trim().toLowerCase().slice(0, 160);
      const country = String(body.country ?? '').trim().slice(0, 80);
      const interest = String(body.interest ?? '').trim().slice(0, 120);
      const productName = body.productName ? String(body.productName).trim().slice(0, 140) : null;
      const productId = body.productId ? String(body.productId).trim() : null;
      const rawSize = body.preferredSize ? String(body.preferredSize).trim() : null;
      const message = String(body.message ?? '').trim().slice(0, 3000);

      if (productId && !isValidUuid(productId)) {
        return jsonResponse({ error: 'Invalid product identifier.' }, 400, corsHeaders);
      }

      if (rawSize && !isValidSizeLabel(rawSize)) {
        return jsonResponse({ error: 'Invalid preferred size.' }, 400, corsHeaders);
      }

      if (
        name.length < 2 ||
        !isValidPhone(phone) ||
        (email && !isValidEmail(email)) ||
        country.length < 2 ||
        message.length < 10
      ) {
        return jsonResponse({ error: 'Please provide valid required enquiry fields.' }, 400, corsHeaders);
      }

      const identity = await verifyBearerJwt(request, env);
      const referenceId = createReferenceId();

      const insertRes = await supabaseAdminRequest(env, '/rest/v1/enquiries', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          reference_id: referenceId,
          user_id: identity?.sub ?? null,
          product_id: productId,
          product_name: productName,
          customer_name: name,
          phone,
          email: email || null,
          country,
          interest: interest || 'General Boutique Enquiry',
          preferred_size: rawSize,
          message,
          source: isMobileClient ? 'mobile' : 'web',
          email_delivery_status: 'pending',
        }),
      });

      if (!insertRes.ok) {
        console.error(
          JSON.stringify({ level: 'error', event: 'enquiry_insert_failed', status: insertRes.status }),
        );
        return jsonResponse({ error: 'Could not save enquiry right now.' }, 502, corsHeaders);
      }

      ctx.waitUntil(
        sendResendEmail(env, {
          subject: `RUHA BOUTIQUE Enquiry — ${referenceId} (${name})`,
          replyTo: email || undefined,
          text: [
            `Reference: ${referenceId}`,
            `Name: ${name}`,
            `Phone / WhatsApp: ${phone}`,
            `Email: ${email || 'Not provided'}`,
            `Country: ${country}`,
            productName ? `Product: ${productName}` : `Interest: ${interest}`,
            rawSize ? `Size: ${rawSize}` : '',
            '',
            message,
          ]
            .filter(Boolean)
            .join('\n'),
        }),
      );

      return jsonResponse({ ok: true, referenceId }, 201, corsHeaders);
    }

    // -----------------------------------------------------------------------
    // POST /v1/newsletter (32 KB cap, honeypot, Turnstile/App Check, dup safe)
    // -----------------------------------------------------------------------
    if (url.pathname === '/v1/newsletter' && request.method === 'POST') {
      const submitLimit = await enforceRateLimit(
        request,
        env.SUBMIT_RATE_LIMITER,
        'newsletter',
        corsHeaders,
      );
      if (submitLimit) return submitLimit;

      const parsed = await readJsonBodyWithLimit(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, corsHeaders);
      const body = parsed.data;

      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        return jsonResponse({ ok: true, status: 'subscribed' }, 201, corsHeaders);
      }

      const { result: botCheck } = await verifyBotProtection(request, env);
      if (!botCheck.ok) {
        return jsonResponse(
          { error: 'Bot verification failed.', reason: botCheck.reason },
          403,
          corsHeaders,
        );
      }

      const email = String(body.email ?? '').trim().toLowerCase().slice(0, 160);
      const region = String(body.region ?? 'Not specified').trim().slice(0, 80) || 'Not specified';

      if (!isValidEmail(email)) {
        return jsonResponse({ error: 'Please enter a valid email address.' }, 400, corsHeaders);
      }

      const existingRes = await supabaseAdminRequest(
        env,
        `/rest/v1/newsletter_subscribers?email=eq.${encodeURIComponent(email)}&select=id&limit=1`,
        { method: 'GET' },
      );
      if (!existingRes.ok) {
        return jsonResponse({ error: 'Could not process subscription right now.' }, 502, corsHeaders);
      }
      const existing = (await existingRes.json()) as Array<{ id: string }>;
      if (existing.length > 0) {
        return jsonResponse({ ok: true, status: 'already_subscribed' }, 200, corsHeaders);
      }

      const insertRes = await supabaseAdminRequest(env, '/rest/v1/newsletter_subscribers', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ email, region }),
      });

      if (!insertRes.ok) {
        return jsonResponse({ error: 'Could not save subscription right now.' }, 502, corsHeaders);
      }

      return jsonResponse({ ok: true, status: 'subscribed' }, 201, corsHeaders);
    }

    // -----------------------------------------------------------------------
    // POST /v1/admin/media/upload (Admin only, UUID check, magic-byte verify,
    // bounded streaming read, R2 head check, automatic R2 cleanup on DB fail)
    // -----------------------------------------------------------------------
    if (url.pathname === '/v1/admin/media/upload' && request.method === 'POST') {
      const identity = await verifyBearerJwt(request, env);
      if (!identity) return jsonResponse({ error: 'Authentication required.' }, 401, corsHeaders);
      const accessProfile = await getAdminAccessProfile(identity.sub, env);
      if (!hasPermission(accessProfile, 'products')) {
        return jsonResponse({ error: 'Admin or products staff permission required.' }, 403, corsHeaders);
      }

      const contentType = (request.headers.get('Content-Type') ?? '').split(';')[0].trim();
      const productId = url.searchParams.get('productId') ?? '';
      const visibility = url.searchParams.get('visibility') === 'private' ? 'private' : 'public';
      const altText = (url.searchParams.get('altText') ?? '').trim().slice(0, 200);
      const caption = (url.searchParams.get('caption') ?? '').trim().slice(0, 240);
      const isDetail = url.searchParams.get('isDetail') === 'true';
      const rawSortOrder = url.searchParams.get('sortOrder');
      const sortOrder =
        rawSortOrder !== null && Number.isFinite(Number(rawSortOrder))
          ? Math.max(0, Math.floor(Number(rawSortOrder)))
          : 0;

      if (!ALLOWED_MEDIA_TYPES[contentType]) {
        return jsonResponse({ error: 'Unsupported media MIME type.' }, 400, corsHeaders);
      }
      if (!isValidUuid(productId)) {
        return jsonResponse({ error: 'A valid product UUID is required.' }, 400, corsHeaders);
      }

      const declaredSize = Number(request.headers.get('Content-Length') ?? '0');
      if (declaredSize > MAX_UPLOAD_BYTES) {
        return jsonResponse({ error: 'File exceeds the 15 MB maximum upload size.' }, 413, corsHeaders);
      }

      const readResult = await readBoundedUploadBytes(request.body, MAX_UPLOAD_BYTES);
      if (!readResult.ok) {
        return jsonResponse({ error: readResult.error }, readResult.status, corsHeaders);
      }

      // Verify actual binary magic bytes match declared MIME type
      if (!verifyFileMagicBytes(readResult.bytes, contentType)) {
        return jsonResponse(
          { error: 'File content signature does not match declared Content-Type.' },
          400,
          corsHeaders,
        );
      }

      const productCheck = await supabaseAdminRequest(
        env,
        `/rest/v1/products?id=eq.${encodeURIComponent(productId.toLowerCase())}&select=id&limit=1`,
        { method: 'GET' },
      );
      if (!productCheck.ok) {
        return jsonResponse({ error: 'Could not verify target product.' }, 502, corsHeaders);
      }
      const productRows = (await productCheck.json().catch(() => [])) as Array<{ id?: string }>;
      if (!productRows[0]?.id) {
        return jsonResponse({ error: 'Target product not found.' }, 404, corsHeaders);
      }

      const key = buildSafeR2Key(productId, contentType);
      if (!key) {
        return jsonResponse({ error: 'Could not construct safe object key.' }, 400, corsHeaders);
      }

      const bucket = getBucketForVisibility(env, visibility);
      await bucket.put(key, readResult.bytes, {
        httpMetadata: { contentType },
        customMetadata: { uploadedBy: identity.sub, productId },
      });

      const stored = await bucket.head(key);
      const actualSize = stored?.size ?? readResult.bytes.byteLength;
      if (actualSize !== readResult.bytes.byteLength || actualSize > MAX_UPLOAD_BYTES) {
        await bucket.delete(key).catch(() => {});
        return jsonResponse({ error: 'Uploaded file size verification failed.' }, 502, corsHeaders);
      }

      const dbRes = await supabaseAdminRequest(env, '/rest/v1/product_media', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          product_id: productId.toLowerCase(),
          r2_object_key: key,
          content_type: contentType,
          byte_size: actualSize,
          alt_text: altText,
          caption,
          is_detail: isDetail,
          sort_order: sortOrder,
          visibility,
          uploaded_by: identity.sub,
        }),
      });

      if (!dbRes.ok) {
        // Prevent orphaned R2 objects if Postgres insert fails
        await bucket.delete(key).catch(() => {});
        console.error(
          JSON.stringify({ level: 'error', event: 'media_db_insert_failed_cleaned_r2', status: dbRes.status }),
        );
        return jsonResponse({ error: 'Failed to save media record; upload rolled back.' }, 502, corsHeaders);
      }

      const insertedRows = (await dbRes.json().catch(() => [])) as Array<{ id?: string }>;
      const mediaId = insertedRows[0]?.id ?? null;

      ctx.waitUntil(
        writeAuditLog(env, {
          actorId: identity.sub,
          action: 'media.uploaded',
          entityType: 'product_media',
          entityId: mediaId ?? key,
          metadata: { productId: productId.toLowerCase(), visibility, contentType, byteSize: actualSize, key },
        }),
      );

      return jsonResponse(
        {
          ok: true,
          id: mediaId,
          key,
          byteSize: actualSize,
          visibility,
          publicUrl:
            visibility === 'public' && env.R2_PUBLIC_BASE_URL
              ? `${env.R2_PUBLIC_BASE_URL.replace(/\/$/, '')}/${key}`
              : null,
        },
        201,
        corsHeaders,
      );
    }

    // -----------------------------------------------------------------------
    // DELETE /v1/admin/media?id=<uuid> (Admin/products staff only; removes DB row + R2 object)
    // -----------------------------------------------------------------------
    if (url.pathname === '/v1/admin/media' && request.method === 'DELETE') {
      const identity = await verifyBearerJwt(request, env);
      if (!identity) return jsonResponse({ error: 'Authentication required.' }, 401, corsHeaders);
      const accessProfile = await getAdminAccessProfile(identity.sub, env);
      if (!hasPermission(accessProfile, 'products')) {
        return jsonResponse({ error: 'Admin or products staff permission required.' }, 403, corsHeaders);
      }

      const mediaId = url.searchParams.get('id') ?? '';
      if (!isValidUuid(mediaId)) {
        return jsonResponse({ error: 'Valid media UUID required.' }, 400, corsHeaders);
      }

      const findRes = await supabaseAdminRequest(
        env,
        `/rest/v1/product_media?id=eq.${encodeURIComponent(mediaId)}&select=id,r2_object_key,visibility,product_id&limit=1`,
        { method: 'GET' },
      );
      if (!findRes.ok) {
        return jsonResponse({ error: 'Failed to look up media record.' }, 502, corsHeaders);
      }
      const rows = (await findRes.json()) as Array<{
        id: string;
        r2_object_key: string;
        visibility: 'public' | 'private';
        product_id: string;
      }>;
      const media = rows[0];
      if (!media) return jsonResponse({ error: 'Media record not found.' }, 404, corsHeaders);

      const delRes = await supabaseAdminRequest(
        env,
        `/rest/v1/product_media?id=eq.${encodeURIComponent(mediaId)}`,
        { method: 'DELETE' },
      );
      if (!delRes.ok) {
        return jsonResponse({ error: 'Failed to delete media record.' }, 502, corsHeaders);
      }

      const bucket = getBucketForVisibility(env, media.visibility === 'private' ? 'private' : 'public');
      await bucket.delete(media.r2_object_key).catch(() => {});

      ctx.waitUntil(
        writeAuditLog(env, {
          actorId: identity.sub,
          action: 'media.deleted',
          entityType: 'product_media',
          entityId: media.id,
          metadata: { productId: media.product_id, key: media.r2_object_key },
        }),
      );

      return jsonResponse({ ok: true, id: media.id }, 200, corsHeaders);
    }

    // -----------------------------------------------------------------------
    // POST /v1/devices (Authenticated FCM token registration, 32 KB limit)
    // -----------------------------------------------------------------------
    if (url.pathname === '/v1/devices' && request.method === 'POST') {
      const identity = await verifyBearerJwt(request, env);
      if (!identity) return jsonResponse({ error: 'Authentication required.' }, 401, corsHeaders);

      const parsed = await readJsonBodyWithLimit(request);
      if (!parsed.ok) return jsonResponse({ error: parsed.error }, parsed.status, corsHeaders);
      const fcmToken = String(parsed.data.fcmToken ?? '').trim();
      const platform = String(parsed.data.platform ?? '').trim();

      if (fcmToken.length < 20 || fcmToken.length > 4096 || !['android', 'ios', 'web'].includes(platform)) {
        return jsonResponse({ error: 'Valid fcmToken and platform are required.' }, 400, corsHeaders);
      }

      const res = await supabaseAdminRequest(env, '/rest/v1/device_tokens', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          user_id: identity.sub,
          fcm_token: fcmToken,
          platform,
          last_seen_at: new Date().toISOString(),
        }),
      });

      return jsonResponse({ ok: res.ok }, res.ok ? 200 : 502, corsHeaders);
    }

    return jsonResponse({ error: 'Not found.' }, 404, corsHeaders);
  },

  async scheduled(controller: ScheduledController, env: WorkerEnv, ctx: ExecutionContext): Promise<void> {
    console.log(JSON.stringify({ level: 'info', event: 'cron_tick', cron: controller.cron }));
    if (env.RESEND_API_KEY && env.NOTIFICATION_EMAIL) {
      ctx.waitUntil(
        supabaseAdminRequest(
          env,
          '/rest/v1/enquiries?status=eq.new&select=reference_id,customer_name,phone&limit=50',
          { method: 'GET' },
        ),
      );
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
