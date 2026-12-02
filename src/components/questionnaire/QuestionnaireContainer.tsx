import { ArrowLeft, ArrowRight, ListChecks, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import {
  PRIMARY_QUESTIONS,
  type RawQuestionValue,
} from '../../data/questionnaire';
import { Button, Container, Surface } from '../../design-system/primitives';
import {
  QUESTION_TITLES_BY_LANG,
  QUESTION_UI_TRANSLATIONS,
} from '../../i18n/questionnaireTranslations';
import {
  normalizeQuestionnaireSubmission,
  submitNormalizedAssessment,
  type AssessmentSubmissionOutput,
} from '../../services/assessmentSubmissionService';
import {
  clearQuestionnaireDraft,
  loadQuestionnaireDraft,
  saveQuestionnaireDraft,
  type QuestionnaireDraftState,
} from '../../services/questionnaireStorage';
import {
  isQuestionnaireComplete,
  validatePrimaryQuestionAnswer,
} from '../../services/questionnaireValidation';
import { QuestionStepView } from './QuestionStepView';

interface QuestionnaireContainerProps {
  onComplete: (output: AssessmentSubmissionOutput) => void;
}

export function QuestionnaireContainer({ onComplete }: QuestionnaireContainerProps) {
  const { preferences } = usePreferences();
  const ui = QUESTION_UI_TRANSLATIONS[preferences.language];
  const reduceMotion = preferences.motion === 'reduce';

  const [draft, setDraft] = useState<QuestionnaireDraftState>(loadQuestionnaireDraft);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showReviewPanel, setShowReviewPanel] = useState(false);

  const currentQuestion = PRIMARY_QUESTIONS[draft.currentStepIndex];
  const totalQuestions = PRIMARY_QUESTIONS.length; // Always strictly 25

  useEffect(() => {
    saveQuestionnaireDraft(draft);
  }, [draft]);

  const handleChangeAnswer = useCallback(
    (value: RawQuestionValue) => {
      setValidationError(null);
      setDraft((prev) => {
        const nextSkipped = { ...prev.skippedQuestions };
        delete nextSkipped[currentQuestion.id];
        return {
          ...prev,
          answers: {
            ...prev.answers,
            [currentQuestion.id]: value,
          },
          skippedQuestions: nextSkipped,
        };
      });
    },
    [currentQuestion.id]
  );

  const handleChangeFollowUp = useCallback(
    (fieldId: string, value: RawQuestionValue) => {
      setDraft((prev) => ({
        ...prev,
        followUpAnswers: {
          ...prev.followUpAnswers,
          [fieldId]: value,
        },
      }));
    },
    []
  );

  const goPrevious = useCallback(() => {
    setValidationError(null);
    if (draft.currentStepIndex > 0) {
      setDirection(-1);
      setDraft((prev) => ({
        ...prev,
        currentStepIndex: prev.currentStepIndex - 1,
      }));
    }
  }, [draft.currentStepIndex]);

  const submitAssessment = useCallback(
    (
      answersToSubmit = draft.answers,
      skippedToSubmit = draft.skippedQuestions
    ) => {
      const completionCheck = isQuestionnaireComplete(answersToSubmit, skippedToSubmit);
      if (!completionCheck.complete) {
        setDirection(completionCheck.firstIncompleteIndex < draft.currentStepIndex ? -1 : 1);
        setDraft((prev) => ({
          ...prev,
          currentStepIndex: completionCheck.firstIncompleteIndex,
        }));
        setValidationError('Please complete this required question before viewing results.');
        return;
      }

      const normalized = normalizeQuestionnaireSubmission({
        answers: answersToSubmit,
        skippedQuestions: skippedToSubmit,
        followUpAnswers: draft.followUpAnswers,
        locale: preferences.language,
      });

      const submissionOutput = submitNormalizedAssessment(normalized, 'production');
      onComplete(submissionOutput);
    },
    [draft, onComplete, preferences.language]
  );

  const goNext = useCallback(() => {
    const rawVal = draft.answers[currentQuestion.id] ?? null;
    const isSkipped = Boolean(draft.skippedQuestions[currentQuestion.id]);
    const check = validatePrimaryQuestionAnswer(currentQuestion, rawVal, isSkipped);

    if (!check.valid) {
      setValidationError(check.errorMessage);
      return;
    }

    setValidationError(null);
    if (draft.currentStepIndex < totalQuestions - 1) {
      setDirection(1);
      setDraft((prev) => ({
        ...prev,
        currentStepIndex: prev.currentStepIndex + 1,
      }));
    } else {
      submitAssessment();
    }
  }, [currentQuestion, draft, submitAssessment, totalQuestions]);

  const handleSkipOptional = useCallback(() => {
    if (!currentQuestion.optional) return;
    setValidationError(null);

    const nextSkipped = {
      ...draft.skippedQuestions,
      [currentQuestion.id]: true,
    };

    if (draft.currentStepIndex < totalQuestions - 1) {
      setDirection(1);
      setDraft((prev) => ({
        ...prev,
        skippedQuestions: nextSkipped,
        currentStepIndex: prev.currentStepIndex + 1,
      }));
    } else {
      setDraft((prev) => ({ ...prev, skippedQuestions: nextSkipped }));
      submitAssessment(draft.answers, nextSkipped);
    }
  }, [currentQuestion, draft, submitAssessment, totalQuestions]);

  const handleResetDraft = () => {
    clearQuestionnaireDraft();
    setValidationError(null);
    setDirection(-1);
    setDraft({
      currentStepIndex: 0,
      answers: {},
      skippedQuestions: {},
      followUpAnswers: {},
      updatedAtIso: new Date().toISOString(),
    });
  };

  // Keyboard navigation (Alt + Left/Right or ArrowLeft/ArrowRight when not focused inside text/number inputs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'ArrowRight' && e.altKey) {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' && e.altKey) {
        e.preventDefault();
        goPrevious();
      } else if (e.key === 'Enter' && !isTextInput && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrevious]);

  const progressPct = Math.round(((draft.currentStepIndex + 1) / totalQuestions) * 100);

  return (
    <Container narrow className="py-8 sm:py-12">
      {/* Screen-reader live region announcing step progress */}
      <div className="sr-only" aria-live="polite">
        {ui.questionOfTotal(currentQuestion.number, totalQuestions)}
      </div>

      {/* Top progress header */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 font-mono-tabular">
            <span>{ui.questionOfTotal(currentQuestion.number, totalQuestions)}</span>
            <span aria-hidden="true">·</span>
            <span>{progressPct}%</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowReviewPanel((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              <span>{ui.reviewAnswers}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDraft}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ui.clearDraft}</span>
            </button>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={currentQuestion.number}
          aria-valuemin={1}
          aria-valuemax={totalQuestions}
          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        >
          <div
            className="h-full bg-blue-600 transition-[width] duration-200 dark:bg-blue-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">{ui.anonymousNotice}</p>
      </div>

      {/* Review & Jump Panel */}
      {showReviewPanel && (
        <Surface muted className="mb-6 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {ui.reviewAnswers}
            </h3>
            <button
              type="button"
              onClick={() => setShowReviewPanel(false)}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid gap-1.5 max-h-64 overflow-y-auto pr-1">
            {PRIMARY_QUESTIONS.map((q, idx) => {
              const hasAnswer =
                draft.answers[q.id] !== undefined && draft.answers[q.id] !== null;
              const isSkipped = Boolean(draft.skippedQuestions[q.id]);
              const title =
                QUESTION_TITLES_BY_LANG[preferences.language]?.[q.id] ?? q.displayText;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setDirection(idx < draft.currentStepIndex ? -1 : 1);
                    setValidationError(null);
                    setDraft((prev) => ({ ...prev, currentStepIndex: idx }));
                    setShowReviewPanel(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    idx === draft.currentStepIndex
                      ? 'border-blue-600 bg-blue-50 text-slate-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#10141D] dark:text-slate-300'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono-tabular mr-2 font-semibold">
                      {String(q.number).padStart(2, '0')}.
                    </span>
                    {title}
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                    {isSkipped ? 'Skipped' : hasAnswer ? 'Answered' : 'Unanswered'}
                  </span>
                </button>
              );
            })}
          </div>
        </Surface>
      )}

      {/* Single-Question Horizontal Carousel Card */}
      <Surface className="overflow-hidden p-5 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentQuestion.id}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 28 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -28 }
            }
            transition={{ duration: reduceMotion ? 0.05 : 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <QuestionStepView
              question={currentQuestion}
              rawValue={draft.answers[currentQuestion.id] ?? null}
              skipped={Boolean(draft.skippedQuestions[currentQuestion.id])}
              validationError={validationError}
              followUpAnswers={draft.followUpAnswers}
              onChangeAnswer={handleChangeAnswer}
              onChangeFollowUp={handleChangeFollowUp}
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation Footer */}
        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={goPrevious}
              disabled={draft.currentStepIndex === 0}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{ui.previous}</span>
            </Button>

            {currentQuestion.optional && (
              <Button variant="ghost" onClick={handleSkipOptional}>
                {ui.skipOptional}
              </Button>
            )}
          </div>

          <Button variant="primary" onClick={goNext}>
            <span>
              {draft.currentStepIndex === totalQuestions - 1
                ? ui.reviewAndSubmit
                : ui.next}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Surface>
    </Container>
  );
}
