import { describe, expect, it } from 'vitest';
import {
  AssessmentEngine,
  POPULATION_MORTALITY_COEFFICIENTS,
} from '../src/services/AssessmentEngine';

describe('AssessmentEngine 25-Question Flow & Initial Longevity Estimation', () => {
  it('manages the 25-question flow, validates required steps, and preserves local state across navigation', () => {
    const engine = new AssessmentEngine({ persistDraft: false });

    expect(engine.totalQuestions).toBe(25);
    expect(engine.getState().currentStepIndex).toBe(0);
    expect(engine.getCurrentQuestion().id).toBe('q01_age');

    // Required question blocks advancing when empty
    const invalidAdvance = engine.goNext();
    expect(invalidAdvance.moved).toBe(false);
    expect(invalidAdvance.error).toBeTruthy();
    expect(engine.getState().validationError).toBeTruthy();

    // Required question cannot be skipped
    expect(engine.skipCurrentOptional()).toBeNull();

    // Set valid age and advance
    engine.setCurrentAnswer(45);
    expect(engine.getState().validationError).toBeNull();
    const step2 = engine.goNext();
    expect(step2.moved).toBe(true);
    expect(engine.getState().currentStepIndex).toBe(1);
    expect(engine.getCurrentQuestion().id).toBe('q02_sex_assigned_at_birth');

    // Backward navigation preserves entered answer in local state
    expect(engine.goPrevious()).toBe(true);
    expect(engine.getState().currentStepIndex).toBe(0);
    expect(engine.getState().answers['q01_age']).toBe(45);

    // Jump to optional question (Q4 postal code) and skip cleanly
    expect(engine.goToStep(3)).toBe(true);
    expect(engine.getCurrentQuestion().id).toBe('q04_postal_code');
    expect(engine.getProgressPercentage()).toBe(16);
    const skipRes = engine.skipCurrentOptional();
    expect(skipRes?.moved).toBe(true);
    expect(engine.getState().skippedQuestions['q04_postal_code']).toBe(true);
    expect(engine.getState().currentStepIndex).toBe(4);
    expect(engine.getProgressPercentage()).toBe(20);

    const summaries = engine.getQuestionSummaries();
    expect(summaries).toHaveLength(25);
    expect(summaries[0].status).toBe('answered');
    expect(summaries[3].status).toBe('skipped');
    expect(summaries[4].status).toBe('unanswered');
  });

  it('exposes hardcoded official CDC/NCHS 2024 population mortality probabilities and computes initial estimate', () => {
    expect(Object.keys(POPULATION_MORTALITY_COEFFICIENTS)).toEqual(
      expect.arrayContaining([
        'us-cdc-nchs-2024-male-v1',
        'us-cdc-nchs-2024-female-v1',
        'us-cdc-nchs-2024-total-v1',
      ])
    );

    const engine = new AssessmentEngine({
      persistDraft: false,
      executionMode: 'production',
      initialDraft: {
        currentStepIndex: 24,
        answers: {
          q01_age: 45,
          q02_sex_assigned_at_birth: 'female',
          q03_country_residence: { countryCode: 'US', countryName: 'United States' },
          q05_overall_health: 'very_good',
          q06_chronic_conditions: ['none_of_the_above'],
          q07_cardiovascular_event: ['none_of_the_above'],
          q08_cancer_diagnosis: 'never_diagnosed',
          q09_diabetes: 'no',
          q12_smoking_status: 'never_smoked',
          q13_vaping_nicotine: ['never_used'],
          q14_alcohol_consumption: '1_2_weekly',
          q15_physical_activity: '150_299_min',
          q16_strength_training: 'twice_week',
          q17_sitting_time: '4_6_hours',
          q18_eating_habits: 'generally_balanced',
          q20_sleep_duration: '7_9_hours',
          q21_sleep_difficulties: ['no_known_difficulties'],
          q25_environmental_hazards: 'minimal',
        },
        skippedQuestions: { q04_postal_code: true },
      },
    });

    expect(
      engine.getPopulationMortalityProbability({ ageYears: 45, sexClassification: 'female' })
    ).toBeCloseTo(0.002041, 6);

    const result = engine.goNext();
    expect(result.completed).toBe(true);
    if (result.completed) {
      expect(result.submission.calculationResult.status).toBe('calculated');
      expect(result.submission.calculationResult.isSyntheticResult).toBe(false);
      expect(result.submission.calculationResult.datasetMetadata?.datasetId).toBe(
        'us-cdc-nchs-2024-female-v1'
      );
      expect(
        result.submission.calculationResult.estimates?.estimatedRemainingYears
      ).toBeGreaterThan(35);
      expect(engine.getState().lastSubmission).toEqual(result.submission);
    }
  });
});
