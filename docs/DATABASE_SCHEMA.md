# Database Schema & Privacy Relationships

## 1. Entity Relationship Overview

```text
auth.users (Supabase Auth)
  ├── 1:1 ──> public.user_profiles (preferences + explicit health_data_consent_granted)
  ├── 1:N ──> public.saved_assessments (normalized_answers, model_version, dataset_version)
  │              ├── 1:N ──> public.hypothetical_scenarios
  │              └── 1:N ──> public.roadmap_progress
  └── 1:1 ──> public.premium_entitlements (server-authoritative via Stripe webhooks)

public.stripe_webhook_events (isolated idempotency log; service_role only)
```

---

## 2. Explicit Consent & Row-Level Security (RLS)

1. **Anonymous Assessment Preservation**: Unauthenticated users never touch PostgreSQL; assessments run anonymously without persistence.
2. **Consent Gate**: `saved_assessments` enforces `consent_verified = true` AND a foreign-check against `user_profiles.health_data_consent_granted = true` at the database RLS policy layer.
3. **Owner Isolation**: Every user-facing table enables Row-Level Security and restricts `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to `auth.uid() = user_id`.
4. **Server-Authoritative Entitlements**: `premium_entitlements` permits `SELECT` only for the owning user. `INSERT` and `UPDATE` are blocked from browser/anon/authenticated keys and may only be performed by the backend using `SUPABASE_SERVICE_ROLE_KEY` after verifying a signed Stripe webhook.
5. **Account Deletion & Cascade**: All child tables reference `auth.users(id) ON DELETE CASCADE`. Calling `/api/account/delete` verifies the user's JWT on the server, deletes their `auth.users` record via Supabase Admin API, and cascades deletion across profiles, saved assessments, scenarios, roadmap progress, and entitlements.
