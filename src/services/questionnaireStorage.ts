import type { RawQuestionValue } from '../data/questionnaire';

const DRAFT_STORAGE_KEY = 'ltl_questionnaire_draft_v1';

export interface QuestionnaireDraftState {
  currentStepIndex: number;
  answers: Record<string, RawQuestionValue>;
  skippedQuestions: Record<string, boolean>;
  followUpAnswers: Record<string, RawQuestionValue>;
  updatedAtIso: string;
}

export const EMPTY_DRAFT_STATE: QuestionnaireDraftState = {
  currentStepIndex: 0,
  answers: {},
  skippedQuestions: {},
  followUpAnswers: {},
  updatedAtIso: new Date().toISOString(),
};

export function loadQuestionnaireDraft(): QuestionnaireDraftState {
  if (typeof window === 'undefined') return EMPTY_DRAFT_STATE;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return EMPTY_DRAFT_STATE;
    const parsed = JSON.parse(raw) as Partial<QuestionnaireDraftState>;
    return {
      currentStepIndex:
        typeof parsed.currentStepIndex === 'number' &&
        parsed.currentStepIndex >= 0 &&
        parsed.currentStepIndex < 25
          ? parsed.currentStepIndex
          : 0,
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      skippedQuestions:
        parsed.skippedQuestions && typeof parsed.skippedQuestions === 'object'
          ? parsed.skippedQuestions
          : {},
      followUpAnswers:
        parsed.followUpAnswers && typeof parsed.followUpAnswers === 'object'
          ? parsed.followUpAnswers
          : {},
      updatedAtIso:
        typeof parsed.updatedAtIso === 'string'
          ? parsed.updatedAtIso
          : new Date().toISOString(),
    };
  } catch {
    return EMPTY_DRAFT_STATE;
  }
}

export function saveQuestionnaireDraft(state: QuestionnaireDraftState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...state,
        updatedAtIso: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearQuestionnaireDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
