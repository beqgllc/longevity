# Production Deployment Checklist — Left to Live

## Status: NOT READY FOR PUBLIC PRODUCTION RELEASE (Blockers Listed Below)

---

## 1. Critical Scientific & Statistical Blockers (Must Resolve Before Launch)
- [x] **Register U.S. Official 2024 Baseline Mortality Datasets**: Official CDC/NCHS complete period life tables (`United States Life Tables, 2024`, NVSR Vol. 75, No. 5 — Total, Male, and Female `q_x` ages 0–100) are registered in `src/lib/longevity/datasets/us2024Nvsr7505.ts` with `us-cdc-2024-period-baseline` (`HR = 1.00`).
- [ ] **Expand International Mortality Coverage**: Register verified WHO / non-U.S. national period life tables (`q_x`) for supported non-U.S. countries with full source URLs, publication years, and regional coverage.
- [ ] **Register Externally Validated Multivariable Statistical Models**: Bind peer-reviewed Cox/competing-risk survival coefficients, calibration slopes, and C-statistics to replace or supplement the unadjusted U.S. baseline model (`us-cdc-2024-period-baseline` currently applies `HR = 1.00` without lifestyle modifiers).
- [x] **Synthetic Isolation Verified**: `SYNTHETIC_DEV_DATASETS` and `SYNTHETIC_DEV_MODEL_V1` are strictly blocked when `executionMode === 'production'`.

---

## 2. Infrastructure, Secrets & Environment Variables
- [ ] **Production Supabase Project**:
  - Apply `supabase/migrations/0001_left_to_live_schema.sql`.
  - Enable automated daily PostgreSQL backups & Point-in-Time Recovery (PITR).
  - Verify email verification templates and password reset redirect URLs match production HTTPS domain.
  - Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` (server-only).
- [ ] **Production Stripe ($1.99 One-Time Lifetime Purchase)**:
  - Complete Stripe test-mode end-to-end verification before switching to live keys.
  - Configure live `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (server-only).
  - Register production webhook endpoint `https://<APP_DOMAIN>/api/stripe/webhook` subscribing to `checkout.session.completed`.
- [ ] **Gemini API Key (AI Longevity Assistant)**:
  - Verify `GEMINI_API_KEY` is configured in server environment secrets.
- [ ] **HTTPS & Domain**:
  - Enforce TLS 1.2+/HTTPS and HSTS on the Cloud Run / reverse-proxy edge.
  - Set `APP_URL` to the canonical HTTPS production origin.

---

## 3. Application Runtime, PWA & SEO
- [x] **Express + Vite / Static Production Server**: `server.ts` serves `/api/*` and production `dist/` assets on port `3000`.
- [x] **PWA Manifest & Service Worker**: `public/manifest.webmanifest` and `public/sw.js` (API routes excluded from offline cache).
- [ ] **PWA Icons**: Add 192x192 and 512x512 maskable PNG icons referenced in `manifest.webmanifest` before app-store/install promotion.
- [x] **SEO & OpenGraph Metadata**: Synced in `index.html` and `metadata.json`.
- [ ] **Error Monitoring & Structured Logging**: Connect server-side error telemetry (excluding PII/health payloads) and HTTP access logs prior to launch.

---

## 4. Automated Verification Gates
- [x] **TypeScript Type Check**: `npm run lint` (`tsc --noEmit`)
- [x] **Production Bundle**: `npm run build` (`vite build`)
- [x] **Unit & Mathematical Tests**: `npm test` (`vitest run`)
- [ ] **Cross-Viewport Playwright E2E Suite**: Add Playwright tests covering iPhone/Android/Desktop viewports, keyboard navigation, and live webhook simulation in staging.
