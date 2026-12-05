import type {
  FeatureExtractionOutput,
  NormalizedAssessmentPayload,
  StatisticalModelDefinition,
  SuitabilityAssessment,
} from './types.ts';

export function assessModelDataSuitability(params: {
  payload: NormalizedAssessmentPayload;
  extracted: FeatureExtractionOutput;
  model: StatisticalModelDefinition;
  totalPrimaryQuestions?: number;
}): SuitabilityAssessment {
  const { payload, extracted, model, totalPrimaryQuestions = 25 } = params;

  const answers = Object.values(payload.answersByQuestionId);
  const answeredCount = answers.filter((a) => a.status === 'answered').length;
  const undisclosedOrNotSureCount = answers.filter(
    (a) => a.status === 'prefer_not_to_disclose' || a.status === 'not_sure'
  ).length;

  const completenessRatio = Number(
    Math.min(1, answeredCount / totalPrimaryQuestions).toFixed(2)
  );

  const missingModelFeatures = extracted.features.filter(
    (f) => f.status !== 'present'
  );

  const missingDataEffects: string[] = [];
  if (missingModelFeatures.length > 0) {
    missingDataEffects.push(
      `${missingModelFeatures.length} modeled predictor(s) are missing, undisclosed, or marked "Not sure" and are treated explicitly as unknown rather than disease-free.`
    );
  }
  if (undisclosedOrNotSureCount > 0) {
    missingDataEffects.push(
      `${undisclosedOrNotSureCount} response(s) marked "Prefer not to disclose" or "Not sure" widen the statistical uncertainty interval.`
    );
  }
  if (missingDataEffects.length === 0) {
    missingDataEffects.push(
      'All modeled predictors were provided; residual uncertainty reflects population-level variance and parameter estimation error.'
    );
  }

  let suitabilityLevel: SuitabilityAssessment['suitabilityLevel'] = 'high';
  if (completenessRatio < 0.65 || missingModelFeatures.length >= 3) {
    suitabilityLevel = 'limited';
  } else if (completenessRatio < 0.85 || missingModelFeatures.length >= 1) {
    suitabilityLevel = 'moderate';
  }

  return {
    suitabilityLevel,
    completenessRatio,
    answeredCount,
    totalPrimaryCount: totalPrimaryQuestions,
    undisclosedOrNotSureCount,
    explanation: `Suitability reflects input completeness (${answeredCount} of ${totalPrimaryQuestions} questions answered) and alignment between your demographic stratum and ${model.modelId}@${model.version}. It is a data-quality indicator, not the probability that an individual lifespan prediction is correct.`,
    missingDataEffects,
  };
}
