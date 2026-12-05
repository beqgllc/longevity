import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';
import { z } from 'zod';
import { calculateLongevityEstimate } from './src/lib/longevity/engine.ts';
import { runWhatIfSimulation } from './src/lib/longevity/simulator.ts';
import type { NormalizedAssessmentPayload, WhatIfScenarioChange } from './src/lib/longevity/types.ts';
import { APPROVED_EVIDENCE_LIBRARY } from './src/lib/recommendations/roadmap.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';
const APP_URL = process.env.APP_URL || `http://localhost:${PORT}`;

const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

const gemini = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

async function authenticateBearerUser(req: Request): Promise<{ userId: string; email?: string } | null> {
  if (!supabaseAdmin) return null;
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  return { userId: data.user.id, email: data.user.email };
}

async function isUserLifetimePremium(userId: string): Promise<{
  isLifetimePremium: boolean;
  grantedAt: string | null;
}> {
  if (!supabaseAdmin) return { isLifetimePremium: false, grantedAt: null };
  const { data, error } = await supabaseAdmin
    .from('premium_entitlements')
    .select('is_lifetime_premium, granted_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return { isLifetimePremium: false, grantedAt: null };
  return {
    isLifetimePremium: Boolean(data.is_lifetime_premium),
    grantedAt: data.granted_at ?? null,
  };
}

const normalizedPayloadSchema = z.object({
  assessmentId: z.string().min(1).max(120),
  submittedAtIso: z.string().min(1),
  locale: z.string().min(2).max(12),
  answersByQuestionId: z.record(z.string(), z.any()),
});

const assistantChatSchema = z.object({
  message: z.string().min(1).max(1500),
  normalizedPayload: normalizedPayloadSchema,
  roadmap: z.array(z.any()).max(20),
  modelStatusSummary: z.string().max(1000),
});

export async function createServer() {
  const app = express();

  // Stripe Webhook MUST receive raw Buffer BEFORE express.json()
  app.post(
    '/api/stripe/webhook',
    express.raw({ type: 'application/json' }),
    async (req: Request, res: Response) => {
      if (!stripe || !STRIPE_WEBHOOK_SECRET || !supabaseAdmin) {
        res.status(503).json({ error: 'Stripe webhook infrastructure not configured.' });
        return;
      }

      const signature = req.headers['stripe-signature'];
      if (typeof signature !== 'string') {
        res.status(400).json({ error: 'Missing stripe-signature header.' });
        return;
      }

      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(req.body, signature, STRIPE_WEBHOOK_SECRET);
      } catch {
        res.status(400).json({ error: 'Invalid Stripe webhook signature.' });
        return;
      }

      const isCheckoutPaymentEvent =
        event.type === 'checkout.session.completed' ||
        event.type === 'checkout.session.async_payment_succeeded';

      if (isCheckoutPaymentEvent) {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.user_id || session.client_reference_id;
        const isExpectedPurchase =
          session.metadata?.entitlement === 'lifetime_premium_199' &&
          session.payment_status === 'paid' &&
          session.amount_total === 199 &&
          session.currency === 'usd';

        if (isExpectedPurchase) {
          if (!userId) {
            res.status(400).json({ error: 'Paid Checkout session is missing its user reference.' });
            return;
          }

          const { error: entitlementError } = await supabaseAdmin
            .from('premium_entitlements')
            .upsert({
              user_id: userId,
              is_lifetime_premium: true,
              stripe_customer_id:
                typeof session.customer === 'string' ? session.customer : null,
              stripe_checkout_session_id: session.id,
              stripe_payment_intent_id:
                typeof session.payment_intent === 'string'
                  ? session.payment_intent
                  : null,
              amount_cents: 199,
              currency: 'usd',
              granted_at: new Date().toISOString(),
            });

          if (entitlementError) {
            // Do not acknowledge the event: Stripe must retry until entitlement is persisted.
            res.status(500).json({ error: 'Unable to persist the premium entitlement.' });
            return;
          }
        }
      }

      // Record the event only after all required side effects have succeeded.
      // A retry after a failed database write must remain eligible for processing.
      const { error: idempotencyError } = await supabaseAdmin
        .from('stripe_webhook_events')
        .insert({
          stripe_event_id: event.id,
          event_type: event.type,
          livemode: event.livemode,
        });

      if (idempotencyError?.code === '23505') {
        res.json({ received: true, duplicate: true });
        return;
      }

      if (idempotencyError) {
        res.status(500).json({ error: 'Unable to record the Stripe event.' });
        return;
      }

      res.json({ received: true });
    }
  );

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      supabaseConfigured: Boolean(supabaseAdmin),
      stripeConfigured: Boolean(stripe),
      geminiConfigured: Boolean(gemini),
    });
  });

  // Server-authoritative statistical estimate endpoint (always enforces production mode)
  app.post('/api/longevity/estimate', (req: Request, res: Response) => {
    const parsed = normalizedPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid normalized assessment payload.' });
      return;
    }
    const result = calculateLongevityEstimate(
      parsed.data as NormalizedAssessmentPayload,
      { executionMode: 'production' }
    );
    res.json(result);
  });

  // Server-authoritative What-If simulator endpoint (always enforces production mode)
  app.post('/api/longevity/simulate', (req: Request, res: Response) => {
    const schema = z.object({
      payload: normalizedPayloadSchema,
      changes: z
        .array(
          z.object({
            questionId: z.enum([
              'q12_smoking_status',
              'q15_physical_activity',
              'q18_eating_habits',
              'q20_sleep_duration',
              'q17_sitting_time',
            ]),
            newValue: z.string().min(1).max(60),
            label: z.string().min(1).max(120),
          })
        )
        .max(5),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid simulation request.' });
      return;
    }
    const simulation = runWhatIfSimulation(
      parsed.data.payload as NormalizedAssessmentPayload,
      parsed.data.changes as WhatIfScenarioChange[],
      { executionMode: 'production' }
    );
    res.json(simulation);
  });

  app.get('/api/entitlements/me', async (req: Request, res: Response) => {
    if (!supabaseAdmin) {
      res.json({
        isAuthenticated: false,
        isLifetimePremium: false,
        grantedAt: null,
        configured: false,
      });
      return;
    }
    const user = await authenticateBearerUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const entitlement = await isUserLifetimePremium(user.userId);
    res.json({
      isAuthenticated: true,
      isLifetimePremium: entitlement.isLifetimePremium,
      grantedAt: entitlement.grantedAt,
      configured: true,
    });
  });

  app.post('/api/stripe/checkout', async (req: Request, res: Response) => {
    if (!stripe || !supabaseAdmin) {
      res.status(503).json({
        error: 'Payment checkout is not yet configured in environment secrets.',
      });
      return;
    }

    const user = await authenticateBearerUser(req);
    if (!user) {
      res.status(401).json({ error: 'Please sign in before upgrading to Lifetime Premium.' });
      return;
    }

    const existing = await isUserLifetimePremium(user.userId);
    if (existing.isLifetimePremium) {
      res.status(409).json({
        error: 'Your account already holds Lifetime Premium access.',
      });
      return;
    }

    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        client_reference_id: user.userId,
        customer_email: user.email,
        metadata: {
          user_id: user.userId,
          entitlement: 'lifetime_premium_199',
        },
        line_items: [
          {
            price_data: {
              currency: 'usd',
              unit_amount: 199,
              product_data: {
                name: 'Left to Live — Lifetime Premium',
                description:
                  'One-time purchase unlocking saved history, comparisons, personalized roadmap, and AI longevity assistant.',
              },
            },
            quantity: 1,
          },
        ],
        success_url: `${APP_URL}/premium?checkout=pending_webhook`,
        cancel_url: `${APP_URL}/premium?checkout=cancelled`,
      });

      res.json({ checkoutUrl: session.url });
    } catch {
      res.status(500).json({ error: 'Unable to create Stripe Checkout session.' });
    }
  });

  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    if (!supabaseAdmin) {
      res.status(503).json({
        error: 'Server authentication is not configured yet.',
      });
      return;
    }

    const user = await authenticateBearerUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const entitlement = await isUserLifetimePremium(user.userId);
    if (!entitlement.isLifetimePremium) {
      res.status(403).json({
        error: 'Server-verified Lifetime Premium entitlement is required.',
      });
      return;
    }

    if (!gemini) {
      res.status(503).json({
        error: 'AI Longevity Assistant key is not configured on the server.',
      });
      return;
    }

    const parsed = assistantChatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid assistant request payload.' });
      return;
    }

    const systemInstruction = [
      'You are the Left to Live educational longevity assistant.',
      'Strict rules:',
      '1. Never diagnose diseases, prescribe medication, or provide individualized medical treatment plans.',
      '2. Never invent mortality coefficients, hazard ratios, or new numerical lifespan predictions.',
      '3. Explain population-level statistical concepts in calm, plain language and clearly distinguish established public health evidence from uncertainty.',
      '4. Only cite references from the approved evidence library provided in context.',
      '5. Recommend consulting a qualified clinician whenever medical symptoms, conditions, or medications are discussed.',
    ].join('\n');

    try {
      const response = await gemini.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify({
          userQuestion: parsed.data.message,
          modelStatusSummary: parsed.data.modelStatusSummary,
          authorizedAssessmentFactors: parsed.data.normalizedPayload.answersByQuestionId,
          roadmapSummary: parsed.data.roadmap,
          approvedEvidenceLibrary: APPROVED_EVIDENCE_LIBRARY,
        }),
        config: {
          systemInstruction,
        },
      });

      res.json({
        reply: response.text ?? 'No educational summary was generated.',
        disclaimer:
          'AI-generated educational guidance only; strictly separate from validated statistical calculations and not medical advice.',
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach AI Longevity Assistant service right now.',
      });
    }
  });

  app.post('/api/account/delete', async (req: Request, res: Response) => {
    if (!supabaseAdmin) {
      res.status(503).json({ error: 'Supabase admin is not configured.' });
      return;
    }
    const user = await authenticateBearerUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { error } = await supabaseAdmin.auth.admin.deleteUser(user.userId);
    if (error) {
      res.status(500).json({ error: 'Failed to delete user account.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Left to Live server listening on http://0.0.0.0:${PORT}`);
  });
}

if (process.env.VITEST !== 'true') {
  createServer();
}
