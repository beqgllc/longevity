import type {
  CompatibilityCheckResult,
  MortalityDataset,
  StatisticalModelDefinition,
} from '../types.ts';

/**
 * Production Baseline Actuarial Life-Table Model (United States, 2024).
 * Computes exact period life-table expectations (e_x) and survival curves S(t)
 * from official CDC/NCHS NVSR Vol. 75, No. 5 tables.
 * Contains ZERO invented lifestyle or clinical hazard coefficients (HR = 1.0).
 */
export const US_CDC_2024_PERIOD_BASELINE_MODEL: StatisticalModelDefinition = {
  modelId: 'us-cdc-2024-period-baseline',
  version: '2024.nvsr75-05-baseline',
  name: 'U.S. 2024 Period Life-Table Baseline (CDC/NCHS NVSR 75-05)',
  developmentPopulation: 'Complete 2024 U.S. resident population (NVSS deaths, U.S. Census blended base, 2024 CMS Medicare ages 66–99)',
  validationPopulation: 'Official NCHS national life tables published August 25, 2026 (unadjusted for individual lifestyle/clinical covariates)',
  supportedPopulation: {
    countryCodes: ['US'],
    regions: null,
    sexClassifications: ['male', 'female'],
    minAge: 18,
    maxAge: 100,
  },
  compatibleDatasetIds: [
    'us-cdc-nchs-2024-male-v1',
    'us-cdc-nchs-2024-female-v1',
  ],
  referenceCategories: {},
  featureDefinitions: [],
  coefficients: [],
  interactions: [],
  missingDataStrategy: {
    undisclosedPolicy: 'explicit-missing-category-never-negative',
    maxMissingCriticalRatio: 0.5,
    uncertaintyPenaltyPerMissingOptional: 0.02,
  },
  validationResults: {
    cStatistic: null,
    calibrationSlope: null,
    notes:
      'Exact official CDC/NCHS 2024 period life-table baseline (age and sex at birth only). No multivariable lifestyle or clinical hazard ratios are applied until externally validated coefficients are bound.',
  },
  calibrationInfo: 'Official NCHS complete period life tables (Tables 2 & 3); unadjusted baseline (hazardRatio = 1.0).',
  sourceDocumentation: [
    {
      title: 'United States Life Tables, 2024 (National Vital Statistics Reports, Vol. 75, No. 5)',
      organization: 'Centers for Disease Control and Prevention — National Center for Health Statistics',
      url: 'https://dx.doi.org/10.15620/cdc/252458',
      publishedYear: 2026,
    },
  ],
  modelLimitations: [
    'Reflects national U.S. 2024 period mortality by age and biological sex only; individual lifestyle, medical, and socioeconomic answers are not yet weighted because no validated multivariable hazard model is bound.',
    'Period life tables represent a hypothetical cohort experiencing 2024 death rates throughout life, not future mortality projections.',
    'Does not apply to non-U.S. countries or intersex/undisclosed sex classifications.',
  ],
  isSyntheticOnly: false,
};

/**
 * Production Statistical Model Registry.
 * Contains only verified models with zero fabricated hazard coefficients.
 */
export const PRODUCTION_STATISTICAL_MODELS: StatisticalModelDefinition[] = [
  US_CDC_2024_PERIOD_BASELINE_MODEL,
];

/**
 * SYNTHETIC DEVELOPMENT-ONLY MODEL.
 * Used exclusively to test survival algebra, interactions, bootstrap uncertainty,
 * and counterfactual What-If math when `executionMode === 'development-synthetic'`.
 * Blocked from production longevity estimates.
 */
export const SYNTHETIC_DEV_MODEL_V1: StatisticalModelDefinition = {
  modelId: 'ltl-synthetic-cox-dev',
  version: '0.1.0-synthetic',
  name: 'Synthetic Proportional-Hazards Development Model (Non-Clinical)',
  developmentPopulation: 'SYNTHETIC mathematical fixture (non-empirical)',
  validationPopulation: 'Not empirically validated — unit test & sandbox verification only',
  supportedPopulation: {
    countryCodes: ['US'],
    regions: null,
    sexClassifications: ['male', 'female'],
    minAge: 18,
    maxAge: 95,
  },
  compatibleDatasetIds: ['synthetic-dev-us-male-v1', 'synthetic-dev-us-female-v1'],
  referenceCategories: {
    smoking_status: 'never_smoked',
    aerobic_activity_weekly_tier: '150_299_min',
    diet_quality_tier: 'generally_balanced',
    sleep_duration_tier: '7_9_hours',
    daily_sitting_tier: '4_6_hours',
    diabetes_status: 'no',
  },
  featureDefinitions: [
    {
      featureKey: 'smoking_status',
      sourceVariableName: 'smoking_status',
      description: 'Combustible tobacco smoking category',
      referenceCategory: 'never_smoked',
      allowedCategories: ['never_smoked', 'former_smoker', 'occasional_smoker', 'daily_smoker'],
      modifiable: true,
      whatIfSupported: true,
    },
    {
      featureKey: 'aerobic_activity_weekly_tier',
      sourceVariableName: 'aerobic_activity_weekly_tier',
      description: 'Weekly moderate-to-vigorous aerobic activity tier',
      referenceCategory: '150_299_min',
      allowedCategories: ['none', 'lt_60_min', '60_149_min', '150_299_min', '300_plus_min'],
      modifiable: true,
      whatIfSupported: true,
    },
    {
      featureKey: 'diet_quality_tier',
      sourceVariableName: 'diet_quality_tier',
      description: 'Overall dietary pattern quality',
      referenceCategory: 'generally_balanced',
      allowedCategories: [
        'primarily_whole_foods',
        'generally_balanced',
        'mixed_diet',
        'frequent_ultra_processed',
        'predominantly_processed',
      ],
      modifiable: true,
      whatIfSupported: true,
    },
    {
      featureKey: 'sleep_duration_tier',
      sourceVariableName: 'sleep_duration_tier',
      description: 'Typical nightly sleep duration',
      referenceCategory: '7_9_hours',
      allowedCategories: ['lt_5_hours', '5_5_9_hours', '6_6_9_hours', '7_9_hours', 'gt_9_hours'],
      modifiable: true,
      whatIfSupported: true,
    },
    {
      featureKey: 'daily_sitting_tier',
      sourceVariableName: 'daily_sitting_tier',
      description: 'Daily sedentary sitting duration',
      referenceCategory: '4_6_hours',
      allowedCategories: ['lt_4_hours', '4_6_hours', '6_8_hours', '8_10_hours', 'gt_10_hours'],
      modifiable: true,
      whatIfSupported: true,
    },
    {
      featureKey: 'diabetes_status',
      sourceVariableName: 'diabetes_status',
      description: 'Diagnosed diabetes or prediabetes status',
      referenceCategory: 'no',
      allowedCategories: ['no', 'prediabetes', 'type_2', 'type_1', 'gestational_past'],
      modifiable: false,
      whatIfSupported: false,
    },
  ],
  coefficients: [
    { featureKey: 'smoking_status', categoryOrLevel: 'former_smoker', logHazardRatio: 0.14, standardError: 0.04, label: 'Former combustible smoking (synthetic)' },
    { featureKey: 'smoking_status', categoryOrLevel: 'occasional_smoker', logHazardRatio: 0.28, standardError: 0.06, label: 'Occasional smoking (synthetic)' },
    { featureKey: 'smoking_status', categoryOrLevel: 'daily_smoker', logHazardRatio: 0.55, standardError: 0.07, label: 'Daily smoking (synthetic)' },
    { featureKey: 'aerobic_activity_weekly_tier', categoryOrLevel: 'none', logHazardRatio: 0.22, standardError: 0.05, label: 'No weekly aerobic activity (synthetic)' },
    { featureKey: 'aerobic_activity_weekly_tier', categoryOrLevel: 'lt_60_min', logHazardRatio: 0.11, standardError: 0.04, label: 'Under 60 min/week activity (synthetic)' },
    { featureKey: 'aerobic_activity_weekly_tier', categoryOrLevel: '60_149_min', logHazardRatio: 0.04, standardError: 0.03, label: '60–149 min/week activity (synthetic)' },
    { featureKey: 'aerobic_activity_weekly_tier', categoryOrLevel: '300_plus_min', logHazardRatio: -0.09, standardError: 0.04, label: '300+ min/week activity (synthetic)' },
    { featureKey: 'diet_quality_tier', categoryOrLevel: 'primarily_whole_foods', logHazardRatio: -0.06, standardError: 0.03, label: 'Primarily whole foods (synthetic)' },
    { featureKey: 'diet_quality_tier', categoryOrLevel: 'mixed_diet', logHazardRatio: 0.05, standardError: 0.03, label: 'Mixed diet (synthetic)' },
    { featureKey: 'diet_quality_tier', categoryOrLevel: 'frequent_ultra_processed', logHazardRatio: 0.14, standardError: 0.05, label: 'Frequent ultra-processed foods (synthetic)' },
    { featureKey: 'diet_quality_tier', categoryOrLevel: 'predominantly_processed', logHazardRatio: 0.19, standardError: 0.06, label: 'Predominantly processed foods (synthetic)' },
    { featureKey: 'sleep_duration_tier', categoryOrLevel: 'lt_5_hours', logHazardRatio: 0.16, standardError: 0.05, label: 'Sleep < 5 hours (synthetic)' },
    { featureKey: 'sleep_duration_tier', categoryOrLevel: '5_5_9_hours', logHazardRatio: 0.08, standardError: 0.04, label: 'Sleep 5–5.9 hours (synthetic)' },
    { featureKey: 'sleep_duration_tier', categoryOrLevel: '6_6_9_hours', logHazardRatio: 0.02, standardError: 0.03, label: 'Sleep 6–6.9 hours (synthetic)' },
    { featureKey: 'sleep_duration_tier', categoryOrLevel: 'gt_9_hours', logHazardRatio: 0.10, standardError: 0.05, label: 'Sleep > 9 hours (synthetic)' },
    { featureKey: 'daily_sitting_tier', categoryOrLevel: 'lt_4_hours', logHazardRatio: -0.04, standardError: 0.03, label: 'Sitting < 4 hours/day (synthetic)' },
    { featureKey: 'daily_sitting_tier', categoryOrLevel: '6_8_hours', logHazardRatio: 0.04, standardError: 0.03, label: 'Sitting 6–8 hours/day (synthetic)' },
    { featureKey: 'daily_sitting_tier', categoryOrLevel: '8_10_hours', logHazardRatio: 0.09, standardError: 0.04, label: 'Sitting 8–10 hours/day (synthetic)' },
    { featureKey: 'daily_sitting_tier', categoryOrLevel: 'gt_10_hours', logHazardRatio: 0.15, standardError: 0.05, label: 'Sitting > 10 hours/day (synthetic)' },
    { featureKey: 'diabetes_status', categoryOrLevel: 'prediabetes', logHazardRatio: 0.11, standardError: 0.04, label: 'Prediabetes (synthetic)' },
    { featureKey: 'diabetes_status', categoryOrLevel: 'type_2', logHazardRatio: 0.28, standardError: 0.06, label: 'Type 2 diabetes (synthetic)' },
    { featureKey: 'diabetes_status', categoryOrLevel: 'type_1', logHazardRatio: 0.34, standardError: 0.08, label: 'Type 1 diabetes (synthetic)' },
  ],
  interactions: [
    {
      interactionId: 'int_activity_sitting_overlap',
      featureA: { key: 'aerobic_activity_weekly_tier', level: '300_plus_min' },
      featureB: { key: 'daily_sitting_tier', level: '8_10_hours' },
      logHazardRatioDelta: -0.03,
      standardError: 0.02,
      description: 'Partial attenuation of prolonged sitting hazard under high aerobic volume (synthetic)',
    },
  ],
  ageDependentModifiers: [
    {
      featureKey: 'smoking_status',
      categoryOrLevel: 'daily_smoker',
      slopePerYearAboveReference: -0.004,
      referenceAge: 50,
    },
  ],
  missingDataStrategy: {
    undisclosedPolicy: 'explicit-missing-category-never-negative',
    maxMissingCriticalRatio: 0.5,
    uncertaintyPenaltyPerMissingOptional: 0.04,
  },
  validationResults: {
    cStatistic: null,
    calibrationSlope: null,
    notes: 'SYNTHETIC DEVELOPMENT FIXTURE — Not empirically validated against cohort mortality outcomes.',
  },
  calibrationInfo: 'Uncalibrated synthetic mathematical fixture for software verification only.',
  sourceDocumentation: [
    {
      title: 'Left to Live Synthetic Mathematical Verification Fixture',
      organization: 'Internal Software Verification',
      url: 'https://example.invalid/synthetic-model-docs',
      publishedYear: 2026,
    },
  ],
  modelLimitations: [
    'SYNTHETIC — DEVELOPMENT ONLY: Coefficients are purely synthetic mathematical fixtures and carry zero medical or epidemiological validity.',
    'Blocked from production longevity calculations.',
  ],
  isSyntheticOnly: true,
};

export function checkModelDatasetCompatibility(
  model: StatisticalModelDefinition,
  dataset: MortalityDataset
): CompatibilityCheckResult {
  const reasons: string[] = [];

  if (model.isSyntheticOnly !== dataset.isSynthetic) {
    reasons.push(
      'Synthetic status mismatch: synthetic models may only pair with synthetic datasets, and production models require production-eligible datasets.'
    );
  }

  if (!model.compatibleDatasetIds.includes(dataset.datasetId)) {
    reasons.push(
      `Model ${model.modelId}@${model.version} does not declare compatibility with dataset ${dataset.datasetId}.`
    );
  }

  if (!model.supportedPopulation.countryCodes.includes(dataset.countryCode)) {
    reasons.push(
      `Dataset country ${dataset.countryCode} is outside model supported countries (${model.supportedPopulation.countryCodes.join(', ')}).`
    );
  }

  if (!model.supportedPopulation.sexClassifications.includes(dataset.sexClassification)) {
    reasons.push(
      `Dataset sex classification ${dataset.sexClassification} is not supported by model ${model.modelId}.`
    );
  }

  if (
    dataset.ageRange.minAge > model.supportedPopulation.minAge ||
    dataset.ageRange.maxAge < model.supportedPopulation.maxAge
  ) {
    // Allow overlap check: dataset must cover at least up to model min/max or overlap meaningfully
    if (dataset.ageRange.maxAge < model.supportedPopulation.minAge) {
      reasons.push('Mortality dataset age range does not cover model minimum age.');
    }
  }

  return {
    compatible: reasons.length === 0,
    reasons,
  };
}

export function listStatisticalModels(options?: {
  includeSynthetic?: boolean;
  extraModels?: StatisticalModelDefinition[];
}): StatisticalModelDefinition[] {
  const base = options?.includeSynthetic
    ? [...PRODUCTION_STATISTICAL_MODELS, SYNTHETIC_DEV_MODEL_V1]
    : [...PRODUCTION_STATISTICAL_MODELS];
  const extras = options?.extraModels ?? [];
  return [...base, ...extras].filter((m) =>
    options?.includeSynthetic ? true : !m.isSyntheticOnly
  );
}

export function selectCompatibleModelForDataset(params: {
  dataset: MortalityDataset;
  ageYears: number;
  includeSynthetic: boolean;
  extraModels?: StatisticalModelDefinition[];
}): {
  model: StatisticalModelDefinition | null;
  compatibilityErrors: string[];
} {
  const candidates = listStatisticalModels({
    includeSynthetic: params.includeSynthetic,
    extraModels: params.extraModels,
  });

  if (candidates.length === 0) {
    return {
      model: null,
      compatibilityErrors: ['No validated statistical models are currently registered for this environment.'],
    };
  }

  const allErrors: string[] = [];
  for (const candidate of candidates) {
    const compat = checkModelDatasetCompatibility(candidate, params.dataset);
    if (!compat.compatible) {
      allErrors.push(...compat.reasons);
      continue;
    }
    if (
      params.ageYears < candidate.supportedPopulation.minAge ||
      params.ageYears > candidate.supportedPopulation.maxAge
    ) {
      allErrors.push(
        `Age ${params.ageYears} is outside supported range (${candidate.supportedPopulation.minAge}–${candidate.supportedPopulation.maxAge}) for model ${candidate.modelId}@${candidate.version}.`
      );
      continue;
    }
    return { model: candidate, compatibilityErrors: [] };
  }

  return { model: null, compatibilityErrors: allErrors };
}
