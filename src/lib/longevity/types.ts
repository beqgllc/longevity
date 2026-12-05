import type { NormalizedAnswerValue } from '../../data/questionnaire.ts';

export type EngineExecutionMode = 'production' | 'development-synthetic';

export type LongevityCalculationStatus =
  | 'calculated'
  | 'unsupported-population'
  | 'unavailable-model'
  | 'insufficient-data'
  | 'invalid-model';

export interface MortalityDataset {
  datasetId: string;
  datasetVersion: string;
  effectiveDate: string;
  publicationYear: number;
  sourceOrganization: string;
  sourceUrl: string;
  countryCode: string;
  countryName: string;
  region: string | null;
  sexClassification: 'male' | 'female' | 'total';
  ageRange: {
    minAge: number;
    maxAge: number;
  };
  /** Annual conditional probability of death q_x indexed by integer age x */
  annualMortalityProbabilities: Record<number, number>;
  /** Exact remaining person-years per survivor at the open-ended closing age (L_omega / l_omega) */
  openEndedIntervalYears?: number;
  /** Optional annual baseline standard error for population mortality uncertainty */
  annualMortalityStandardErrors?: Record<number, number>;
  dataLimitations: string[];
  isSynthetic: boolean;
  environmentRestriction: 'development-only' | 'production-eligible';
  syntheticBanner?: string;
}

export interface FeatureDefinition {
  featureKey: string;
  sourceVariableName: string;
  description: string;
  referenceCategory: string;
  allowedCategories?: string[];
  modifiable: boolean;
  whatIfSupported: boolean;
}

export interface ModelCoefficient {
  featureKey: string;
  categoryOrLevel: string;
  logHazardRatio: number;
  standardError: number;
  label: string;
}

export interface ModelInteractionTerm {
  interactionId: string;
  featureA: { key: string; level: string };
  featureB: { key: string; level: string };
  logHazardRatioDelta: number;
  standardError: number;
  description: string;
}

export interface AgeDependentModifier {
  featureKey: string;
  categoryOrLevel: string;
  /** Additional log-HR adjustment per year above referenceAge */
  slopePerYearAboveReference: number;
  referenceAge: number;
}

export interface CompetingRiskAdjustment {
  riskGroup: string;
  /** Proportion of baseline q_x attributable to competing cause group, or adjustment multiplier */
  baselineShare: number;
  description: string;
}

export interface StatisticalModelDefinition {
  modelId: string;
  version: string;
  name: string;
  developmentPopulation: string;
  validationPopulation: string;
  supportedPopulation: {
    countryCodes: string[];
    regions: string[] | null;
    sexClassifications: ('male' | 'female' | 'total')[];
    minAge: number;
    maxAge: number;
  };
  compatibleDatasetIds: string[];
  referenceCategories: Record<string, string>;
  featureDefinitions: FeatureDefinition[];
  coefficients: ModelCoefficient[];
  interactions: ModelInteractionTerm[];
  ageDependentModifiers?: AgeDependentModifier[];
  competingRisks?: CompetingRiskAdjustment[];
  missingDataStrategy: {
    undisclosedPolicy: 'explicit-missing-category-never-negative';
    maxMissingCriticalRatio: number;
    uncertaintyPenaltyPerMissingOptional: number;
  };
  validationResults: {
    cStatistic?: number | null;
    calibrationSlope?: number | null;
    notes: string;
  };
  calibrationInfo: string;
  sourceDocumentation: {
    title: string;
    organization: string;
    url: string;
    publishedYear: number;
  }[];
  modelLimitations: string[];
  isSyntheticOnly: boolean;
}

export interface NormalizedAssessmentPayload {
  assessmentId: string;
  submittedAtIso: string;
  locale: string;
  answersByQuestionId: Record<string, NormalizedAnswerValue>;
}

export interface ExtractedFeatureRecord {
  featureKey: string;
  sourceVariableName: string;
  resolvedCategory: string | null;
  status: 'present' | 'missing' | 'undisclosed' | 'not_sure';
  modifiable: boolean;
  whatIfSupported: boolean;
}

export interface FeatureExtractionOutput {
  ageYears: number | null;
  sexAssignedAtBirth: string | null;
  countryCode: string | null;
  region: string | null;
  features: ExtractedFeatureRecord[];
  missingOptionalCount: number;
  undisclosedSensitiveCount: number;
  criticalMissingReasons: string[];
}

export interface SurvivalCurvePoint {
  age: number;
  yearsFromBaseline: number;
  baselineQx: number;
  adjustedQx: number;
  cumulativeSurvival: number;
  baselineCumulativeSurvival: number;
}

export interface SurvivalCurveUncertaintyPoint {
  age: number;
  lowerSurvival: number;
  upperSurvival: number;
  lowerQx: number;
  upperQx: number;
}

export interface UncertaintyBreakdown {
  method: 'seeded-parametric-bootstrap';
  bootstrapIterations: number;
  remainingYearsInterval90: {
    lower: number;
    upper: number;
  };
  expectedAgeInterval90: {
    lower: number;
    upper: number;
  };
  survivalCurveInterval90?: SurvivalCurveUncertaintyPoint[];
  /** Distinguishes sources of uncertainty explicitly */
  components: {
    modelParameterSpreadYears: number;
    populationMortalitySpreadYears: number;
    individualOutcomeInterquartileYears: {
      p25RemainingYears: number;
      p50RemainingYears: number;
      p75RemainingYears: number;
    };
  };
  explanation: string;
}

export interface SuitabilityAssessment {
  suitabilityLevel: 'high' | 'moderate' | 'limited';
  completenessRatio: number;
  answeredCount: number;
  totalPrimaryCount: number;
  undisclosedOrNotSureCount: number;
  /** Explicitly never presented as "probability individual prediction is correct" */
  explanation: string;
  missingDataEffects: string[];
}

export interface RiskFactorContribution {
  factorKey: string;
  label: string;
  appliedHazardRatio: number;
  logHazardContribution: number;
  direction: 'elevated-risk' | 'protective' | 'reference' | 'undisclosed';
  includesInteractionTerms: boolean;
  modifiable: boolean;
  explanation: string;
}

export interface LongevityCalculationResult {
  status: LongevityCalculationStatus;
  executionMode: EngineExecutionMode;
  isSyntheticResult: boolean;
  syntheticWarningBanner: string | null;
  statusReason: string;
  requestedPopulation: {
    ageYears: number | null;
    sexAssignedAtBirth: string | null;
    countryCode: string | null;
    region: string | null;
  };
  modelMetadata: {
    modelId: string;
    version: string;
    name: string;
    developmentPopulation: string;
    validationPopulation: string;
    calibrationInfo: string;
    limitations: string[];
    sourceDocumentation: StatisticalModelDefinition['sourceDocumentation'];
  } | null;
  datasetMetadata: {
    datasetId: string;
    datasetVersion: string;
    effectiveDate: string;
    publicationYear: number;
    sourceOrganization: string;
    sourceUrl: string;
    countryCode: string;
    countryName: string;
    region: string | null;
    sexClassification: string;
    dataLimitations: string[];
    isSynthetic: boolean;
  } | null;
  estimates: {
    estimatedRemainingYears: number;
    expectedAgeAtDeath: number;
    baselineRemainingYears: number;
    baselineExpectedAgeAtDeath: number;
    combinedHazardRatioAtBaselineAge: number;
    survivalCurve: SurvivalCurvePoint[];
    uncertainty: UncertaintyBreakdown;
    suitability: SuitabilityAssessment;
    riskBreakdown: RiskFactorContribution[];
  } | null;
  disclosures: {
    populationEstimateNotice: string;
    causalAttributionNotice: string;
  };
}

export interface CompatibilityCheckResult {
  compatible: boolean;
  reasons: string[];
}

export interface WhatIfScenarioChange {
  questionId: 'q12_smoking_status' | 'q15_physical_activity' | 'q18_eating_habits' | 'q20_sleep_duration' | 'q17_sitting_time';
  newValue: string;
  label: string;
}

export interface WhatIfSimulationResult {
  baselineResult: LongevityCalculationResult;
  hypotheticalResult: LongevityCalculationResult;
  appliedChanges: {
    questionId: string;
    variableName: string;
    fromValue: string;
    toValue: string;
    label: string;
  }[];
  rejectedUnsupportedChanges: string[];
  modelAssumptionsNotice: string;
  noGuaranteeNotice: string;
}
