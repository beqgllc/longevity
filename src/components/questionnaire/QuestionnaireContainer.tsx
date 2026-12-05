import { ArrowLeft, ArrowRight, ListChecks, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import type { RawQuestionValue } from '../../data/questionnaire';
import { Button, Container, Surface } from '../../design-system/primitives';
import {
  QUESTION_TITLES_BY_LANG,
  QUESTION_UI_TRANSLATIONS,
} from '../../i18n/questionnaireTranslations';
import { AssessmentEngine } from '../../services/AssessmentEngine';
import type { AssessmentSubmissionOutput } from '../../services/assessmentSubmissionService';
import { QuestionStepView } from './QuestionStepView';

interface QuestionnaireContainerProps {
  onComplete: (output: AssessmentSubmissionOutput) => void;
  engine?: AssessmentEngine;
  hideInlineProgress?: boolean;
}

export function QuestionnaireContainer({
  onComplete,
  engine: externalEngine,
  hideInlineProgress = false,
}: QuestionnaireContainerProps) {
  const { preferences } = usePreferences();
  const ui = QUESTION_UI_TRANSLATIONS[preferences.language];
  const reduceMotion = preferences.motion === 'reduce';

  const [fallbackEngine] = useState(
    () =>
      externalEngine ??
      new AssessmentEngine({
        locale: preferences.language,
        executionMode: 'production',
        persistDraft: true,
      })
  );
  const engine = externalEngine ?? fallbackEngine;

  const engineState = useSyncExternalStore(
    useCallback((listener: () => void) => engine.subscribe(listener), [engine]),
    () => engine.getState(),
    () => engine.getState()
  );

  const [showReviewPanel, setShowReviewPanel] = useState(false);

  useEffect(() => {
    engine.setLocale(preferences.language);
  }, [engine, preferences.language]);

  const currentQuestion = engine.questions[engineState.currentStepIndex];
  const totalQuestions = engine.totalQuestions; // Always strictly 25

  const handleChangeAnswer = useCallback(
    (value: RawQuestionValue) => {
      engine.setCurrentAnswer(value);
    },
    [engine]
  );

  const handleChangeFollowUp = useCallback(
    (fieldId: string, value: RawQuestionValue) => {
      engine.setFollowUpAnswer(fieldId, value);
    },
    [engine]
  );

  const goPrevious = useCallback(() => {
    engine.goPrevious();
  }, [engine]);

  const goNext = useCallback(() => {
    const result = engine.goNext();
    if (result.completed) {
      onComplete(result.submission);
    }
  }, [engine, onComplete]);

  const handleSkipOptional = useCallback(() => {
    const result = engine.skipCurrentOptional();
    if (result?.completed) {
      onComplete(result.submission);
    }
  }, [engine, onComplete]);

  const handleResetDraft = useCallback(() => {
    engine.reset();
  }, [engine]);

  // Keyboard navigation (Alt + Left/Right or Enter when not focused inside inputs)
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

  const progressPct = engine.getProgressPercentage();
  const direction = engineState.direction;
  const draft = engineState;
  const validationError = engineState.validationError;

  return (
    <Container
      narrow
      className={hideInlineProgress ? 'pt-3 pb-12 sm:pb-16' : 'py-8 sm:py-12'}
    >
      {!hideInlineProgress && (
        <div className="sr-only" aria-live="polite">
          {ui.questionOfTotal(currentQuestion.number, totalQuestions)}
        </div>
      )}

      {/* Top controls & optional inline progress bar */}
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {hideInlineProgress ? (
            <p className="text-xs text-[#626964] dark:text-[#98A19B]">
              {ui.anonymousNotice}
            </p>
          ) : (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#464C48] dark:text-[#C9CEC8] font-mono-tabular">
              <span>{ui.questionOfTotal(currentQuestion.number, totalQuestions)}</span>
              <span aria-hidden="true">·</span>
              <span>{progressPct}%</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowReviewPanel((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#464C48] hover:bg-[#F2EDE4] hover:text-[#1A1D1B] dark:text-[#C9CEC8] dark:hover:bg-[#1B221F] cursor-pointer"
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              <span>{ui.reviewAnswers}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDraft}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#464C48] hover:bg-[#F2EDE4] hover:text-[#1A1D1B] dark:text-[#C9CEC8] dark:hover:bg-[#1B221F] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ui.clearDraft}</span>
            </button>
          </div>
        </div>

        {!hideInlineProgress && (
          <>
            <div
              role="progressbar"
              aria-valuenow={currentQuestion.number}
              aria-valuemin={1}
              aria-valuemax={totalQuestions}
              className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4DDD0] dark:bg-[#232D28]"
            >
              <div
                className="h-full bg-[#1B4D3E] transition-[width] duration-200 dark:bg-[#58B894]"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs text-[#626964] dark:text-[#98A19B]">
              {ui.anonymousNotice}
            </p>
          </>
        )}
      </div>

      {/* Review & Jump Panel */}
      {showReviewPanel && (
        <Surface muted className="mb-6 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              {ui.reviewAnswers}
            </h3>
            <button
              type="button"
              onClick={() => setShowReviewPanel(false)}
              className="min-h-[36px] px-2 text-xs font-semibold text-[#1B4D3E] dark:text-[#58B894] cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid gap-1.5 max-h-64 overflow-y-auto pr-1">
            {engine.questions.map((q, idx) => {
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
                    engine.goToStep(idx);
                    setShowReviewPanel(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    idx === draft.currentStepIndex
                      ? 'border-[#1B4D3E] bg-[#E9F2EE] text-[#1A1D1B] dark:border-[#58B894] dark:bg-[#192923] dark:text-[#F3F1EB]'
                      : 'border-[#E4DDD0] bg-white text-[#464C48] hover:bg-[#FAF7F2] dark:border-[#28332E] dark:bg-[#141917] dark:text-[#C9CEC8]'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono-tabular mr-2 font-semibold">
                      {String(q.number).padStart(2, '0')}.
                    </span>
                    {title}
                  </span>
                  <span className="shrink-0 text-[11px] font-mono-tabular text-[#626964] dark:text-[#98A19B]">
                    {isSkipped ? 'Skipped' : hasAnswer ? 'Answered' : 'Unanswered'}
                  </span>
                </button>
              );
            })}
          </div>
        </Surface>
      )}

      {/* Single-Question Horizontal Carousel Card */}
      <Surface className="overflow-hidden p-6 sm:p-9">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentQuestion.id}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 24 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -24 }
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
        <div className="mt-8 border-t border-[#E4DDD0] pt-6 dark:border-[#28332E] flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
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
