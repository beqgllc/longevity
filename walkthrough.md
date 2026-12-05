# Security Summary

**Reviewed Files**: 34
**Issues Resolved**: 1

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Client Copy Secret Name Reference | `src/components/premium/PremiumExperiencePanel.tsx` | 333 | Unconfigured-environment helper copy listed server environment variable names inside client-side text. | Low | Fixed | Replaced variable names with plain-language instructions referencing Settings > Secrets. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Private Secrets | `server.ts` | `GEMINI_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `SUPABASE_SERVICE_ROLE_KEY` are read solely from server-side `process.env` and never bundled into `src/`. |
| Stripe Webhook Verification & Idempotency | `server.ts` | `/api/stripe/webhook` mounts `express.raw({ type: 'application/json' })` before `express.json()`, verifies `stripe-signature` via `stripe.webhooks.constructEvent`, enforces `199` USD exact amount, and deduplicates events via `stripe_webhook_events`. |
| Premium Entitlement Authority | `supabase/migrations/0001_left_to_live_schema.sql`, `server.ts` | Client RLS allows `SELECT` only on `premium_entitlements`; writes require `service_role`. AI assistant and duplicate-purchase guards re-verify entitlement in PostgreSQL on the server. |
| Health Data Privacy & Consent | `supabase/migrations/0001_left_to_live_schema.sql`, `src/services/supabaseClient.ts` | `saved_assessments` enforces `consent_verified = true` and `user_profiles.health_data_consent_granted = true` at the PostgreSQL RLS layer; anonymous assessments never write to the database. |
| Account Deletion | `server.ts`, `supabase/migrations/0001_left_to_live_schema.sql` | `/api/account/delete` authenticates the Bearer JWT and deletes the user via Supabase Admin API, cascading deletion across all user tables. |
| Scientific Integrity Isolation | `src/lib/longevity/validation.ts`, `src/lib/longevity/engine.ts` | Synthetic mortality datasets and unvalidated models are strictly rejected whenever `executionMode === 'production'`. |

---

## PoC Verification

### Client Copy Secret Name Reference
| Field | Value |
|---|---|
| Issue Type | Sensitive Configuration Name Exposure in Client UI Copy |
| Impact | Low |
| Affected File | `src/components/premium/PremiumExperiencePanel.tsx:333` |
| Test Scenario | `tests/security-and-roadmap.test.ts` scans all `.ts` and `.tsx` files under `src/` for server secret identifiers. |

#### How It Was Fixed
Removed server secret variable identifiers from the unconfigured-environment helper banner and replaced them with plain-language guidance directing administrators to Settings > Secrets.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Security test walks all files under `src/` | Reads `PremiumExperiencePanel.tsx` |
| 2 | Checks content against `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY` | Zero matches found |
| 3 | Final result | **Verified Clean** |

---

# Comprehensive Technical, Statistical, Security & UX Audit Report

## Overall Readiness Verdict
**NOT PRODUCTION-READY.** Critical scientific validation, external dataset provisioning, environment secret configuration, and end-to-end browser/webhook verification remain open blockers.

---

## Prioritized Defect & Blocker Report

### P0 — Critical Scientific & Production Blockers
1. **International / Non-U.S. Mortality Datasets Pending (U.S. 2024 CDC/NCHS Registered)**
   - **Affected Module**: `src/lib/longevity/datasets/registry.ts`, `src/lib/longevity/datasets/us2024Nvsr7505.ts`
   - **Finding**: Official CDC/NCHS *United States Life Tables, 2024* (NVSR Vol. 75, No. 5 — Total, Male, Female `q_x` ages `0..100`) are now registered for production U.S. baselines. Non-U.S. countries and intersex classifications remain unmapped and intentionally decline production estimates (`unavailable-model` / `unsupported-population`).
   - **Required Resolution**: Ingest, version, and verify non-U.S. WHO/national life tables (`q_x`) with documented publication years and URLs before non-U.S. launch.
2. **Externally Validated Multivariable Survival Coefficients Pending (U.S. Baseline Active at HR = 1.00)**
   - **Affected Module**: `src/lib/longevity/models/registry.ts`
   - **Finding**: `US_CDC_2024_PERIOD_BASELINE_MODEL` (`us-cdc-2024-period-baseline`) is registered for production U.S. Male/Female baseline survival curves (`HR = 1.00`), accurately reproducing CDC/NCHS `e_x`. Peer-reviewed multivariable Cox/competing-risk lifestyle and clinical coefficients (and external C-statistic / calibration metrics) are not yet bound.
   - **Required Resolution**: Bind an externally validated multivariable statistical model when peer-reviewed coefficients, reference categories, interactions, and calibration results are verified.
3. **Production Environment Secrets & Database Migrations Not Provisioned in Runtime**
   - **Affected Modules**: `server.ts`, `src/services/supabaseClient.ts`, `supabase/migrations/0001_left_to_live_schema.sql`
   - **Finding**: Supabase URL/keys, Stripe keys/webhook secret, and Gemini API key are not populated in the sandbox environment, and SQL migrations have not yet been executed against a live PostgreSQL instance.
   - **Required Resolution**: Provision Supabase + Stripe test/live secrets and execute `0001_left_to_live_schema.sql`.

### P1 — High-Priority Functional & Statistical Review Items
4. **Statistical Assumption: Proportional Hazards & Conditional Independence in Follow-Ups**
   - **Affected Modules**: `src/lib/longevity/survival.ts`, `src/lib/longevity/features.ts`
   - **Finding**: While proportional hazards (`adjustedQx = 1 - (1 - baselineQx)^HR`), age-dependent modifiers, and interaction terms are implemented mathematically, conditional follow-up fields (e.g., pack-years, years since cessation, diagnosis years) are normalized in `assessmentSubmissionService.ts` and passed in `followUps`, but `extractModelFeatures()` currently maps primary categorical variables until a full validated model specifies follow-up covariates.
   - **Required Resolution**: Extend feature extraction bindings when a validated model defines continuous pack-year / duration covariates.
5. **Localization Completeness for Answer Option Labels & Follow-Up Prompts**
   - **Affected Modules**: `src/i18n/questionnaireTranslations.ts`, `src/data/questionnaire.ts`
   - **Finding**: All navigation, public pages, settings, section categories, UI controls, and all 25 primary question titles are translated across `en`, `es`, `fr`, `zh-CN`, and `ru`. Individual answer option strings (`options[].label`) and conditional follow-up field labels currently render in English when non-English locales are active.
   - **Required Resolution**: Add localized option-label and follow-up-label dictionaries in `src/i18n/questionnaireTranslations.ts` keyed by `questionId` + `option.value` (preserving immutable statistical `value` keys).
6. **PWA Icon Assets & Playwright Cross-Browser E2E Suite**
   - **Affected Modules**: `public/manifest.webmanifest`, `tests/`
   - **Finding**: Vitest unit/math/security tests are verified, but Playwright browser E2E tests (iPhone/Android/Desktop layouts, screen-reader landmarks, Stripe test-mode webhook replay) and 192x192 / 512x512 PWA icon PNGs are not yet added.
   - **Required Resolution**: Add PNG app icons and Playwright E2E test suite against a staging environment.

### P2 — Medium-Priority Improvements
7. **Error Monitoring & Structured Audit Logging**
   - **Affected Module**: `server.ts`
   - **Finding**: Server logs startup status only; structured non-PII request error monitoring (e.g., Sentry or Cloud Logging adapter) should be wired prior to production traffic.
8. **Results Dashboard & What-If Localized Strings**
   - **Affected Modules**: `src/components/results/AssessmentOutcomeView.tsx`, `src/components/results/WhatIfSimulatorPanel.tsx`
   - **Finding**: Core results labels and What-If disclosures currently display in English; wire into `TRANSLATIONS` dictionary for full 5-language parity on results screens.

---

## Verified Components (Passing Checks)
- **Questionnaire**: Exactly 25 primary questions (`1..25`), separate conditional follow-ups, Zod & per-type validation, backward navigation answer persistence, anonymous local draft storage, and non-coercive missingness normalization.
- **Longevity Engine Math**: Deterministic `adjustedQx = 1 - (1 - baselineQx)^HR`, trapezoidal survival integration, seeded parametric bootstrap uncertainty decomposition, interaction-aware risk attribution, counterfactual What-If recalculation preserving original assessment, and strict production isolation blocking synthetic fixtures.
- **Security**: Zero server secrets in `src/`, raw-body Stripe webhook signature check + duplicate event protection, RLS-enforced health-data consent gate, and cascade account deletion.
