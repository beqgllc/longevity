import { describe, expect, it } from 'vitest';
import {
  CONDITIONAL_FOLLOW_UPS,
  PRIMARY_QUESTIONS,
} from '../src/data/questionnaire';
import {
  hasAnswerOptionTranslation,
  translateAnswerOption,
} from '../src/i18n/answerOptionTranslations';
import {
  PROGRESS_INDICATOR_TRANSLATIONS,
} from '../src/i18n/questionnaireTranslations';
import { RESULTS_TRANSLATIONS } from '../src/i18n/resultsTranslations';

const nonEnglishLanguages = ['es', 'fr', 'zh-CN', 'ru'] as const;

const allAnswerOptions = [
  ...PRIMARY_QUESTIONS.flatMap((question) => question.options ?? []),
  ...CONDITIONAL_FOLLOW_UPS.flatMap((group) =>
    group.fields.flatMap((field) => field.options ?? [])
  ),
];

describe('questionnaire and results localization', () => {
  it('provides a localized label for every primary and conditional answer option', () => {
    expect(allAnswerOptions.length).toBeGreaterThan(0);

    for (const language of nonEnglishLanguages) {
      for (const option of allAnswerOptions) {
        const translated = translateAnswerOption(
          language,
          option.value,
          option.label
        );

        expect(
          hasAnswerOptionTranslation(language, option.value),
          `Missing ${language} translation for option "${option.value}"`
        ).toBe(true);
        expect(translated.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('provides non-empty results dashboard and progress indicator copy in every supported locale', () => {
    for (const language of ['en', ...nonEnglishLanguages] as const) {
      const copy = RESULTS_TRANSLATIONS[language];
      const progress = PROGRESS_INDICATOR_TRANSLATIONS[language];

      expect(progress.progressBarLabel.trim()).not.toBe('');
      expect(progress.answeredLabel.trim()).not.toBe('');
      expect(progress.skippedLabel.trim()).not.toBe('');
      expect(progress.remainingLabel.trim()).not.toBe('');
      expect(Object.values(progress.domainShortLabels).every((v) => v.trim().length > 0)).toBe(true);

      expect(copy.eyebrow.trim()).not.toBe('');
      expect(copy.dashboardTitle.trim()).not.toBe('');
      expect(copy.prognosisTitle.trim()).not.toBe('');
      expect(copy.populationEstimateNotice.trim()).not.toBe('');
      expect(copy.causalAttributionNotice.trim()).not.toBe('');
      expect(copy.modelPrefix.trim()).not.toBe('');
      expect(copy.datasetPrefix.trim()).not.toBe('');
      expect(copy.appliedHazardRatio.trim()).not.toBe('');
      expect(copy.suitabilityLevels.high.trim()).not.toBe('');
      expect(copy.suitabilityLevels.moderate.trim()).not.toBe('');
      expect(copy.suitabilityLevels.limited.trim()).not.toBe('');
      expect(copy.questionsAnswered(10, 25).trim()).not.toBe('');
      expect(copy.uncertaintyIntervalLegend.trim()).not.toBe('');
      expect(copy.chartModeSurvival.trim()).not.toBe('');
      expect(copy.chartModeMortality.trim()).not.toBe('');
      expect(copy.mortalityCurveTitle.trim()).not.toBe('');
      expect(copy.riskDirections['elevated-risk'].trim()).not.toBe('');
      expect(copy.riskDirections.protective.trim()).not.toBe('');
      expect(copy.riskDirections.reference.trim()).not.toBe('');
      expect(copy.riskDirections.undisclosed.trim()).not.toBe('');
      expect(copy.emptyStateTitle.trim()).not.toBe('');
      expect(copy.emptyStateBody(5, 25).trim()).not.toBe('');
      expect(copy.resumeAssessmentCta.trim()).not.toBe('');
      expect(copy.downloadCsv.trim()).not.toBe('');
      expect(copy.downloadPdf.trim()).not.toBe('');
      expect(copy.exportReadyNotice('report.pdf').trim()).not.toBe('');
      expect(copy.compareScenariosHeading.trim()).not.toBe('');
      expect(copy.presetSmokeFree.trim()).not.toBe('');
      expect(copy.presetOptimalCombined.trim()).not.toBe('');
      expect(copy.comparisonTableScenario.trim()).not.toBe('');
      expect(copy.currentEstimateRow.trim()).not.toBe('');
    }
  });
});
