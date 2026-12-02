# Security & Privacy Architecture

## 1. Privacy-First Data Minimization

- **Anonymous Free Assessments**: Users can complete the entire 25-question assessment and interact with the free results and What-If simulator without registering, authenticating, or storing personally identifiable health data on a server.
- **Explicit Consent for Persistence**: Assessment responses are only persisted to a database when an authenticated user explicitly chooses to save a snapshot to their history.
- **Right to Erasure**: Authenticated users have direct in-app controls to delete individual saved assessments or permanently delete their entire account and all associated records.

---

## 2. Server-Side Authority & Zero-Trust Client Rules

1. **Entitlements & Payments**:
   - Client-side state must **never** be trusted to grant premium access.
   - The `$1.99` one-time lifetime premium purchase is verified exclusively via server-side Stripe Checkout completion and cryptographically signed Stripe Webhook events (`stripe-signature` header verification).
   - Server routes verify `entitlements.is_lifetime_premium === true` in PostgreSQL before returning premium roadmap persistence, historical comparisons, or AI assistant responses.
2. **Secret Isolation**:
   - Database service-role keys, Stripe secret keys, Stripe webhook secrets, and Gemini API keys (`GEMINI_API_KEY`) must reside exclusively in server environment variables.
   - Never bundle private statistical model configurations, calibration weights, or secret tokens into client-side Vite/Next.js builds (`VITE_*` / `NEXT_PUBLIC_*`).
3. **Input Validation & Parameterization**:
   - All API payloads (questionnaire submissions, preferences, AI assistant prompts, profile updates) are validated server-side with strict Zod schemas before processing or database writes.
   - All database queries use parameterized ORM/prepared statements; raw SQL string interpolation is prohibited.
4. **Authentication & Authorization**:
   - Session tokens are verified server-side on every protected endpoint.
   - Row-level authorization checks ensure `user_id === authenticatedUser.id` for every read, update, and delete operation.
5. **AI Longevity Assistant Guardrails**:
   - All LLM requests run through authenticated, rate-limited backend endpoints (`/api/*`).
   - System instructions strictly prohibit medical diagnoses, prescription advice, or lifespan promises.
   - Prompts minimize PII by passing anonymized factor summaries rather than names, emails, or account identifiers.
