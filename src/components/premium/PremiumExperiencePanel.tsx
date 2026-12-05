import { CheckSquare, ExternalLink, Lock, Send, Sparkles, Square, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import { Button, DisclosureNotice, Surface } from '../../design-system/primitives';
import type {
  LongevityCalculationResult,
  NormalizedAssessmentPayload,
} from '../../lib/longevity/types';
import { generatePersonalizedRoadmap } from '../../lib/recommendations/roadmap';
import {
  createStripeCheckoutSession,
  fetchServerEntitlement,
  requestAccountDeletion,
  sendAssistantMessage,
} from '../../services/backendApi';
import {
  fetchUserProfile,
  getSupabaseClient,
  isSupabaseConfigured,
  listSavedAssessments,
  saveAssessmentWithConsent,
  upsertUserConsentAndPreferences,
  type SavedAssessmentRecord,
} from '../../services/supabaseClient';

interface PremiumExperiencePanelProps {
  normalizedPayload: NormalizedAssessmentPayload;
  calculationResult: LongevityCalculationResult;
}

export function PremiumExperiencePanel({
  normalizedPayload,
  calculationResult,
}: PremiumExperiencePanelProps) {
  const { preferences } = usePreferences();

  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [consentGranted, setConsentGranted] = useState(false);
  const [savedAssessments, setSavedAssessments] = useState<SavedAssessmentRecord[]>([]);
  const [isLifetimePremium, setIsLifetimePremium] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantHistory, setAssistantHistory] = useState<
    { role: 'user' | 'assistant'; text: string; disclaimer?: string }[]
  >([]);
  const [assistantBusy, setAssistantBusy] = useState(false);

  const roadmap = useMemo(
    () =>
      generatePersonalizedRoadmap({
        payload: normalizedPayload,
        riskBreakdown: calculationResult.estimates?.riskBreakdown ?? null,
      }),
    [calculationResult.estimates?.riskBreakdown, normalizedPayload]
  );

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) return;

    client.auth.getSession().then(async ({ data }) => {
      const session = data.session;
      if (session?.user) {
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? null);
        setAccessToken(session.access_token);
        const profile = await fetchUserProfile(session.user.id);
        setConsentGranted(Boolean(profile?.health_data_consent_granted));
        const history = await listSavedAssessments(session.user.id);
        setSavedAssessments(history);
        try {
          const ent = await fetchServerEntitlement(session.access_token);
          setIsLifetimePremium(ent.isLifetimePremium);
        } catch {
          setIsLifetimePremium(false);
        }
      }
    });
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthMessage(null);
    const client = getSupabaseClient();
    if (!client) {
      setAuthError('Supabase environment variables are not configured yet.');
      return;
    }

    if (authMode === 'reset') {
      const { error } = await client.auth.resetPasswordForEmail(email);
      if (error) setAuthError(error.message);
      else setAuthMessage('Password recovery instructions sent if an account exists.');
      return;
    }

    if (authMode === 'signup') {
      const { error } = await client.auth.signUp({ email, password });
      if (error) setAuthError(error.message);
      else setAuthMessage('Account created. Check your inbox to verify your email address.');
      return;
    }

    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
    } else if (data.session) {
      setUserId(data.user.id);
      setUserEmail(data.user.email ?? null);
      setAccessToken(data.session.access_token);
      const ent = await fetchServerEntitlement(data.session.access_token);
      setIsLifetimePremium(ent.isLifetimePremium);
      const history = await listSavedAssessments(data.user.id);
      setSavedAssessments(history);
    }
  };

  const handleToggleConsent = async (checked: boolean) => {
    if (!userId) return;
    const { error } = await upsertUserConsentAndPreferences({
      userId,
      preferences,
      healthDataConsentGranted: checked,
    });
    if (error) setStatusNotice(error);
    else {
      setConsentGranted(checked);
      setStatusNotice(
        checked
          ? 'Explicit health-data storage consent recorded.'
          : 'Health-data storage consent withdrawn.'
      );
    }
  };

  const handleSaveSnapshot = async () => {
    if (!userId) return;
    const { error } = await saveAssessmentWithConsent({
      userId,
      label: `Assessment · ${new Date().toLocaleDateString()}`,
      normalizedAnswers: normalizedPayload.answersByQuestionId,
      modelId: calculationResult.modelMetadata?.modelId ?? null,
      modelVersion: calculationResult.modelMetadata?.version ?? null,
      datasetId: calculationResult.datasetMetadata?.datasetId ?? null,
      datasetVersion: calculationResult.datasetMetadata?.datasetVersion ?? null,
      calculationStatus: calculationResult.status,
      summaryResult: calculationResult.estimates
        ? {
            estimatedRemainingYears: calculationResult.estimates.estimatedRemainingYears,
            expectedAgeAtDeath: calculationResult.estimates.expectedAgeAtDeath,
          }
        : null,
    });
    if (error) {
      setStatusNotice(error);
    } else {
      setStatusNotice('Assessment snapshot saved with model & dataset versions.');
      const updated = await listSavedAssessments(userId);
      setSavedAssessments(updated);
    }
  };

  const handleUpgradeCheckout = async () => {
    if (!accessToken) return;
    setStatusNotice(null);
    try {
      const { checkoutUrl } = await createStripeCheckoutSession(accessToken);
      window.location.assign(checkoutUrl);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Unable to open Stripe Checkout.');
    }
  };

  const handleAskAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantInput.trim() || !accessToken) return;
    const prompt = assistantInput.trim();
    setAssistantInput('');
    setAssistantHistory((prev) => [...prev, { role: 'user', text: prompt }]);
    setAssistantBusy(true);
    try {
      const res = await sendAssistantMessage({
        accessToken,
        message: prompt,
        normalizedPayload,
        roadmap,
        modelStatusSummary: `${calculationResult.status}: ${calculationResult.statusReason}`,
      });
      setAssistantHistory((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, disclaimer: res.disclaimer },
      ]);
    } catch (err) {
      setAssistantHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach AI Longevity Assistant.',
        },
      ]);
    } finally {
      setAssistantBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!accessToken) return;
    try {
      await requestAccountDeletion(accessToken);
      const client = getSupabaseClient();
      await client?.auth.signOut();
      setUserId(null);
      setUserEmail(null);
      setAccessToken(null);
      setSavedAssessments([]);
      setIsLifetimePremium(false);
      setStatusNotice('Account and all saved assessment records deleted.');
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Deletion failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Service 1: Personalized Longevity Roadmap Preview & Tracking */}
      <Surface className="p-5 sm:p-7 space-y-5">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
            Personalized Longevity Improvement Roadmap
          </h3>
          <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">
            Prioritized modifiable habits generated independently from the statistical engine and linked to established public health guidelines.
          </p>
        </div>

        <div className="divide-y divide-[#E4DDD0] dark:divide-[#28332E]">
          {roadmap.map((rec) => {
            const done = Boolean(completedSteps[rec.id]);
            return (
              <div key={rec.id} className="py-4 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setCompletedSteps((prev) => ({
                        ...prev,
                        [rec.id]: !done,
                      }))
                    }
                    className="flex min-h-[44px] items-start gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] rounded"
                  >
                    {done ? (
                      <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4D3E] dark:text-[#58B894]" />
                    ) : (
                      <Square className="mt-0.5 h-5 w-5 shrink-0 text-[#8F9691] dark:text-[#68736D]" />
                    )}
                    <div>
                      <p className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {rec.title}
                      </p>
                      <p className="text-xs font-mono-tabular text-[#626964] dark:text-[#98A19B]">
                        {rec.domain} · Priority: {rec.priority} · Evidence: {rec.evidenceStrength}
                      </p>
                    </div>
                  </button>
                </div>

                <p className="text-sm text-[#464C48] dark:text-[#C9CEC8] pl-8">
                  {rec.whyRelevant} {rec.suggestedAction}
                </p>
                <p className="text-xs text-[#626964] dark:text-[#98A19B] pl-8">
                  Safety: {rec.safetyNote} {rec.noGuaranteeNotice}
                </p>

                <div className="pl-8 flex flex-wrap gap-3 pt-1">
                  {rec.scientificReferences.map((ref) => (
                    <a
                      key={ref.url}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4D3E] hover:underline dark:text-[#58B894]"
                    >
                      <span>
                        {ref.organization} ({ref.year})
                      </span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Surface>

      {/* Account, Consent, Saved History, Stripe $1.99 Upgrade & AI Assistant */}
      <Surface className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              Account Storage, Lifetime Premium ($1.99) & AI Assistant
            </h3>
            <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">
              Optional account features protected by row-level security and server-verified Stripe webhooks.
            </p>
          </div>
          {isLifetimePremium && (
            <span className="text-xs font-semibold text-[#1B4D3E] dark:text-[#58B894]">
              Server-Verified Lifetime Premium Active
            </span>
          )}
        </div>

        {!isSupabaseConfigured ? (
          <DisclosureNotice
            tone="neutral"
            title="Account & Payment Secrets Pending Configuration"
            body="Anonymous assessment and What-If exploration work fully without an account. Configure the required Supabase and Stripe environment secrets in Settings > Secrets to enable optional saved accounts and $1.99 checkout."
          />
        ) : !userId ? (
          <form onSubmit={handleAuthSubmit} className="max-w-md space-y-4">
            <div className="flex gap-2">
              {(['signin', 'signup', 'reset'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAuthMode(mode)}
                  className={`min-h-[40px] rounded-xl px-3.5 text-xs font-medium cursor-pointer transition-colors ${
                    authMode === mode
                      ? 'bg-[#1B4D3E] text-[#FAF7F2] dark:bg-[#58B894] dark:text-[#0A1410]'
                      : 'bg-[#F2EDE4] text-[#464C48] dark:bg-[#1B221F] dark:text-[#C9CEC8]'
                  }`}
                >
                  {mode === 'signin'
                    ? 'Sign In'
                    : mode === 'signup'
                    ? 'Register'
                    : 'Reset Password'}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#464C48] dark:text-[#C9CEC8]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 text-sm text-[#1A1D1B] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB]"
              />
            </div>

            {authMode !== 'reset' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="block text-xs font-medium text-[#464C48] dark:text-[#C9CEC8]">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 text-sm text-[#1A1D1B] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB]"
                />
              </div>
            )}

            {authError && (
              <p className="text-xs text-[#9F2D2D] dark:text-[#F28B82]">{authError}</p>
            )}
            {authMessage && (
              <p className="text-xs text-[#1B4D3E] dark:text-[#58B894]">{authMessage}</p>
            )}

            <Button type="submit">
              {authMode === 'signin'
                ? 'Sign In'
                : authMode === 'signup'
                ? 'Create Account'
                : 'Send Recovery Email'}
            </Button>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-[#464C48] dark:text-[#C9CEC8]">
                Signed in as <span className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">{userEmail}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {!isLifetimePremium && (
                  <Button onClick={handleUpgradeCheckout}>
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>Upgrade Lifetime Premium ($1.99)</span>
                  </Button>
                )}
                <Button variant="secondary" onClick={handleDeleteAccount}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete Account</span>
                </Button>
              </div>
            </div>

            {/* Explicit Health-Data Consent Gate */}
            <label className="flex min-h-[44px] items-start gap-3 rounded-xl border border-[#E4DDD0] p-3.5 text-sm dark:border-[#28332E] cursor-pointer">
              <input
                type="checkbox"
                checked={consentGranted}
                onChange={(e) => handleToggleConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1B4D3E] dark:accent-[#58B894]"
              />
              <span className="text-[#464C48] dark:text-[#C9CEC8]">
                I explicitly consent to storing my normalized health assessment responses in my private, row-level-secured account history.
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="secondary"
                disabled={!consentGranted}
                onClick={handleSaveSnapshot}
              >
                Save Assessment Snapshot
              </Button>
              {statusNotice && (
                <p className="text-xs text-[#464C48] dark:text-[#C9CEC8]">{statusNotice}</p>
              )}
            </div>

            {savedAssessments.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8]">
                  Saved Assessment History ({savedAssessments.length})
                </p>
                <div className="divide-y divide-[#E4DDD0] dark:divide-[#28332E] rounded-xl border border-[#E4DDD0] dark:border-[#28332E]">
                  {savedAssessments.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                      <span>{item.label}</span>
                      <span className="font-mono-tabular text-[#626964] dark:text-[#98A19B]">
                        {item.model_id ?? 'unassigned'} · {item.calculation_status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Service 2: Server-Protected AI Longevity Assistant */}
            <div className="border-t border-[#E4DDD0] pt-5 dark:border-[#28332E] space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#1B4D3E] dark:text-[#58B894]" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  AI Longevity Assistant (Educational Only · Distinct from Statistical Engine)
                </h4>
              </div>

              {!isLifetimePremium ? (
                <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                  Server-verified Lifetime Premium ($1.99 one-time) is required to unlock the AI Longevity Assistant.
                </p>
              ) : (
                <div className="space-y-3">
                  {assistantHistory.length > 0 && (
                    <div className="space-y-3 max-h-72 overflow-y-auto rounded-xl border border-[#E4DDD0] p-3 dark:border-[#28332E]">
                      {assistantHistory.map((msg, idx) => (
                        <div key={idx} className="space-y-1 text-sm">
                          <p className="text-xs font-semibold text-[#626964] dark:text-[#98A19B]">
                            {msg.role === 'user' ? 'You' : 'AI Educational Assistant'}
                          </p>
                          <p className="text-[#1A1D1B] dark:text-[#F3F1EB] whitespace-pre-wrap">
                            {msg.text}
                          </p>
                          {msg.disclaimer && (
                            <p className="text-[11px] text-[#626964] dark:text-[#98A19B]">
                              {msg.disclaimer}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleAskAssistant} className="flex gap-2">
                    <input
                      type="text"
                      value={assistantInput}
                      onChange={(e) => setAssistantInput(e.target.value)}
                      placeholder="Ask about your roadmap or how uncertainty intervals work..."
                      className="min-h-[44px] flex-1 rounded-xl border border-[#D5CCBC] bg-white px-3 text-sm text-[#1A1D1B] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB]"
                    />
                    <Button type="submit" disabled={assistantBusy}>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Ask</span>
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </Surface>
    </div>
  );
}
