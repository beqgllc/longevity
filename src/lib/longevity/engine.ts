import { assessModelDataSuitability } from './confidence.ts';
import { findMatchingMortalityDataset } from './datasets/registry.ts';
import { extractBaselineDemographics, extractModelFeatures } from './features.ts';
import { selectCompatibleModelForDataset } from './models/registry.ts';
import { buildRiskBreakdown } from './risk-breakdown.ts';
import { computeSurvivalCurve } from './survival.ts';
import type {
  EngineExecutionMode,
  LongevityCalculationResult,
  MortalityDataset,
  NormalizedAssessmentPayload,
  StatisticalModelDefinition,
} from './types.ts';
import { computeUncertaintyIntervals } from './uncertainty.ts';
import { validateMortalityDataset, validateStatisticalModel } from './validation.ts';

export interface CalculateLongevityOptions {
  executionMode?: EngineExecutionMode;
  extraDatasets?: MortalityDataset[];
  extraModels?: StatisticalModelDefinition[];
  bootstrapIterations?: number;
}

const DEFAULT_DISCLOSURES = {
  populationEstimateNotice:
    'This output is a population-based statistical expectation derived from group life tables and multivariable hazard models—not an individual medical prognosis or lifespan prediction.',
  causalAttributionNotice:
    'Modeled factor contributions reflect statistical associations adjusted for model interactions and must not be interpreted as independent causal guarantees.',
};

export function calculateLongevityEstimate(
  payload: NormalizedAssessmentPayload,
  options: CalculateLongevityOptions = {}
): LongevityCalculationResult {
  const executionMode: EngineExecutionMode = options.executionMode ?? 'production';
  const includeSynthetic = executionMode === 'development-synthetic';

  const baselineDemographics = extractBaselineDemographics(payload);

  if (baselineDemographics.criticalMissingReasons.length > 0) {
    return {
      status: 'insufficient-data',
      executionMode,
      isSyntheticResult: false,
      syntheticWarningBanner: null,
      statusReason: baselineDemographics.criticalMissingReasons.join(' '),
      requestedPopulation: {
        ageYears: baselineDemographics.ageYears,
        sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
        countryCode: baselineDemographics.countryCode,
        region: baselineDemographics.region,
      },
      modelMetadata: null,
      datasetMetadata: null,
      estimates: null,
      disclosures: DEFAULT_DISCLOSURES,
    };
  }

  // Explicit check: never silently classify intersex / not_sure / prefer_not_to_disclose as male or female
  if (
    baselineDemographics.sexAssignedAtBirth !== 'male' &&
    baselineDemographics.sexAssignedAtBirth !== 'female'
  ) {
    return {
      status: 'unsupported-population',
      executionMode,
      isSyntheticResult: false,
      syntheticWarningBanner: null,
      statusReason:
        'No validated actuarial mortality table is registered for intersex or undisclosed sex classifications, and Left to Live never silently reclassifies them as male or female.',
      requestedPopulation: {
        ageYears: baselineDemographics.ageYears,
        sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
        countryCode: baselineDemographics.countryCode,
        region: baselineDemographics.region,
      },
      modelMetadata: null,
      datasetMetadata: null,
      estimates: null,
      disclosures: DEFAULT_DISCLOSURES,
    };
  }

  const dataset = findMatchingMortalityDataset({
    countryCode: baselineDemographics.countryCode,
    region: baselineDemographics.region,
    sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
    ageYears: baselineDemographics.ageYears,
    includeSynthetic,
    extraDatasets: options.extraDatasets,
  });

  if (!dataset) {
    return {
      status:
        executionMode === 'production' &&
        (options.extraDatasets?.length ?? 0) === 0
          ? 'unavailable-model'
          : 'unsupported-population',
      executionMode,
      isSyntheticResult: false,
      syntheticWarningBanner: null,
      statusReason:
        executionMode === 'production'
          ? `No validated production mortality dataset is registered for ${baselineDemographics.countryCode} (${baselineDemographics.sexAssignedAtBirth}, age ${baselineDemographics.ageYears}). Synthetic fixtures are strictly blocked in production mode.`
          : `No compatible mortality dataset covers ${baselineDemographics.countryCode} (${baselineDemographics.sexAssignedAtBirth}, age ${baselineDemographics.ageYears}).`,
      requestedPopulation: {
        ageYears: baselineDemographics.ageYears,
        sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
        countryCode: baselineDemographics.countryCode,
        region: baselineDemographics.region,
      },
      modelMetadata: null,
      datasetMetadata: null,
      estimates: null,
      disclosures: DEFAULT_DISCLOSURES,
    };
  }

  const datasetCheck = validateMortalityDataset(dataset, executionMode);
  if (!datasetCheck.valid) {
    return {
      status: 'invalid-model',
      executionMode,
      isSyntheticResult: dataset.isSynthetic,
      syntheticWarningBanner: dataset.syntheticBanner ?? null,
      statusReason: datasetCheck.errors.join(' '),
      requestedPopulation: {
        ageYears: baselineDemographics.ageYears,
        sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
        countryCode: baselineDemographics.countryCode,
        region: baselineDemographics.region,
      },
      modelMetadata: null,
      datasetMetadata: null,
      estimates: null,
      disclosures: DEFAULT_DISCLOSURES,
    };
  }

  const { model, compatibilityErrors } = selectCompatibleModelForDataset({
    dataset,
    ageYears: baselineDemographics.ageYears!,
    includeSynthetic,
    extraModels: options.extraModels,
  });

  if (!model) {
    return {
      status: 'unavailable-model',
      executionMode,
      isSyntheticResult: dataset.isSynthetic,
      syntheticWarningBanner: dataset.syntheticBanner ?? null,
      statusReason:
        compatibilityErrors.join(' ') ||
        'No compatible validated statistical model was found for the selected mortality dataset.',
      requestedPopulation: {
        ageYears: baselineDemographics.ageYears,
        sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
        countryCode: baselineDemographics.countryCode,
        region: baselineDemographics.region,
      },
      modelMetadata: null,
      datasetMetadata: {
        datasetId: dataset.datasetId,
        datasetVersion: dataset.datasetVersion,
        effectiveDate: dataset.effectiveDate,
        publicationYear: dataset.publicationYear,
        sourceOrganization: dataset.sourceOrganization,
        sourceUrl: dataset.sourceUrl,
        countryCode: dataset.countryCode,
        countryName: dataset.countryName,
        region: dataset.region,
        sexClassification: dataset.sexClassification,
        dataLimitations: dataset.dataLimitations,
        isSynthetic: dataset.isSynthetic,
      },
      estimates: null,
      disclosures: DEFAULT_DISCLOSURES,
    };
  }

  const modelCheck = validateStatisticalModel(model, executionMode);
  if (!modelCheck.valid) {
    return {
      status: 'invalid-model',
      executionMode,
      isSyntheticResult: model.isSyntheticOnly || dataset.isSynthetic,
      syntheticWarningBanner: dataset.syntheticBanner ?? null,
      statusReason: modelCheck.errors.join(' '),
      requestedPopulation: {
        ageYears: baselineDemographics.ageYears,
        sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
        countryCode: baselineDemographics.countryCode,
        region: baselineDemographics.region,
      },
      modelMetadata: null,
      datasetMetadata: null,
      estimates: null,
      disclosures: DEFAULT_DISCLOSURES,
    };
  }

  const extracted = extractModelFeatures(payload, model);
  const currentAge = baselineDemographics.ageYears!;

  const survival = computeSurvivalCurve({
    currentAge,
    dataset,
    features: extracted.features,
    model,
  });

  const uncertainty = computeUncertaintyIntervals({
    currentAge,
    dataset,
    extracted,
    model,
    pointSurvivalCurve: survival.curve,
    bootstrapIterations: options.bootstrapIterations ?? 80,
  });

  const suitability = assessModelDataSuitability({
    payload,
    extracted,
    model,
  });

  const riskBreakdown = buildRiskBreakdown({
    extracted,
    model,
  });

  const isSyntheticResult = model.isSyntheticOnly || dataset.isSynthetic;

  return {
    status: 'calculated',
    executionMode,
    isSyntheticResult,
    syntheticWarningBanner: isSyntheticResult
      ? dataset.syntheticBanner ??
        'SYNTHETIC — DEVELOPMENT ONLY: Mathematical demonstration only. Not a validated longevity estimate.'
      : null,
    statusReason: 'Calculation completed deterministically.',
    requestedPopulation: {
      ageYears: currentAge,
      sexAssignedAtBirth: baselineDemographics.sexAssignedAtBirth,
      countryCode: baselineDemographics.countryCode,
      region: baselineDemographics.region,
    },
    modelMetadata: {
      modelId: model.modelId,
      version: model.version,
      name: model.name,
      developmentPopulation: model.developmentPopulation,
      validationPopulation: model.validationPopulation,
      calibrationInfo: model.calibrationInfo,
      limitations: model.modelLimitations,
      sourceDocumentation: model.sourceDocumentation,
    },
    datasetMetadata: {
      datasetId: dataset.datasetId,
      datasetVersion: dataset.datasetVersion,
      effectiveDate: dataset.effectiveDate,
      publicationYear: dataset.publicationYear,
      sourceOrganization: dataset.sourceOrganization,
      sourceUrl: dataset.sourceUrl,
      countryCode: dataset.countryCode,
      countryName: dataset.countryName,
      region: dataset.region,
      sexClassification: dataset.sexClassification,
      dataLimitations: dataset.dataLimitations,
      isSynthetic: dataset.isSynthetic,
    },
    estimates: {
      estimatedRemainingYears: survival.estimatedRemainingYears,
      expectedAgeAtDeath: Number((currentAge + survival.estimatedRemainingYears).toFixed(2)),
      baselineRemainingYears: survival.baselineRemainingYears,
      baselineExpectedAgeAtDeath: Number(
        (currentAge + survival.baselineRemainingYears).toFixed(2)
      ),
      combinedHazardRatioAtBaselineAge: survival.baselineAgeHazardRatio,
      survivalCurve: survival.curve,
      uncertainty,
      suitability,
      riskBreakdown,
    },
    disclosures: DEFAULT_DISCLOSURES,
  };
}
