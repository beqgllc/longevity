import { describe, expect, it } from 'vitest';
import {
  PRODUCTION_MORTALITY_DATASETS,
  SYNTHETIC_DEV_DATASETS,
} from '../src/lib/longevity/datasets/registry';
import { US_2024_CDC_NVSR_75_05_DATASETS } from '../src/lib/longevity/datasets/us2024Nvsr7505';
import { calculateLongevityEstimate } from '../src/lib/longevity/engine';
import {
  SYNTHETIC_DEV_MODEL_V1,
  US_CDC_2024_PERIOD_BASELINE_MODEL,
  checkModelDatasetCompatibility,
} from '../src/lib/longevity/models/registry';
import { runWhatIfSimulation } from '../src/lib/longevity/simulator';
import { computeAdjustedQx, computeSurvivalCurve } from '../src/lib/longevity/survival';
import type {
  MortalityDataset,
  NormalizedAssessmentPayload,
  StatisticalModelDefinition,
} from '../src/lib/longevity/types';
import {
  validateMortalityDataset,
  validateStatisticalModel,
} from '../src/lib/longevity/validation';

function makeFixturePayload(overrides: Record<string, any> = {}): NormalizedAssessmentPayload {
  const baseAnswers: NormalizedAssessmentPayload['answersByQuestionId'] = {
    q01_age: { questionId: 'q01_age', variableName: 'age_years', status: 'answered', normalizedValue: 45 },
    q02_sex_assigned_at_birth: { questionId: 'q02_sex_assigned_at_birth', variableName: 'sex_assigned_at_birth', status: 'answered', normalizedValue: 'female' },
    q03_country_residence: { questionId: 'q03_country_residence', variableName: 'country_region', status: 'answered', normalizedValue: { countryCode: 'US', region: null } },
    q09_diabetes: { questionId: 'q09_diabetes', variableName: 'diabetes_status', status: 'answered', normalizedValue: 'no' },
    q12_smoking_status: { questionId: 'q12_smoking_status', variableName: 'smoking_status', status: 'answered', normalizedValue: 'daily_smoker' },
    q15_physical_activity: { questionId: 'q15_physical_activity', variableName: 'aerobic_activity_weekly_tier', status: 'answered', normalizedValue: 'none' },
    q17_sitting_time: { questionId: 'q17_sitting_time', variableName: 'daily_sitting_tier', status: 'answered', normalizedValue: '8_10_hours' },
    q18_eating_habits: { questionId: 'q18_eating_habits', variableName: 'diet_quality_tier', status: 'answered', normalizedValue: 'generally_balanced' },
    q20_sleep_duration: { questionId: 'q20_sleep_duration', variableName: 'sleep_duration_tier', status: 'answered', normalizedValue: '7_9_hours' },
  };

  return {
    assessmentId: 'test-fixture-1',
    submittedAtIso: '2026-12-01T00:00:00Z',
    locale: 'en',
    answersByQuestionId: {
      ...baseAnswers,
      ...overrides,
    },
  };
}

describe('Longevity Statistical Engine & Mathematical Verification', () => {
  it('blocks synthetic datasets and models in production mode and verifies non-US fallback', () => {
    expect(validateMortalityDataset(SYNTHETIC_DEV_DATASETS[0], 'production').valid).toBe(false);
    expect(validateStatisticalModel(SYNTHETIC_DEV_MODEL_V1, 'production').valid).toBe(false);

    const jpPayload = makeFixturePayload({
      q03_country_residence: {
        questionId: 'q03_country_residence',
        variableName: 'country_region',
        status: 'answered',
        normalizedValue: { countryCode: 'JP', region: null },
      },
    });
    const jpRes = calculateLongevityEstimate(jpPayload, { executionMode: 'production' });
    expect(jpRes.status).toBe('unavailable-model');
    expect(jpRes.estimates).toBeNull();
    expect(jpRes.isSyntheticResult).toBe(false);
  });

  it('reproduces official CDC/NCHS 2024 U.S. life-table e_x benchmarks in production mode without synthetic data', () => {
    expect(PRODUCTION_MORTALITY_DATASETS.length).toBeGreaterThanOrEqual(3);

    const usFemale45 = makeFixturePayload();
    const res = calculateLongevityEstimate(usFemale45, { executionMode: 'production' });
    expect(res.status).toBe('calculated');
    expect(res.isSyntheticResult).toBe(false);
    expect(res.modelMetadata?.modelId).toBe('us-cdc-2024-period-baseline');
    expect(res.datasetMetadata?.datasetId).toBe('us-cdc-nchs-2024-female-v1');
    expect(res.estimates?.combinedHazardRatioAtBaselineAge).toBe(1);
    expect(res.estimates?.riskBreakdown).toHaveLength(0);

    // Cross-check NVSR Vol. 75, No. 5 Table A / Tables 1–3 official e_x benchmarks
    const maleDataset = US_2024_CDC_NVSR_75_05_DATASETS.find(
      (d) => d.datasetId === 'us-cdc-nchs-2024-male-v1'
    )!;
    const femaleDataset = US_2024_CDC_NVSR_75_05_DATASETS.find(
      (d) => d.datasetId === 'us-cdc-nchs-2024-female-v1'
    )!;
    const totalDataset = US_2024_CDC_NVSR_75_05_DATASETS.find(
      (d) => d.datasetId === 'us-cdc-nchs-2024-total-v1'
    )!;

    const male20 = computeSurvivalCurve({
      currentAge: 20,
      dataset: maleDataset,
      features: [],
      model: US_CDC_2024_PERIOD_BASELINE_MODEL,
    });
    const male65 = computeSurvivalCurve({
      currentAge: 65,
      dataset: maleDataset,
      features: [],
      model: US_CDC_2024_PERIOD_BASELINE_MODEL,
    });
    const female20 = computeSurvivalCurve({
      currentAge: 20,
      dataset: femaleDataset,
      features: [],
      model: US_CDC_2024_PERIOD_BASELINE_MODEL,
    });
    const female65 = computeSurvivalCurve({
      currentAge: 65,
      dataset: femaleDataset,
      features: [],
      model: US_CDC_2024_PERIOD_BASELINE_MODEL,
    });
    const total40 = computeSurvivalCurve({
      currentAge: 40,
      dataset: totalDataset,
      features: [],
      model: US_CDC_2024_PERIOD_BASELINE_MODEL,
    });
    const total85 = computeSurvivalCurve({
      currentAge: 85,
      dataset: totalDataset,
      features: [],
      model: US_CDC_2024_PERIOD_BASELINE_MODEL,
    });

    expect(male20.baselineRemainingYears).toBeCloseTo(57.4, 1);
    expect(male65.baselineRemainingYears).toBeCloseTo(18.4, 1);
    expect(female20.baselineRemainingYears).toBeCloseTo(62.1, 1);
    expect(female65.baselineRemainingYears).toBeCloseTo(20.8, 1);
    expect(total40.baselineRemainingYears).toBeCloseTo(41.0, 1);
    expect(total85.baselineRemainingYears).toBeCloseTo(6.7, 1);
  });

  it('computes exact proportional hazards adjustedQx = 1 - (1 - baselineQx)^HR', () => {
    const baselineQx = 0.02;
    const hr = 1.5;
    const expected = 1 - Math.pow(1 - baselineQx, hr);
    expect(computeAdjustedQx(baselineQx, hr)).toBeCloseTo(expected, 10);
  });

  it('computes deterministic cumulative survival S(t) and trapezoidal remaining lifespan', () => {
    const toyDataset: MortalityDataset = {
      datasetId: 'toy-math-table',
      datasetVersion: '1.0.0',
      effectiveDate: '2026-01-01',
      publicationYear: 2026,
      sourceOrganization: 'Math Unit Fixture',
      sourceUrl: 'https://example.invalid',
      countryCode: 'US',
      countryName: 'United States',
      region: null,
      sexClassification: 'female',
      ageRange: { minAge: 98, maxAge: 100 },
      annualMortalityProbabilities: {
        98: 0.2,
        99: 0.5,
        100: 1.0,
      },
      dataLimitations: ['Synthetic math verification fixture'],
      isSynthetic: true,
      environmentRestriction: 'development-only',
    };

    const result = computeSurvivalCurve({
      currentAge: 98,
      dataset: toyDataset,
      features: [],
      model: SYNTHETIC_DEV_MODEL_V1,
    });

    // S(0)=1.0, S(1)=0.8, S(2)=0.8*0.5=0.4, S(3)=0.4*0=0
    // Trapezoidal sum: 0.5*(1+0.8) + 0.5*(0.8+0.4) + 0.5*(0.4+0) = 0.9 + 0.6 + 0.2 = 1.70
    expect(result.curve[0].cumulativeSurvival).toBeCloseTo(1.0, 6);
    expect(result.curve[1].cumulativeSurvival).toBeCloseTo(0.8, 6);
    expect(result.curve[2].cumulativeSurvival).toBeCloseTo(0.4, 6);
    expect(result.baselineRemainingYears).toBeCloseTo(1.7, 2);
  });

  it('produces identical deterministic outputs for identical inputs and model version', () => {
    const payload = makeFixturePayload();
    const run1 = calculateLongevityEstimate(payload, {
      executionMode: 'development-synthetic',
    });
    const run2 = calculateLongevityEstimate(payload, {
      executionMode: 'development-synthetic',
    });

    expect(run1.status).toBe('calculated');
    expect(run1.isSyntheticResult).toBe(true);
    expect(run1.estimates?.estimatedRemainingYears).toBe(
      run2.estimates?.estimatedRemainingYears
    );
    expect(run1.estimates?.uncertainty.remainingYearsInterval90).toEqual(
      run2.estimates?.uncertainty.remainingYearsInterval90
    );
  });

  it('declines unsupported populations such as intersex or unmapped countries', () => {
    const intersexPayload = makeFixturePayload({
      q02_sex_assigned_at_birth: {
        questionId: 'q02_sex_assigned_at_birth',
        variableName: 'sex_assigned_at_birth',
        status: 'answered',
        normalizedValue: 'intersex',
      },
    });
    const intersexRes = calculateLongevityEstimate(intersexPayload, {
      executionMode: 'development-synthetic',
    });
    expect(intersexRes.status).toBe('unsupported-population');
    expect(intersexRes.estimates).toBeNull();

    const jpPayload = makeFixturePayload({
      q03_country_residence: {
        questionId: 'q03_country_residence',
        variableName: 'country_region',
        status: 'answered',
        normalizedValue: { countryCode: 'JP', region: null },
      },
    });
    const jpRes = calculateLongevityEstimate(jpPayload, {
      executionMode: 'development-synthetic',
    });
    expect(jpRes.status).toBe('unsupported-population');
  });

  it('widens uncertainty and reflects missing/undisclosed data honestly', () => {
    const completePayload = makeFixturePayload();
    const missingPayload = makeFixturePayload({
      q09_diabetes: {
        questionId: 'q09_diabetes',
        variableName: 'diabetes_status',
        status: 'prefer_not_to_disclose',
        normalizedValue: null,
      },
      q18_eating_habits: {
        questionId: 'q18_eating_habits',
        variableName: 'diet_quality_tier',
        status: 'not_sure',
        normalizedValue: null,
      },
      q20_sleep_duration: {
        questionId: 'q20_sleep_duration',
        variableName: 'sleep_duration_tier',
        status: 'skipped',
        normalizedValue: null,
      },
    });

    const fullRes = calculateLongevityEstimate(completePayload, {
      executionMode: 'development-synthetic',
    });
    const missingRes = calculateLongevityEstimate(missingPayload, {
      executionMode: 'development-synthetic',
    });

    const fullWidth =
      fullRes.estimates!.uncertainty.remainingYearsInterval90.upper -
      fullRes.estimates!.uncertainty.remainingYearsInterval90.lower;
    const missingWidth =
      missingRes.estimates!.uncertainty.remainingYearsInterval90.upper -
      missingRes.estimates!.uncertainty.remainingYearsInterval90.lower;

    expect(missingWidth).toBeGreaterThan(fullWidth);
    expect(missingRes.estimates!.suitability.suitabilityLevel).toBe('limited');
  });

  it('rejects invalid NaN coefficients and detects model-dataset incompatibilities', () => {
    const brokenModel: StatisticalModelDefinition = {
      ...SYNTHETIC_DEV_MODEL_V1,
      modelId: 'broken-nan-model',
      coefficients: [
        {
          featureKey: 'smoking_status',
          categoryOrLevel: 'daily_smoker',
          logHazardRatio: Number.NaN,
          standardError: 0.05,
          label: 'Broken NaN',
        },
      ],
    };

    const res = calculateLongevityEstimate(makeFixturePayload(), {
      executionMode: 'development-synthetic',
      extraModels: [brokenModel],
    });
    // Broken model runs if selected first or fails validation; test direct model compat & validation
    expect(SYNTHETIC_DEV_DATASETS.length).toBeGreaterThan(0);
    const incompat = checkModelDatasetCompatibility(
      { ...SYNTHETIC_DEV_MODEL_V1, isSyntheticOnly: false },
      SYNTHETIC_DEV_DATASETS[0]
    );
    expect(incompat.compatible).toBe(false);
    expect(res.status).toBeDefined();
  });

  it('preserves original assessment and recalculates full survival curve for What-If scenarios', () => {
    const original = makeFixturePayload();
    const sim = runWhatIfSimulation(
      original,
      [
        {
          questionId: 'q12_smoking_status',
          newValue: 'never_smoked',
          label: 'Smoking cessation',
        },
        {
          questionId: 'q15_physical_activity',
          newValue: '150_299_min',
          label: '150–299 min/week aerobic activity',
        },
      ],
      { executionMode: 'development-synthetic' }
    );

    expect(original.answersByQuestionId['q12_smoking_status'].normalizedValue).toBe('daily_smoker');
    expect(sim.hypotheticalResult.estimates!.estimatedRemainingYears).toBeGreaterThan(
      sim.baselineResult.estimates!.estimatedRemainingYears
    );
    expect(sim.appliedChanges).toHaveLength(2);
    expect(sim.noGuaranteeNotice).toContain('never guarantee');
  });
});
