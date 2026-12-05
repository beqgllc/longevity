import { describe, expect, it } from 'vitest';
import {
  CONDITIONAL_FOLLOW_UPS,
  PRIMARY_QUESTIONS,
} from '../src/data/questionnaire';
import {
  hasAnswerOptionTranslation,
  translateAnswerOption,
} from '../src/i18n/answerOptionTranslations';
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

  it('provides non-empty results dashboard copy in every supported locale', () => {
    for (const language of ['en', ...nonEnglishLanguages] as const) {
      const copy = RESULTS_TRANSLATIONS[language];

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
    }
  });
});
