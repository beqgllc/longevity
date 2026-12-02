import {
  CONDITIONAL_FOLLOW_UPS,
  PRIMARY_QUESTIONS,
  type NormalizedAnswerValue,
  type RawQuestionValue,
} from '../data/questionnaire';
import { calculateLongevityEstimate } from '../lib/longevity/engine';
import { runWhatIfSimulation } from '../lib/longevity/simulator';
import type {
  EngineExecutionMode,
  LongevityCalculationResult,
  NormalizedAssessmentPayload,
  WhatIfScenarioChange,
  WhatIfSimulationResult,
} from '../lib/longevity/types';
import type { SupportedLanguage } from '../types/foundation';

export interface AssessmentSubmissionOutput {
  normalizedPayload: NormalizedAssessmentPayload;
  calculationResult: LongevityCalculationResult;
}

export function normalizeQuestionnaireSubmission(params: {
  answers: Record<string, RawQuestionValue>;
  skippedQuestions: Record<string, boolean>;
  followUpAnswers: Record<string, RawQuestionValue>;
  locale: SupportedLanguage;
}): NormalizedAssessmentPayload {
  const { answers, skippedQuestions, followUpAnswers, locale } = params;
  const answersByQuestionId: Record<string, NormalizedAnswerValue> = {};

  for (const question of PRIMARY_QUESTIONS) {
    const raw = answers[question.id] ?? null;
    const isSkipped = Boolean(skippedQuestions[question.id]);

    // Collect only active triggered follow-up fields for this question
    const activeFollowUpData: Record<string, RawQuestionValue> = {};
    const triggeredGroups = CONDITIONAL_FOLLOW_UPS.filter(
      (g) => g.parentQuestionId === question.id && !isSkipped && g.trigger(raw)
    );

    for (const group of triggeredGroups) {
      for (const field of group.fields) {
        const shouldShow = field.shouldShow
          ? field.shouldShow(raw, followUpAnswers)
          : true;
        if (shouldShow && followUpAnswers[field.id] !== undefined && followUpAnswers[field.id] !== '') {
          activeFollowUpData[field.statisticalVariableMapping.variableName] =
            followUpAnswers[field.id];
        }
      }
    }

    answersByQuestionId[question.id] = question.normalizeAnswer(
      raw,
      isSkipped,
      Object.keys(activeFollowUpData).length > 0 ? activeFollowUpData : undefined
    );
  }

  return {
    assessmentId:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `ltl-${Date.now()}`,
    submittedAtIso: new Date().toISOString(),
    locale,
    answersByQuestionId,
  };
}

/**
 * Dedicated Assessment Submission Service.
 * Strictly invokes the decoupled longevity engine (never runs mortality math in UI).
 * Production submissions always use `executionMode: 'production'`.
 */
export function submitNormalizedAssessment(
  normalizedPayload: NormalizedAssessmentPayload,
  executionMode: EngineExecutionMode = 'production'
): AssessmentSubmissionOutput {
  const calculationResult = calculateLongevityEstimate(normalizedPayload, {
    executionMode,
  });

  return {
    normalizedPayload,
    calculationResult,
  };
}

export function runAssessmentWhatIfSimulation(
  normalizedPayload: NormalizedAssessmentPayload,
  changes: WhatIfScenarioChange[],
  executionMode: EngineExecutionMode = 'production'
): WhatIfSimulationResult {
  return runWhatIfSimulation(normalizedPayload, changes, {
    executionMode,
  });
}
