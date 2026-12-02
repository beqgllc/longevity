import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import type { NormalizedAssessmentPayload } from '../src/lib/longevity/types';
import {
  APPROVED_EVIDENCE_LIBRARY,
  generatePersonalizedRoadmap,
} from '../src/lib/recommendations/roadmap';

describe('Personalized Roadmap & Security Boundaries', () => {
  it('generates prioritized recommendations referencing only the approved evidence library', () => {
    const payload: NormalizedAssessmentPayload = {
      assessmentId: 'roadmap-test',
      submittedAtIso: '2026-12-01T00:00:00Z',
      locale: 'en',
      answersByQuestionId: {
        q12_smoking_status: {
          questionId: 'q12_smoking_status',
          variableName: 'smoking_status',
          status: 'answered',
          normalizedValue: 'daily_smoker',
        },
        q15_physical_activity: {
          questionId: 'q15_physical_activity',
          variableName: 'aerobic_activity_weekly_tier',
          status: 'answered',
          normalizedValue: 'none',
        },
      },
    };

    const items = generatePersonalizedRoadmap({ payload });
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(items[0].priority).toBe('high');

    const approvedUrls = new Set(
      Object.values(APPROVED_EVIDENCE_LIBRARY).map((r) => r.url)
    );
    for (const item of items) {
      expect(item.noGuaranteeNotice).toContain('never guarantees');
      for (const ref of item.scientificReferences) {
        expect(approvedUrls.has(ref.url)).toBe(true);
      }
    }
  });

  it('verifies no private server secrets or service-role keys appear in client src/', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const files: string[] = [];

    function walk(dir: string) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          files.push(full);
        }
      }
    }
    walk(srcRoot);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
      expect(content).not.toContain('STRIPE_SECRET_KEY');
      expect(content).not.toContain('STRIPE_WEBHOOK_SECRET');
      expect(content).not.toContain('GEMINI_API_KEY');
    }
  });
});
