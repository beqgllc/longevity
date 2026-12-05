import type {
  ExtractedFeatureRecord,
  FeatureExtractionOutput,
  NormalizedAssessmentPayload,
  StatisticalModelDefinition,
} from './types.ts';

export function extractBaselineDemographics(payload: NormalizedAssessmentPayload): {
  ageYears: number | null;
  sexAssignedAtBirth: string | null;
  countryCode: string | null;
  region: string | null;
  criticalMissingReasons: string[];
} {
  const criticalMissingReasons: string[] = [];

  const ageAns = payload.answersByQuestionId['q01_age'];
  const ageYears =
    ageAns &&
    ageAns.status === 'answered' &&
    typeof ageAns.normalizedValue === 'number' &&
    Number.isFinite(ageAns.normalizedValue)
      ? Math.floor(ageAns.normalizedValue)
      : null;

  if (ageYears === null) {
    criticalMissingReasons.push('Current chronological age (Question 1) is required.');
  }

  const sexAns = payload.answersByQuestionId['q02_sex_assigned_at_birth'];
  const sexAssignedAtBirth =
    sexAns && typeof sexAns.normalizedValue === 'string'
      ? sexAns.normalizedValue
      : null;

  if (!sexAssignedAtBirth) {
    criticalMissingReasons.push('Sex assigned at birth selection (Question 2) is required.');
  }

  const countryAns = payload.answersByQuestionId['q03_country_residence'];
  let countryCode: string | null = null;
  let region: string | null = null;

  if (
    countryAns &&
    countryAns.status === 'answered' &&
    countryAns.normalizedValue &&
    typeof countryAns.normalizedValue === 'object' &&
    !Array.isArray(countryAns.normalizedValue) &&
    'countryCode' in countryAns.normalizedValue
  ) {
    countryCode = countryAns.normalizedValue.countryCode;
    region = countryAns.normalizedValue.region;
  } else {
    criticalMissingReasons.push('Country of residence (Question 3) is required.');
  }

  return {
    ageYears,
    sexAssignedAtBirth,
    countryCode,
    region,
    criticalMissingReasons,
  };
}

/**
 * Documented Missing-Data Strategy:
 * - Never converts 'prefer_not_to_disclose', 'not_sure', or skipped answers into negative disease history.
 * - Counts undisclosed/missing fields explicitly so confidence & uncertainty reflect reduced information.
 */
export function extractModelFeatures(
  payload: NormalizedAssessmentPayload,
  model: StatisticalModelDefinition
): FeatureExtractionOutput {
  const baseline = extractBaselineDemographics(payload);
  const answersList = Object.values(payload.answersByQuestionId);

  let missingOptionalCount = 0;
  let undisclosedSensitiveCount = 0;

  for (const ans of answersList) {
    if (ans.status === 'skipped') missingOptionalCount += 1;
    if (ans.status === 'prefer_not_to_disclose' || ans.status === 'not_sure') {
      undisclosedSensitiveCount += 1;
    }
  }

  const features: ExtractedFeatureRecord[] = model.featureDefinitions.map((def) => {
    const matched = answersList.find((a) => a.variableName === def.sourceVariableName);
    if (!matched) {
      return {
        featureKey: def.featureKey,
        sourceVariableName: def.sourceVariableName,
        resolvedCategory: null,
        status: 'missing',
        modifiable: def.modifiable,
        whatIfSupported: def.whatIfSupported,
      };
    }

    if (matched.status === 'prefer_not_to_disclose') {
      return {
        featureKey: def.featureKey,
        sourceVariableName: def.sourceVariableName,
        resolvedCategory: null,
        status: 'undisclosed',
        modifiable: def.modifiable,
        whatIfSupported: def.whatIfSupported,
      };
    }

    if (matched.status === 'not_sure') {
      return {
        featureKey: def.featureKey,
        sourceVariableName: def.sourceVariableName,
        resolvedCategory: null,
        status: 'not_sure',
        modifiable: def.modifiable,
        whatIfSupported: def.whatIfSupported,
      };
    }

    if (matched.status === 'skipped' || matched.normalizedValue === null) {
      return {
        featureKey: def.featureKey,
        sourceVariableName: def.sourceVariableName,
        resolvedCategory: null,
        status: 'missing',
        modifiable: def.modifiable,
        whatIfSupported: def.whatIfSupported,
      };
    }

    const rawCat =
      typeof matched.normalizedValue === 'string'
        ? matched.normalizedValue
        : Array.isArray(matched.normalizedValue)
        ? matched.normalizedValue[0] ?? null
        : null;

    return {
      featureKey: def.featureKey,
      sourceVariableName: def.sourceVariableName,
      resolvedCategory: rawCat,
      status: rawCat ? 'present' : 'missing',
      modifiable: def.modifiable,
      whatIfSupported: def.whatIfSupported,
    };
  });

  return {
    ...baseline,
    features,
    missingOptionalCount,
    undisclosedSensitiveCount,
  };
}
