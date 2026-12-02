import { describe, expect, it } from 'vitest';
import {
  CONDITIONAL_FOLLOW_UPS,
  PRIMARY_QUESTIONS,
  getFollowUpsForQuestion,
} from '../src/data/questionnaire';
import { normalizeQuestionnaireSubmission } from '../src/services/assessmentSubmissionService';
import {
  isQuestionnaireComplete,
  validatePrimaryQuestionAnswer,
} from '../src/services/questionnaireValidation';

describe('25-Question Questionnaire Specification', () => {
  it('defines exactly 25 primary questions numbered 1..25 with unique IDs', () => {
    expect(PRIMARY_QUESTIONS).toHaveLength(25);
    const numbers = PRIMARY_QUESTIONS.map((q) => q.number);
    expect(numbers).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    const uniqueIds = new Set(PRIMARY_QUESTIONS.map((q) => q.id));
    expect(uniqueIds.size).toBe(25);
  });

  it('keeps conditional follow-up definitions separate from the 25 primary count', () => {
    expect(CONDITIONAL_FOLLOW_UPS.length).toBeGreaterThanOrEqual(9);
    expect(PRIMARY_QUESTIONS.length).toBe(25);

    const smokingFollowUps = getFollowUpsForQuestion('q12_smoking_status', 'daily_smoker');
    expect(smokingFollowUps).toHaveLength(1);
    expect(smokingFollowUps[0].fields.length).toBeGreaterThanOrEqual(2);

    const neverSmokedFollowUps = getFollowUpsForQuestion('q12_smoking_status', 'never_smoked');
    expect(neverSmokedFollowUps).toHaveLength(0);
  });

  it('validates age, country, optional skipping, and anthropometric units', () => {
    const qAge = PRIMARY_QUESTIONS[0];
    expect(validatePrimaryQuestionAnswer(qAge, 17, false).valid).toBe(false);
    expect(validatePrimaryQuestionAnswer(qAge, 42, false).valid).toBe(true);
    expect(validatePrimaryQuestionAnswer(qAge, null, true).valid).toBe(false); // required

    const qPostal = PRIMARY_QUESTIONS[3];
    expect(validatePrimaryQuestionAnswer(qPostal, null, true).valid).toBe(true); // optional

    const qMeasure = PRIMARY_QUESTIONS[18];
    expect(
      validatePrimaryQuestionAnswer(
        qMeasure,
        { unitSystem: 'imperial', heightFeet: 5, heightInches: 10, weightLbs: 170 },
        false
      ).valid
    ).toBe(true);
    expect(
      validatePrimaryQuestionAnswer(
        qMeasure,
        { unitSystem: 'metric', heightCm: 50, weightKg: 70 },
        false
      ).valid
    ).toBe(false);
  });

  it('never silently classifies intersex/undisclosed as male/female or skipped medical history as negative', () => {
    const qSex = PRIMARY_QUESTIONS[1];
    const intersexNorm = qSex.normalizeAnswer('intersex', false);
    expect(intersexNorm.normalizedValue).toBe('intersex');
    expect(intersexNorm.status).toBe('answered');

    const undisclosedSex = qSex.normalizeAnswer('prefer_not_to_disclose', false);
    expect(undisclosedSex.status).toBe('prefer_not_to_disclose');
    expect(undisclosedSex.normalizedValue).toBe('prefer_not_to_disclose');

    const qChronic = PRIMARY_QUESTIONS[5];
    const undisclosedChronic = qChronic.normalizeAnswer(['prefer_not_to_disclose'], false);
    expect(undisclosedChronic.status).toBe('prefer_not_to_disclose');
    expect(undisclosedChronic.normalizedValue).toBeNull();
  });

  it('normalizes imperial measurements to metric cm/kg and screening BMI', () => {
    const qMeasure = PRIMARY_QUESTIONS[18];
    const norm = qMeasure.normalizeAnswer(
      { unitSystem: 'imperial', heightFeet: 6, heightInches: 0, weightLbs: 180 },
      false
    );
    expect(norm.status).toBe('answered');
    const val = norm.normalizedValue as {
      heightCm: number;
      weightKg: number;
      screeningBmi: number;
    };
    expect(val.heightCm).toBeCloseTo(182.9, 1);
    expect(val.weightKg).toBeCloseTo(81.6, 1);
    expect(val.screeningBmi).toBeGreaterThan(20);
  });

  it('verifies completion check & full normalization pipeline', () => {
    const answers: Record<string, any> = {
      q01_age: 40,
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
    };

    const completeness = isQuestionnaireComplete(answers, {});
    expect(completeness.complete).toBe(true);

    const payload = normalizeQuestionnaireSubmission({
      answers,
      skippedQuestions: { q04_postal_code: true },
      followUpAnswers: {},
      locale: 'es',
    });
    expect(payload.answersByQuestionId['q04_postal_code'].status).toBe('skipped');
    expect(payload.answersByQuestionId['q01_age'].normalizedValue).toBe(40);
  });

  it('persists and clears anonymous draft answers across navigation steps', async () => {
    const store: Record<string, string> = {};
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
    };

    const { loadQuestionnaireDraft, saveQuestionnaireDraft, clearQuestionnaireDraft } =
      await import('../src/services/questionnaireStorage');

    saveQuestionnaireDraft({
      currentStepIndex: 14,
      answers: { q01_age: 38, q12_smoking_status: 'former_smoker' },
      skippedQuestions: { q04_postal_code: true },
      followUpAnswers: { q12_fu_years_smoked: 6 },
      updatedAtIso: '2026-12-01T00:00:00Z',
    });

    const loaded = loadQuestionnaireDraft();
    expect(loaded.currentStepIndex).toBe(14);
    expect(loaded.answers['q01_age']).toBe(38);
    expect(loaded.followUpAnswers['q12_fu_years_smoked']).toBe(6);

    clearQuestionnaireDraft();
    expect(loadQuestionnaireDraft().currentStepIndex).toBe(0);
    delete (globalThis as any).window;
  });
});
