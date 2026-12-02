import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { UserPreferences } from '../types/foundation';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith('https://') &&
    SUPABASE_ANON_KEY.length > 10
);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}

export interface UserProfileRecord {
  user_id: string;
  preferred_language: string;
  theme_preference: string;
  high_contrast: boolean;
  text_scale: string;
  reduced_motion: string;
  health_data_consent_granted: boolean;
  health_data_consent_at: string | null;
}

export interface SavedAssessmentRecord {
  id: string;
  user_id: string;
  label: string;
  normalized_answers: Record<string, unknown>;
  model_id: string | null;
  model_version: string | null;
  dataset_id: string | null;
  dataset_version: string | null;
  calculation_status: string;
  summary_result: Record<string, unknown> | null;
  created_at: string;
}

export async function fetchCurrentUser(): Promise<{
  user: User | null;
  accessToken: string | null;
}> {
  const client = getSupabaseClient();
  if (!client) return { user: null, accessToken: null };
  const { data } = await client.auth.getSession();
  return {
    user: data.session?.user ?? null,
    accessToken: data.session?.access_token ?? null,
  };
}

export async function fetchUserProfile(userId: string): Promise<UserProfileRecord | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) return null;
  return data as UserProfileRecord | null;
}

export async function upsertUserConsentAndPreferences(params: {
  userId: string;
  preferences: UserPreferences;
  healthDataConsentGranted: boolean;
}): Promise<{ error: string | null }> {
  const client = getSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };

  const { error } = await client.from('user_profiles').upsert({
    user_id: params.userId,
    preferred_language: params.preferences.language,
    theme_preference: params.preferences.theme,
    high_contrast: params.preferences.highContrast,
    text_scale: params.preferences.textScale,
    reduced_motion: params.preferences.motion,
    health_data_consent_granted: params.healthDataConsentGranted,
    health_data_consent_at: params.healthDataConsentGranted
      ? new Date().toISOString()
      : null,
    updated_at: new Date().toISOString(),
  });

  return { error: error ? error.message : null };
}

export async function saveAssessmentWithConsent(params: {
  userId: string;
  label: string;
  normalizedAnswers: Record<string, unknown>;
  modelId: string | null;
  modelVersion: string | null;
  datasetId: string | null;
  datasetVersion: string | null;
  calculationStatus: string;
  summaryResult: Record<string, unknown> | null;
}): Promise<{ id: string | null; error: string | null }> {
  const client = getSupabaseClient();
  if (!client) return { id: null, error: 'Supabase is not configured.' };

  // Enforce explicit consent check before writing sensitive health data
  const profile = await fetchUserProfile(params.userId);
  if (!profile?.health_data_consent_granted) {
    return {
      id: null,
      error: 'Explicit health-data storage consent is required before saving an assessment.',
    };
  }

  const { data, error } = await client
    .from('saved_assessments')
    .insert({
      user_id: params.userId,
      label: params.label,
      normalized_answers: params.normalizedAnswers,
      model_id: params.modelId,
      model_version: params.modelVersion,
      dataset_id: params.datasetId,
      dataset_version: params.datasetVersion,
      calculation_status: params.calculationStatus,
      summary_result: params.summaryResult,
      consent_verified: true,
    })
    .select('id')
    .single();

  if (error) return { id: null, error: error.message };
  return { id: (data as { id: string }).id, error: null };
}

export async function listSavedAssessments(userId: string): Promise<SavedAssessmentRecord[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('saved_assessments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as SavedAssessmentRecord[];
}
