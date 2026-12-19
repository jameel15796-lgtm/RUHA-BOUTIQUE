# RUHA BOUTIQUE — Free-Tier Production Setup Checklist

> Single database: **Supabase Postgres ONLY** (no Cloud Firestore).

## 1. Git & GitHub
- [ ] Create a private GitHub repository and push this folder.
- [ ] Protect `main` branch and require `.github/workflows/ci.yml` checks to pass.
- [ ] Confirm `.env`, `.dev.vars`, `*.jks`, `*.p8`, and `server/data/*.json` are ignored by Git.

## 2. Supabase (Single Database)
- [ ] Create Supabase project in your nearest region (e.g., `ap-south-1` Mumbai).
- [ ] Run migrations in order:
  1. `supabase/migrations/202612190001_core_schema.sql`
  2. `supabase/migrations/202612190002_rls_policies.sql`
  3. `supabase/migrations/202612190003_indexes_and_triggers.sql`
  4. `supabase/seed.sql`
- [ ] Verify RLS is enabled on all 9 tables.
- [ ] Confirm `anon` cannot read `enquiries`, `profiles`, `newsletter_subscribers`, `device_tokens`, or `audit_logs`.
- [ ] Enable Google + Email sign-in in Supabase Auth (Option A — recommended).
- [ ] Promote your own account to admin once in SQL Editor:
  ```sql
  update public.profiles set role = 'admin' where email = 'you@example.com';
  ```

## 3. Cloudflare Workers + R2 + Turnstile
- [ ] Create R2 buckets: `ruha-media-public` and `ruha-media-private` (keep private bucket off public access).
- [ ] Create a Cloudflare Turnstile widget restricted to your production domains + `localhost`.
- [ ] Inside `workers/`:
  ```bash
  npm install
  npm run types
  npx wrangler secret put SUPABASE_URL
  npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
  npx wrangler secret put ALLOWED_ORIGINS
  npx wrangler secret put TURNSTILE_SECRET_KEY
  npx wrangler secret put FIREBASE_PROJECT_NUMBER
  npx wrangler secret put RESEND_API_KEY
  npx wrangler secret put RESEND_FROM_EMAIL
  npx wrangler secret put NOTIFICATION_EMAIL
  npm run typecheck
  npm run deploy
  ```

## 4. Firebase (App Check, FCM, Crashlytics & Performance ONLY)
- [ ] Register Android & iOS apps (do **NOT** enable Cloud Firestore).
- [ ] Enable **App Check** (Play Integrity on Android, App Attest on iOS).
- [ ] Enable **Cloud Messaging (FCM)** HTTP v1; store service account JSON in Wrangler secrets only.
- [ ] Enable **Crashlytics** and **Performance Monitoring**.

## 5. Flutter Mobile App
- [ ] Inside `mobile/`, run `flutter create --platforms=android,ios .`
- [ ] Copy `mobile/.env.example.json` → `mobile/.env.local.json` with public keys only.
- [ ] Run `flutter run --dart-define-from-file=.env.local.json`.
