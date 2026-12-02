# System Architecture

## 1. Architectural Philosophy

Left to Live enforces strict decoupling between presentation, input collection, statistical computation, recommendation generation, and entitlement/persistence services. Each subsystem communicates exclusively through versioned TypeScript contracts defined in `src/types/foundation.ts` (and validated at runtime with Zod in Phase 2+).

```text
+-------------------------------------------------------------------+
|                     Presentation & Navigation                     |
|   Public Website · Assessment UI · Results View · User Settings   |
+---------------------------------+---------------------------------+
                                  | Typed DTOs (Zero Calc Logic in UI)
                                  v
+-------------------------------------------------------------------+
|                   Server / Domain Orchestration                   |
|   Input Validation · Rate Limiting · Auth/Entitlement Guards      |
+----------------+--------------------------------+-----------------+
                 |                                |
                 v                                v
+--------------------------------+  +-------------------------------+
|  Longevity Calculation Engine  |  |     Recommendation Engine     |
|  - Versioned Statistical Model |  | - Factor Sensitivity Ranking  |
|  - Baseline Life Tables        |  | - Actionable Roadmap Items    |
|  - Uncertainty Quantification  |  | - Strictly Decoupled from UI  |
+--------------------------------+  +-------------------------------+
                 |                                |
                 v                                v
+-------------------------------------------------------------------+
|                  Persistence & External Services                  |
|  PostgreSQL (Assessments, Profiles) · Stripe Webhooks · AI Proxy  |
+-------------------------------------------------------------------+
```

---

## 2. Core Module Boundaries

### 2.1 Questionnaire Interface Module (UI Only)
- **Responsibility**: Render one question at a time, manage carousel transitions, handle conditional branching visibility, enforce optional skip behavior, and collect validated responses.
- **Hard Constraint**: The questionnaire UI must contain **zero** mortality formulas, life-expectancy weights, or statistical calculation logic. It produces a normalized `QuestionnaireSubmission` payload.

### 2.2 Longevity Calculation Engine (Versioned & Replaceable)
- **Responsibility**: Accept a validated `QuestionnaireSubmission`, apply a specific versioned statistical model (`modelVersion`, `validationStatus`), and return a `LongevityEstimateResult`.
- **Hard Constraint**: Completely independent from React components and UI state. Models must be versioned (e.g. `unvalidated-dev-0.1.0` vs. future peer-reviewed table releases) so historical assessments record which exact model produced them and can be re-evaluated or compared transparently.
- **Confidentiality**: Proprietary or server-licensed statistical parameter tables remain server-side in production and are never leaked to the browser bundle.

### 2.3 Results Interface Module (Visualization Only)
- **Responsibility**: Render remaining life expectancy, expected age at death, uncertainty intervals, confidence indicators, risk factor breakdowns, and interactive What-If parameter deltas returned by the engine.
- **Hard Constraint**: Never computes estimates directly; What-If simulations invoke the calculation engine contract with modified input snapshots.

### 2.4 Recommendation Engine (Decoupled from Calculation)
- **Responsibility**: Translate factor contributions and user-modifiable lifestyle inputs into prioritized, non-diagnostic improvement pathways and roadmap milestones.
- **Hard Constraint**: Separate from the statistical calculation engine so educational/behavioral recommendations can evolve independently of actuarial tables.

### 2.5 Persistence, Entitlements & AI Assistant (Server-Authoritative)
- **Responsibility**: User authentication, saving historical assessments, verifying `$1.99` lifetime premium status via Stripe webhook signatures, and mediating server-side AI longevity assistant requests.
- **Hard Constraint**: Client-reported payment status or entitlement flags are never trusted.

---

## 3. Runtime & Framework Alignment

- **Current Foundation Workspace**: Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion (`motion/react`).
- **Full-Stack Server Integration**: Express server (`server.ts`) mounting Vite middlewares in development and serving API routes (`/api/*`) for server-side calculation, Stripe webhook verification, database persistence, and Gemini AI proxy calls without exposing secrets to the browser.
- **Target Production Parity**: Every module boundary (`src/types/foundation.ts`, `src/design-system`, `src/i18n`, `src/context`) is written as framework-clean TypeScript so domain engines can run identically in Node/Express, Next.js Route Handlers, or Vitest suites.

---

## 4. Design System & Accessibility Architecture

- **60-30-10 Color System**: Neutral light (`#FAFBFD` / `#FFFFFF`) and dark (`#090B10` / `#10141D`) surfaces paired with hairline borders (`#E2E8F0` / `#1E293B`) and a single restrained cobalt accent (`#1D4ED8` / `#3B82F6`).
- **Dual-Theme Synchronization**: Managed via `PreferencesContext`, setting `.dark` on `document.documentElement` with Tailwind v4 `@custom-variant dark`.
- **Accessibility Controls**:
  - Root font scaling via `--text-scale` (`1`, `1.125`, `1.25`).
  - Reduced motion via `data-reduced-motion` and `MotionConfig`.
  - Semantic landmarks (`<header>`, `<main>`, `<footer>`, skip links, `focus-visible` outlines, `44px` minimum touch targets on mobile).
- **Internationalization**: Typed translation dictionaries (`src/i18n/translations.ts`) supporting `en`, `es`, `fr`, `zh-CN`, and `ru`, updating `<html lang>` dynamically.
