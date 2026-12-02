import type { NormalizedAssessmentPayload } from '../lib/longevity/types';
import type { RoadmapRecommendation } from '../lib/recommendations/roadmap';

export interface ServerEntitlementResponse {
  isAuthenticated: boolean;
  isLifetimePremium: boolean;
  grantedAt: string | null;
  configured: boolean;
}

export async function fetchServerEntitlement(
  accessToken: string
): Promise<ServerEntitlementResponse> {
  const res = await fetch('/api/entitlements/me', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    throw new Error('Unable to verify premium entitlement from server.');
  }
  return (await res.json()) as ServerEntitlementResponse;
}

export async function createStripeCheckoutSession(
  accessToken: string
): Promise<{ checkoutUrl: string }> {
  const res = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = (await res.json()) as { checkoutUrl?: string; error?: string };
  if (!res.ok || !data.checkoutUrl) {
    throw new Error(data.error || 'Unable to start checkout session.');
  }
  return { checkoutUrl: data.checkoutUrl };
}

export async function sendAssistantMessage(params: {
  accessToken: string;
  message: string;
  normalizedPayload: NormalizedAssessmentPayload;
  roadmap: RoadmapRecommendation[];
  modelStatusSummary: string;
}): Promise<{ reply: string; disclaimer: string }> {
  const res = await fetch('/api/assistant/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.accessToken}`,
    },
    body: JSON.stringify({
      message: params.message,
      normalizedPayload: params.normalizedPayload,
      roadmap: params.roadmap,
      modelStatusSummary: params.modelStatusSummary,
    }),
  });
  const data = (await res.json()) as {
    reply?: string;
    disclaimer?: string;
    error?: string;
  };
  if (!res.ok || !data.reply) {
    throw new Error(data.error || 'Assistant request failed.');
  }
  return {
    reply: data.reply,
    disclaimer:
      data.disclaimer ||
      'AI-generated educational guidance only; distinct from validated statistical calculations.',
  };
}

export async function requestAccountDeletion(
  accessToken: string
): Promise<{ deleted: boolean }> {
  const res = await fetch('/api/account/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = (await res.json()) as { deleted?: boolean; error?: string };
  if (!res.ok || !data.deleted) {
    throw new Error(data.error || 'Account deletion failed.');
  }
  return { deleted: true };
}
