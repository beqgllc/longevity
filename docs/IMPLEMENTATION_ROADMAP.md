# Implementation Roadmap

## Phase 1: Foundation, Design System & Documentation (Current Phase)
- Establish modular directory structure (`design-system`, `config`, `context`, `i18n`, `components/layout`, `pages`, `types`).
- Define strict TypeScript contracts separating Questionnaire UI, Statistical Engine, Recommendation Engine, and Persistence.
- Implement responsive mobile-first shell (`TopBar`, `Footer`, `AppShell`) adhering to WCAG AA and `44px` minimum touch targets.
- Implement dual light/dark themes (`auto`, `light`, `dark`), adjustable text sizing, reduced motion toggle, and 5-language i18n (`en`, `es`, `fr`, `zh-CN`, `ru`).
- Build public website pages (Home, Scientific Methodology, Privacy Policy, Terms & Conditions, FAQ, Premium Overview, Settings, Design System) and assessment shell.
- Author architectural, questionnaire, statistical, security, and roadmap documentation.

## Phase 2: 25-Question Interactive Questionnaire Module
- Implement Zod schemas and unit conversion helpers for all 25 primary questions and conditional follow-ups.
- Build horizontal carousel-style single-question UI with keyboard navigation, swipe/touch ergonomics, optional question skipping, and session draft persistence.
- Add unit tests (Vitest) for validation rules and branching logic.

## Phase 3: Versioned Statistical Engine & Free Results Experience
- Implement the versioned `LongevityCalculationEngine` behind a clean server/domain boundary, clearly labeled as `unvalidated-development` until peer-reviewed actuarial life tables are plugged in.
- Implement the decoupled `RecommendationEngine` for factor sensitivity explanations.
- Build the Free Results view with Recharts uncertainty interval visualizations, longevity confidence indicator, factor breakdown, and interactive What-If simulator.

## Phase 4: Accounts, Lifetime Premium ($1.99) & AI Longevity Assistant
- Provision PostgreSQL persistence and authentication.
- Implement server-side Stripe Checkout and signed webhook verification for the `$1.99` lifetime premium tier.
- Build saved assessment history, longitudinal comparisons, prioritized longevity roadmap, progress tracking, and server-proxied Gemini AI longevity assistant.
- Implement account deletion and data export controls.

## Phase 5: PWA, End-to-End Verification & Production Hardening
- Add PWA Web App Manifest, offline shell caching, and installability UX.
- Run Vitest unit/integration suites and Playwright cross-viewport (iOS/Android/Desktop) E2E and accessibility audits.
- Conduct security and scientific-disclosure audit prior to release.
