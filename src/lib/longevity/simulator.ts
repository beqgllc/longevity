import { calculateLongevityEstimate, type CalculateLongevityOptions } from './engine.ts';
import type {
  NormalizedAssessmentPayload,
  WhatIfScenarioChange,
  WhatIfSimulationResult,
} from './types.ts';

/**
 * Only explicitly supported, non-medical-treatment lifestyle scenarios are allowed in the What-If simulator.
 */
const ALLOWED_WHAT_IF_VARIABLES: Record<
  WhatIfScenarioChange['questionId'],
  { variableName: string; allowedValues: string[] }
> = {
  q12_smoking_status: {
    variableName: 'smoking_status',
    allowedValues: ['never_smoked', 'former_smoker', 'occasional_smoker', 'daily_smoker'],
  },
  q15_physical_activity: {
    variableName: 'aerobic_activity_weekly_tier',
    allowedValues: ['none', 'lt_60_min', '60_149_min', '150_299_min', '300_plus_min'],
  },
  q18_eating_habits: {
    variableName: 'diet_quality_tier',
    allowedValues: [
      'primarily_whole_foods',
      'generally_balanced',
      'mixed_diet',
      'frequent_ultra_processed',
      'predominantly_processed',
    ],
  },
  q20_sleep_duration: {
    variableName: 'sleep_duration_tier',
    allowedValues: ['lt_5_hours', '5_5_9_hours', '6_6_9_hours', '7_9_hours', 'gt_9_hours'],
  },
  q17_sitting_time: {
    variableName: 'daily_sitting_tier',
    allowedValues: ['lt_4_hours', '4_6_hours', '6_8_hours', '8_10_hours', 'gt_10_hours'],
  },
};

export function runWhatIfSimulation(
  originalPayload: NormalizedAssessmentPayload,
  requestedChanges: WhatIfScenarioChange[],
  options: CalculateLongevityOptions
): WhatIfSimulationResult {
  // 1. Preserve original assessment immutably and compute baseline using the exact same model
  const baselineResult = calculateLongevityEstimate(originalPayload, options);

  // 2. Clone a separate hypothetical answer map
  const clonedAnswers: NormalizedAssessmentPayload['answersByQuestionId'] = {};
  for (const [key, val] of Object.entries(originalPayload.answersByQuestionId)) {
    clonedAnswers[key] = { ...val };
  }

  const appliedChanges: WhatIfSimulationResult['appliedChanges'] = [];
  const rejectedUnsupportedChanges: string[] = [];

  for (const change of requestedChanges) {
    const spec = ALLOWED_WHAT_IF_VARIABLES[change.questionId];
    if (!spec) {
      rejectedUnsupportedChanges.push(
        `Unsupported or medical-treatment scenario rejected for ${change.questionId}.`
      );
      continue;
    }

    if (!spec.allowedValues.includes(change.newValue)) {
      rejectedUnsupportedChanges.push(
        `Unsupported scenario value "${change.newValue}" for ${change.questionId}.`
      );
      continue;
    }

    const existing = clonedAnswers[change.questionId];
    const fromValue =
      existing && typeof existing.normalizedValue === 'string'
        ? existing.normalizedValue
        : existing?.status ?? 'missing';

    clonedAnswers[change.questionId] = {
      questionId: change.questionId,
      variableName: spec.variableName,
      status: 'answered',
      normalizedValue: change.newValue,
    };

    appliedChanges.push({
      questionId: change.questionId,
      variableName: spec.variableName,
      fromValue: String(fromValue),
      toValue: change.newValue,
      label: change.label,
    });
  }

  const hypotheticalPayload: NormalizedAssessmentPayload = {
    assessmentId: `${originalPayload.assessmentId}-whatif`,
    submittedAtIso: originalPayload.submittedAtIso,
    locale: originalPayload.locale,
    answersByQuestionId: clonedAnswers,
  };

  // 3. Recalculate the entire survival curve using the exact same statistical engine
  const hypotheticalResult = calculateLongevityEstimate(hypotheticalPayload, options);

  return {
    baselineResult,
    hypotheticalResult,
    appliedChanges,
    rejectedUnsupportedChanges,
    modelAssumptionsNotice:
      'Hypothetical simulations replace selected lifestyle variables and re-run the entire multivariable survival curve under the assumption that other baseline factors remain unchanged.',
    noGuaranteeNotice:
      'Hypothetical lifestyle changes reflect statistical differences across population groups in the model and never guarantee additional years of individual life.',
  };
}
