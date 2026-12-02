# Production Deployment Checklist — Left to Live

## Status: NOT READY FOR PUBLIC PRODUCTION RELEASE (Blockers Listed Below)

---

## 1. Critical Scientific & Statistical Blockers (Must Resolve Before Launch)
- [ ] **Register Validated Production Mortality Datasets**: `PRODUCTION_MORTALITY_DATASETS` in `src/lib/longevity/datasets/registry.ts` is intentionally empty. Attach verified WHO / national statistical office period life tables with full source URLs, publication years, and regional coverage.
- [ ] **Register Externally Validated Statistical Models**: `PRODUCTION_STATISTICAL_MODELS` in `src/lib/longevity/models/registry.ts` is intentionally empty. Attach peer-reviewed multivariable survival coefficients, calibration slopes, C-statistics, and model-to-dataset compatibility mappings.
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
