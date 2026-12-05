-- Left to Live — Production PostgreSQL / Supabase Migration
-- Enforces explicit health-data consent, strict Row-Level Security (RLS),
-- server-authoritative lifetime premium entitlements, and duplicate Stripe webhook protection.

create extension if not exists "pgcrypto";

-- 1. User Profiles & Privacy/Consent Preferences
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'es', 'fr', 'zh-CN', 'ru')),
  theme_preference text not null default 'auto' check (theme_preference in ('auto', 'light', 'dark')),
  high_contrast boolean not null default false,
  text_scale text not null default 'standard' check (text_scale in ('standard', 'large', 'xlarge')),
  reduced_motion text not null default 'auto' check (reduced_motion in ('auto', 'reduce')),
  health_data_consent_granted boolean not null default false,
  health_data_consent_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved Assessments (Sensitive health data — strictly private to owner + explicit consent)
create table if not exists public.saved_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Assessment Snapshot',
  normalized_answers jsonb not null,
  model_id text null,
  model_version text null,
  dataset_id text null,
  dataset_version text null,
  calculation_status text not null,
  summary_result jsonb null,
  consent_verified boolean not null default false check (consent_verified = true),
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_assessments_user_created
  on public.saved_assessments(user_id, created_at desc);

-- 3. Saved Hypothetical What-If Scenarios
create table if not exists public.hypothetical_scenarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid not null references public.saved_assessments(id) on delete cascade,
  title text not null,
  requested_changes jsonb not null,
  simulation_result jsonb not null,
  model_id text null,
  model_version text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_hypothetical_scenarios_user_assessment
  on public.hypothetical_scenarios(user_id, assessment_id);

-- 4. Roadmap Completion Progress
create table if not exists public.roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid not null references public.saved_assessments(id) on delete cascade,
  recommendation_id text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, assessment_id, recommendation_id)
);

-- 5. Premium Entitlements (One-Time $1.99 Lifetime — Server-Authoritative Only)
create table if not exists public.premium_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_lifetime_premium boolean not null default false,
  stripe_customer_id text null,
  stripe_checkout_session_id text unique null,
  stripe_payment_intent_id text unique null,
  amount_cents integer null check (amount_cents = 199),
  currency text null check (currency = 'usd'),
  granted_at timestamptz null,
  created_at timestamptz not null default now()
);

-- 6. Stripe Webhook Idempotency Log (Service Role Only — No Client Policies)
create table if not exists public.stripe_webhook_events (
  stripe_event_id text primary key,
  event_type text not null,
  livemode boolean not null default false,
  processed_at timestamptz not null default now()
);

-- Enable Strict Row-Level Security on ALL tables
alter table public.user_profiles enable row level security;
alter table public.saved_assessments enable row level security;
alter table public.hypothetical_scenarios enable row level security;
alter table public.roadmap_progress enable row level security;
alter table public.premium_entitlements enable row level security;
alter table public.stripe_webhook_events enable row level security;

-- RLS Policies: User Profiles (owner read/insert/update/delete)
create policy "Users can view own profile"
  on public.user_profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.user_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own profile"
  on public.user_profiles for delete
  using (auth.uid() = user_id);

-- RLS Policies: Saved Assessments (strictly private; requires profile consent_granted = true)
create policy "Users can view own assessments"
  on public.saved_assessments for select
  using (auth.uid() = user_id);

create policy "Users can insert own assessments with explicit consent"
  on public.saved_assessments for insert
  with check (
    auth.uid() = user_id
    and consent_verified = true
    and exists (
      select 1 from public.user_profiles p
      where p.user_id = auth.uid()
      and p.health_data_consent_granted = true
    )
  );

create policy "Users can delete own assessments"
  on public.saved_assessments for delete
  using (auth.uid() = user_id);

-- RLS Policies: Hypothetical Scenarios (owner only)
create policy "Users can view own scenarios"
  on public.hypothetical_scenarios for select
  using (auth.uid() = user_id);

create policy "Users can insert own scenarios"
  on public.hypothetical_scenarios for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own scenarios"
  on public.hypothetical_scenarios for delete
  using (auth.uid() = user_id);

-- RLS Policies: Roadmap Progress (owner only)
create policy "Users can manage own roadmap progress"
  on public.roadmap_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- RLS Policies: Premium Entitlements (SELECT ONLY for owner; INSERT/UPDATE blocked for clients — server service role only)
create policy "Users can read own premium entitlement"
  on public.premium_entitlements for select
  using (auth.uid() = user_id);

-- Note: stripe_webhook_events intentionally has zero client RLS policies so only service_role can read/write.


-- Explicit Data API privileges are required for newly created public tables.
-- RLS remains the row-level authorization boundary for authenticated users.
grant usage on schema public to authenticated, service_role;

grant select, insert, update, delete
  on public.user_profiles to authenticated;

grant select, insert, delete
  on public.saved_assessments to authenticated;

grant select, insert, delete
  on public.hypothetical_scenarios to authenticated;

grant select, insert, update, delete
  on public.roadmap_progress to authenticated;

grant select
  on public.premium_entitlements to authenticated;

-- Only trusted server-side code using the service role can mutate entitlements
-- or record webhook events. Never expose the service-role key to the browser.
grant select, insert, update, delete
  on public.premium_entitlements, public.stripe_webhook_events
  to service_role;
