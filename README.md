# RUHA Boutique

40 Years of Heritage. A Legacy of Timeless Indian Artistry.

Premium handcrafted Indian occasion wear, heritage embroidery, and a family-rooted craft story connected with **Lucknow & Chandigarh**.

---

## Repository Structure (`security-phase-1`)

- **`legacy-site/`** — Preserved original static HTML/CSS/JS brand website (currently served by GitHub Pages via `.github/workflows/pages.yml` and tested by `tests/smoke.test.cjs` via `.github/workflows/playwright.yml`).
- **`src/`, `public/`, `index.html`, `server/index.mjs`** — Newer React + Vite + TypeScript storefront with 30 structured preview entries, interactive image gallery, WhatsApp Click-to-Chat integration, touch/hover zoom polish, and local enquiry/newsletter API server.
- **`supabase/`** — Single-database **Supabase Postgres** schema, hardened Row Level Security (RLS) policies, indexes, triggers, and seed data (no Cloud Firestore).
- **`workers/`** — **Cloudflare Workers** API scaffold with strict CORS, native Rate Limiting bindings, Turnstile / Firebase App Check verification, JWT validation, R2 magic-byte upload security, Resend email helper, and daily cron trigger.
- **`mobile/`** — **Flutter** starter structure (Android + iOS) configured for Supabase Postgres + Firebase App Check, FCM, Crashlytics, and Performance.
- **`.github/workflows/`** — Preserved `codeql.yml`, `secret-scan.yml` (Gitleaks), `trivy-security.yml`, `pages.yml` (serving `legacy-site/`), `playwright.yml` (testing `legacy-site/`), plus new `ci.yml` build & security checks.

---

## Local Development (React + Vite Storefront)

```bash
npm install
npm run typecheck
npm run build
npm run start
```

Copy `.env.example` → `.env` for local backend options (`BOUTIQUE_WHATSAPP`, `BOUTIQUE_EMAIL`, `RESEND_API_KEY`, etc.). Never commit `.env` or server secrets.

See `SETUP_CHECKLIST.md` for cloud account setup steps.

## Notes
- Photography used in the preview catalog includes temporary editorial placeholders and style references that should be replaced with RUHA Boutique's own authenticated photography before public launch.
- Original repository docs (`AGENTS.md`, `DEVTOOLS.md`) remain preserved for reference.
