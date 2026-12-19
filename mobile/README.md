# RUHA BOUTIQUE — Flutter Mobile Starter (Android + iOS)

## Stack Rules
- **Single database:** Supabase Postgres ONLY (do NOT add `cloud_firestore`).
- **Auth:** Supabase Auth (recommended) with Google + Email sign-in.
- **Firebase services used:** App Check (Play Integrity / App Attest), FCM push notifications, Crashlytics, Performance.
- **No secrets in app binary:** Pass only public keys using `--dart-define-from-file=.env.local.json`.

## Setup Steps
1. Generate platform folders inside `mobile/`:
   ```bash
   flutter create --platforms=android,ios .
   ```
2. Copy `.env.example.json` → `.env.local.json` and fill in your public Supabase & API values.
3. Run `flutterfire configure` (do NOT commit signing keys `*.jks`, `*.keystore`, or `*.p8`).
4. Run locally:
   ```bash
   flutter run --dart-define-from-file=.env.local.json
   ```
