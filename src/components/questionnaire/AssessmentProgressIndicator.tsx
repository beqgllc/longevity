import { Check } from 'lucide-react';
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import type { QuestionCategoryId } from '../../data/questionnaire';
import {
  CATEGORY_TRANSLATIONS,
  PROGRESS_INDICATOR_TRANSLATIONS,
  QUESTION_UI_TRANSLATIONS,
} from '../../i18n/questionnaireTranslations';
import type { AssessmentEngine } from '../../services/AssessmentEngine';

interface AssessmentProgressIndicatorProps {
  engine: AssessmentEngine;
}

const DOMAIN_ORDER: QuestionCategoryId[] = [
  'personal_demographic',
  'medical_history',
  'lifestyle_behavioral',
  'physical_sleep_psychological',
  'socioeconomic_environmental',
];

export function AssessmentProgressIndicator({
  engine,
}: AssessmentProgressIndicatorProps) {
  const { preferences } = usePreferences();
  const lang = preferences.language;
  const ui = QUESTION_UI_TRANSLATIONS[lang];
  const progressCopy = PROGRESS_INDICATOR_TRANSLATIONS[lang];
  const categoryLabels = CATEGORY_TRANSLATIONS[lang];

  const state = useSyncExternalStore(
    useCallback((listener: () => void) => engine.subscribe(listener), [engine]),
    () => engine.getState(),
    () => engine.getState()
  );

  const currentQuestion = engine.questions[state.currentStepIndex];
  const totalQuestions = engine.totalQuestions;
  const progressPct = engine.getProgressPercentage();

  const summaries = useMemo(
    () => engine.getQuestionSummaries(),
    // Recompute whenever answers, skippedQuestions, or step changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [engine, state.answers, state.skippedQuestions, state.currentStepIndex]
  );

  const counts = useMemo(() => {
    let answered = 0;
    let skipped = 0;
    let unanswered = 0;
    for (const s of summaries) {
      if (s.status === 'answered') answered += 1;
      else if (s.status === 'skipped') skipped += 1;
      else unanswered += 1;
    }
    return { answered, skipped, unanswered };
  }, [summaries]);

  const domainStats = useMemo(() => {
    return DOMAIN_ORDER.map((categoryId) => {
      const indices: number[] = [];
      engine.questions.forEach((q, idx) => {
        if (q.category === categoryId) {
          indices.push(idx);
        }
      });

      const firstStepIndex = indices[0] ?? 0;
      const firstNumber = (indices[0] ?? 0) + 1;
      const lastNumber = (indices[indices.length - 1] ?? 0) + 1;
      const isCurrentDomain = currentQuestion.category === categoryId;
      const completedInDomain = indices.filter(
        (idx) => summaries[idx]?.status !== 'unanswered'
      ).length;
      const isDomainComplete =
        indices.length > 0 && completedInDomain === indices.length;

      return {
        categoryId,
        label: progressCopy.domainShortLabels[categoryId],
        rangeLabel: `${firstNumber}–${lastNumber}`,
        firstStepIndex,
        isCurrentDomain,
        isDomainComplete,
        completedInDomain,
        totalInDomain: indices.length,
      };
    });
  }, [currentQuestion.category, engine.questions, progressCopy.domainShortLabels, summaries]);

  return (
    <section
      aria-label={progressCopy.progressBarLabel}
      className="space-y-4"
    >
      {/* Screen-reader live region announcing step changes */}
      <div className="sr-only" aria-live="polite">
        {ui.questionOfTotal(currentQuestion.number, totalQuestions)} ·{' '}
        {categoryLabels[currentQuestion.category]}
      </div>

      {/* Top metadata line: Question index + current domain + percentage */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#464C48] dark:text-[#C9CEC8]">
          <span className="font-mono-tabular font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
            {ui.questionOfTotal(currentQuestion.number, totalQuestions)}
          </span>
          <span aria-hidden="true" className="text-[#BEB3A0] dark:text-[#394840]">
            ·
          </span>
          <span className="text-[#464C48] dark:text-[#98A19B]">
            {categoryLabels[currentQuestion.category]}
          </span>
        </div>

        <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#58B894]">
          {progressPct}%
        </span>
      </div>

      {/* 25-segment visual progress track */}
      <div
        role="progressbar"
        aria-label={progressCopy.progressBarLabel}
        aria-valuenow={currentQuestion.number}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-valuetext={`${ui.questionOfTotal(currentQuestion.number, totalQuestions)} (${progressPct}%)`}
        className="flex w-full items-center gap-[2px] sm:gap-1"
      >
        {summaries.map((item, idx) => {
          const isCurrent = idx === state.currentStepIndex;
          const colorClass = isCurrent
            ? 'h-3 bg-[#1B4D3E] dark:bg-[#58B894]'
            : item.status === 'answered'
            ? 'h-2 bg-[#4A7C6A] dark:bg-[#3A8469]'
            : item.status === 'skipped'
            ? 'h-2 bg-[#B47B38] dark:bg-[#E0A96D]'
            : 'h-2 bg-[#E4DDD0] dark:bg-[#232D28]';

          return (
            <div
              key={item.questionId}
              className={`min-w-0 flex-1 rounded-xs transition-all duration-150 ${colorClass}`}
            />
          );
        })}
      </div>

      {/* Explicit non-hue-only status summary counts */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-tabular text-[#626964] dark:text-[#98A19B]">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-xs bg-[#4A7C6A] dark:bg-[#3A8469]"
          />
          <span>
            {counts.answered} {progressCopy.answeredLabel}
          </span>
        </span>

        {counts.skipped > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-xs bg-[#B47B38] dark:bg-[#E0A96D]"
            />
            <span>
              {counts.skipped} {progressCopy.skippedLabel}
            </span>
          </span>
        )}

        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-xs bg-[#E4DDD0] dark:bg-[#232D28] border border-[#D5CCBC] dark:border-[#394840]"
          />
          <span>
            {counts.unanswered} {progressCopy.remainingLabel}
          </span>
        </span>
      </div>

      {/* 5-Domain milestone step selector */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 border-t border-[#E4DDD0] pt-3 dark:border-[#28332E]">
        {domainStats.map((domain) => (
          <button
            key={domain.categoryId}
            type="button"
            onClick={() => engine.goToStep(domain.firstStepIndex)}
            aria-current={domain.isCurrentDomain ? 'step' : undefined}
            className={`group flex min-h-[44px] min-w-0 flex-col items-start justify-center rounded-xl px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] ${
              domain.isCurrentDomain
                ? 'bg-[#E9F2EE] text-[#1B4D3E] dark:bg-[#192923] dark:text-[#58B894]'
                : 'text-[#626964] hover:bg-[#F2EDE4]/80 hover:text-[#1A1D1B] dark:text-[#98A19B] dark:hover:bg-[#1B221F] dark:hover:text-[#F3F1EB]'
            }`}
          >
            <span className="flex w-full items-center justify-between gap-1 text-[11px] font-mono-tabular">
              <span className="truncate">Q{domain.rangeLabel}</span>
              {domain.isDomainComplete && (
                <Check
                  className="h-3 w-3 shrink-0 text-[#1B4D3E] dark:text-[#58B894]"
                  aria-hidden="true"
                />
              )}
            </span>
            <span
              className={`w-full truncate text-xs ${
                domain.isCurrentDomain ? 'font-semibold' : 'font-medium'
              }`}
            >
              {domain.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
