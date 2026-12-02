# Left to Live

Left to Live is an evidence-informed longevity estimation platform that guides users through a structured 25-question questionnaire to produce a transparent, population-based statistical estimate of remaining life expectancy.

The platform is designed around five core principles:
1. **Scientific Integrity** — Statistical expectations and uncertainty intervals are presented transparently, without medical diagnoses, lifespan promises, or fabricated precision.
2. **Modular Separation** — Questionnaire UI, statistical modeling, recommendation generation, and payment/account verification operate behind strict module boundaries.
3. **Privacy by Default** — The full 25-question assessment and core statistical results are available without registration or account creation.
4. **Accessibility & Localization** — Built for screen readers, adjustable text scaling, reduced motion, automatic/manual light and dark themes, and five languages (`en`, `es`, `fr`, `zh-CN`, `ru`).
5. **Minimalist Mobile-First Experience** — Calm clinical typography, generous whitespace, and touch-friendly controls optimized for iOS/Android browsers and desktop viewports.

---

## Current Foundation Status

This repository is currently in **Phase 1: Architectural & Design Foundation**.

Implemented in this phase:
- Complete modular source layout (`src/design-system`, `src/config`, `src/context`, `src/i18n`, `src/components/layout`, `src/pages`, `src/types`).
- Reusable design system primitives, dual light/dark theme tokens, and accessibility scaling (`standard`, `large`, `xlarge`, reduced motion).
- Responsive mobile-first navigation shell, public website views (Landing, Scientific Methodology, Privacy Policy, Terms & Conditions, FAQ, Premium Overview, User Settings, and Design System reference).
- Live client-side localization across English, Spanish, French, Simplified Chinese, and Russian.
- Architectural, statistical, questionnaire, security, and implementation roadmap specifications under `docs/`.

Not yet implemented (planned for subsequent phases):
- Full 25-question interactive carousel engine and conditional follow-ups.
- Versioned statistical estimation engine (awaiting validated actuarial/epidemiological parameter tables or explicitly labeled development-only model).
- Results dashboard, Recharts statistical visualizations, and What-If simulator.
- PostgreSQL/Supabase authentication, saved assessment history, Stripe `$1.99` lifetime entitlement webhooks, and server-side AI longevity assistant.

---

## Workspace Technology Stack

- **Current Interactive Runtime**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons.
- **Target Production Stack (per Roadmap)**: Next.js App Router (or Express SSR/API backend), Zod schema validation, Recharts visualizations, PostgreSQL + Auth (Supabase / Cloud SQL), Stripe Checkout & verified webhooks, Vitest & Playwright, PWA manifest/service worker.

---

## Project Structure

```text
/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── IMPLEMENTATION_ROADMAP.md
│   ├── QUESTIONNAIRE_SPECIFICATION.md
│   ├── SECURITY.md
│   └── STATISTICAL_METHODOLOGY.md
├── src/
│   ├── components/
│   │   └── layout/          # TopBar, Footer, AppShell
│   ├── config/              # Route & navigation definitions
│   ├── context/             # Theme, language, accessibility preferences
│   ├── design-system/       # Reusable UI primitives and tokens
│   ├── i18n/                # Translations (en, es, fr, zh-CN, ru)
│   ├── pages/               # Public website, settings, and assessment shell
│   ├── types/               # Module boundary contracts (engine, questionnaire, prefs)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── metadata.json
├── package.json
└── README.md
```

---

## Local Development

```bash
npm install
npm run dev
```

Type-checking and production build verification:

```bash
npm run lint
npm run build
```

---

## Documentation Index

- [Architecture Specification](docs/ARCHITECTURE.md)
- [Questionnaire Specification](docs/QUESTIONNAIRE_SPECIFICATION.md)
- [Statistical Methodology](docs/STATISTICAL_METHODOLOGY.md)
- [Security & Privacy Architecture](docs/SECURITY.md)
- [Implementation Roadmap](docs/IMPLEMENTATION_ROADMAP.md)
