import {
  CONDITIONAL_FOLLOW_UPS,
  PRIMARY_QUESTIONS,
  getFollowUpsForQuestion,
  type ConditionalFollowUpDefinition,
  type PrimaryQuestionDefinition,
  type RawQuestionValue,
} from '../data/questionnaire';
import { US_2024_CDC_NVSR_75_05_DATASETS } from '../lib/longevity/datasets/us2024Nvsr7505';
import type { EngineExecutionMode, MortalityDataset } from '../lib/longevity/types';
import type { SupportedLanguage } from '../types/foundation';
import {
  normalizeQuestionnaireSubmission,
  submitNormalizedAssessment,
  type AssessmentSubmissionOutput,
} from './assessmentSubmissionService';
import {
  clearQuestionnaireDraft,
  loadQuestionnaireDraft,
  saveQuestionnaireDraft,
  type QuestionnaireDraftState,
} from './questionnaireStorage';
import {
  isQuestionnaireComplete,
  validatePrimaryQuestionAnswer,
} from './questionnaireValidation';

/**
 * Hardcoded official CDC/NCHS 2024 U.S. population mortality coefficients (q_x)
 * indexed by dataset ID. Never fabricates lifestyle multipliers.
 */
export const POPULATION_MORTALITY_COEFFICIENTS: Readonly<Record<string, MortalityDataset>> =
  Object.fromEntries(US_2024_CDC_NVSR_75_05_DATASETS.map((dataset) => [dataset.datasetId, dataset]));

export interface AssessmentQuestionSummary {
  questionId: string;
  number: number;
  status: 'answered' | 'skipped' | 'unanswered';
}

export interface AssessmentEngineState {
  currentStepIndex: number;
  direction: 1 | -1;
  answers: Record<string, RawQuestionValue>;
  skippedQuestions: Record<string, boolean>;
  followUpAnswers: Record<string, RawQuestionValue>;
  validationError: string | null;
  updatedAtIso: string;
  lastSubmission: AssessmentSubmissionOutput | null;
}

export interface AssessmentEngineOptions {
  locale?: SupportedLanguage;
  executionMode?: EngineExecutionMode;
  persistDraft?: boolean;
  initialDraft?: Partial<QuestionnaireDraftState>;
}

export type AssessmentEngineStepResult =
  | {
      moved: true;
      completed: false;
      currentStepIndex: number;
      error: null;
    }
  | {
      moved: false;
      completed: false;
      currentStepIndex: number;
      error: string;
    }
  | {
      moved: false;
      completed: true;
      currentStepIndex: number;
      submission: AssessmentSubmissionOutput;
      error: null;
    };

export type AssessmentCalculationAttempt =
  | {
      ok: true;
      submission: AssessmentSubmissionOutput;
    }
  | {
      ok: false;
      firstIncompleteIndex: number;
      error: string;
    };

type StateListener = (state: AssessmentEngineState) => void;

/**
 * AssessmentEngine manages the 25-question assessment flow, maintains local response state
 * (with optional draft persistence), validates primary and conditional responses, and calculates
 * the initial longevity estimate using hardcoded official CDC/NCHS population mortality tables.
 */
export class AssessmentEngine {
  readonly questions: readonly PrimaryQuestionDefinition[] = PRIMARY_QUESTIONS;
  readonly totalQuestions: number = PRIMARY_QUESTIONS.length;

  private locale: SupportedLanguage;
  private executionMode: EngineExecutionMode;
  private persistDraft: boolean;
  private state: AssessmentEngineState;
  private listeners = new Set<StateListener>();

  constructor(options: AssessmentEngineOptions = {}) {
    this.locale = options.locale ?? 'en';
    this.executionMode = options.executionMode ?? 'production';
    this.persistDraft = options.persistDraft ?? typeof window !== 'undefined';

    const loaded = options.initialDraft
      ? {
          currentStepIndex:
            typeof options.initialDraft.currentStepIndex === 'number' &&
            options.initialDraft.currentStepIndex >= 0 &&
            options.initialDraft.currentStepIndex < this.totalQuestions
              ? options.initialDraft.currentStepIndex
              : 0,
          answers: options.initialDraft.answers ? { ...options.initialDraft.answers } : {},
          skippedQuestions: options.initialDraft.skippedQuestions
            ? { ...options.initialDraft.skippedQuestions }
            : {},
          followUpAnswers: options.initialDraft.followUpAnswers
            ? { ...options.initialDraft.followUpAnswers }
            : {},
          updatedAtIso:
            options.initialDraft.updatedAtIso ?? new Date().toISOString(),
        }
      : this.persistDraft
      ? loadQuestionnaireDraft()
      : {
          currentStepIndex: 0,
          answers: {},
          skippedQuestions: {},
          followUpAnswers: {},
          updatedAtIso: new Date().toISOString(),
        };

    this.state = {
      currentStepIndex: loaded.currentStepIndex,
      direction: 1,
      answers: { ...loaded.answers },
      skippedQuestions: { ...loaded.skippedQuestions },
      followUpAnswers: { ...loaded.followUpAnswers },
      validationError: null,
      updatedAtIso: loaded.updatedAtIso,
      lastSubmission: null,
    };
  }

  getState(): AssessmentEngineState {
    return this.state;
  }

  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  setLocale(locale: SupportedLanguage): void {
    this.locale = locale;
  }

  getCurrentQuestion(): PrimaryQuestionDefinition {
    return this.questions[this.state.currentStepIndex];
  }

  getProgressPercentage(): number {
    return Math.round(((this.state.currentStepIndex + 1) / this.totalQuestions) * 100);
  }

  getActiveFollowUps(questionId?: string): ConditionalFollowUpDefinition[] {
    const qId = questionId ?? this.getCurrentQuestion().id;
    if (this.state.skippedQuestions[qId]) return [];
    return getFollowUpsForQuestion(qId, this.state.answers[qId] ?? null);
  }

  getQuestionSummaries(): AssessmentQuestionSummary[] {
    return this.questions.map((q) => {
      const isSkipped = Boolean(this.state.skippedQuestions[q.id]);
      const val = this.state.answers[q.id];
      const hasAnswer = val !== undefined && val !== null;
      return {
        questionId: q.id,
        number: q.number,
        status: isSkipped ? 'skipped' : hasAnswer ? 'answered' : 'unanswered',
      };
    });
  }

  /**
   * Look up a hardcoded population annual mortality probability (q_x) directly from
   * the registered official CDC/NCHS 2024 life tables without fabricating coefficients.
   */
  getPopulationMortalityProbability(params: {
    ageYears: number;
    sexClassification: 'male' | 'female' | 'total';
  }): number | null {
    const datasetId =
      params.sexClassification === 'male'
        ? 'us-cdc-nchs-2024-male-v1'
        : params.sexClassification === 'female'
        ? 'us-cdc-nchs-2024-female-v1'
        : 'us-cdc-nchs-2024-total-v1';
    const dataset = POPULATION_MORTALITY_COEFFICIENTS[datasetId];
    if (!dataset) return null;
    const qx = dataset.annualMortalityProbabilities[Math.floor(params.ageYears)];
    return typeof qx === 'number' ? qx : null;
  }

  setAnswer(questionId: string, value: RawQuestionValue): void {
    const nextSkipped = { ...this.state.skippedQuestions };
    delete nextSkipped[questionId];

    this.commitState({
      ...this.state,
      answers: {
        ...this.state.answers,
        [questionId]: value,
      },
      skippedQuestions: nextSkipped,
      validationError: null,
      updatedAtIso: new Date().toISOString(),
    });
  }

  setCurrentAnswer(value: RawQuestionValue): void {
    this.setAnswer(this.getCurrentQuestion().id, value);
  }

  setFollowUpAnswer(fieldId: string, value: RawQuestionValue): void {
    this.commitState({
      ...this.state,
      followUpAnswers: {
        ...this.state.followUpAnswers,
        [fieldId]: value,
      },
      updatedAtIso: new Date().toISOString(),
    });
  }

  goPrevious(): boolean {
    if (this.state.currentStepIndex <= 0) {
      this.commitState({
        ...this.state,
        validationError: null,
      });
      return false;
    }

    this.commitState({
      ...this.state,
      currentStepIndex: this.state.currentStepIndex - 1,
      direction: -1,
      validationError: null,
    });
    return true;
  }

  goToStep(stepIndex: number): boolean {
    if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= this.totalQuestions) {
      return false;
    }

    const direction: 1 | -1 = stepIndex < this.state.currentStepIndex ? -1 : 1;
    this.commitState({
      ...this.state,
      currentStepIndex: stepIndex,
      direction,
      validationError: null,
    });
    return true;
  }

  goNext(): AssessmentEngineStepResult {
    const currentQuestion = this.getCurrentQuestion();
    const rawVal = this.state.answers[currentQuestion.id] ?? null;
    const isSkipped = Boolean(this.state.skippedQuestions[currentQuestion.id]);
    const check = validatePrimaryQuestionAnswer(currentQuestion, rawVal, isSkipped);

    if (!check.valid) {
      const errorMsg = check.errorMessage ?? 'Please complete this question to continue.';
      this.commitState({
        ...this.state,
        validationError: errorMsg,
      });
      return {
        moved: false,
        completed: false,
        currentStepIndex: this.state.currentStepIndex,
        error: errorMsg,
      };
    }

    if (this.state.currentStepIndex < this.totalQuestions - 1) {
      const nextIndex = this.state.currentStepIndex + 1;
      this.commitState({
        ...this.state,
        currentStepIndex: nextIndex,
        direction: 1,
        validationError: null,
      });
      return {
        moved: true,
        completed: false,
        currentStepIndex: nextIndex,
        error: null,
      };
    }

    const attempt = this.calculateInitialEstimate();
    if (!attempt.ok) {
      return {
        moved: false,
        completed: false,
        currentStepIndex: this.state.currentStepIndex,
        error: attempt.error,
      };
    }

    return {
      moved: false,
      completed: true,
      currentStepIndex: this.state.currentStepIndex,
      submission: attempt.submission,
      error: null,
    };
  }

  skipCurrentOptional(): AssessmentEngineStepResult | null {
    const currentQuestion = this.getCurrentQuestion();
    if (!currentQuestion.optional) {
      return null;
    }

    const nextSkipped = {
      ...this.state.skippedQuestions,
      [currentQuestion.id]: true,
    };

    if (this.state.currentStepIndex < this.totalQuestions - 1) {
      const nextIndex = this.state.currentStepIndex + 1;
      this.commitState({
        ...this.state,
        skippedQuestions: nextSkipped,
        currentStepIndex: nextIndex,
        direction: 1,
        validationError: null,
        updatedAtIso: new Date().toISOString(),
      });
      return {
        moved: true,
        completed: false,
        currentStepIndex: nextIndex,
        error: null,
      };
    }

    this.commitState({
      ...this.state,
      skippedQuestions: nextSkipped,
      validationError: null,
      updatedAtIso: new Date().toISOString(),
    });

    const attempt = this.calculateInitialEstimate();
    if (!attempt.ok) {
      return {
        moved: false,
        completed: false,
        currentStepIndex: this.state.currentStepIndex,
        error: attempt.error,
      };
    }

    return {
      moved: false,
      completed: true,
      currentStepIndex: this.state.currentStepIndex,
      submission: attempt.submission,
      error: null,
    };
  }

  /**
   * Validates all 25 primary questions, normalizes primary + active conditional follow-up responses,
   * and computes the initial longevity estimate against the hardcoded CDC/NCHS 2024 population mortality tables.
   */
  calculateInitialEstimate(options?: {
    executionMode?: EngineExecutionMode;
    locale?: SupportedLanguage;
  }): AssessmentCalculationAttempt {
    const completionCheck = isQuestionnaireComplete(
      this.state.answers,
      this.state.skippedQuestions
    );

    if (!completionCheck.complete) {
      const error = 'Please complete this required question before viewing results.';
      const direction: 1 | -1 =
        completionCheck.firstIncompleteIndex < this.state.currentStepIndex ? -1 : 1;
      this.commitState({
        ...this.state,
        currentStepIndex: completionCheck.firstIncompleteIndex,
        direction,
        validationError: error,
      });
      return {
        ok: false,
        firstIncompleteIndex: completionCheck.firstIncompleteIndex,
        error,
      };
    }

    const normalized = normalizeQuestionnaireSubmission({
      answers: this.state.answers,
      skippedQuestions: this.state.skippedQuestions,
      followUpAnswers: this.state.followUpAnswers,
      locale: options?.locale ?? this.locale,
    });

    const submission = submitNormalizedAssessment(
      normalized,
      options?.executionMode ?? this.executionMode
    );

    this.commitState({
      ...this.state,
      validationError: null,
      lastSubmission: submission,
    });

    return {
      ok: true,
      submission,
    };
  }

  getTriggeredFollowUpCount(): number {
    return CONDITIONAL_FOLLOW_UPS.filter(
      (g) =>
        !this.state.skippedQuestions[g.parentQuestionId] &&
        g.trigger(this.state.answers[g.parentQuestionId] ?? null)
    ).length;
  }

  reset(): void {
    if (this.persistDraft) {
      clearQuestionnaireDraft();
    }
    this.state = {
      currentStepIndex: 0,
      direction: -1,
      answers: {},
      skippedQuestions: {},
      followUpAnswers: {},
      validationError: null,
      updatedAtIso: new Date().toISOString(),
      lastSubmission: null,
    };
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  private commitState(nextState: AssessmentEngineState): void {
    this.state = nextState;
    if (this.persistDraft) {
      saveQuestionnaireDraft({
        currentStepIndex: nextState.currentStepIndex,
        answers: nextState.answers,
        skippedQuestions: nextState.skippedQuestions,
        followUpAnswers: nextState.followUpAnswers,
        updatedAtIso: nextState.updatedAtIso,
      });
    }
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
