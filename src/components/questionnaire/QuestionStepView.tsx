import { Check, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import { COUNTRIES } from '../../data/countries';
import {
  getFollowUpsForQuestion,
  type CountryResponseValue,
  type MeasurementResponseValue,
  type PostalResponseValue,
  type PrimaryQuestionDefinition,
  type RawQuestionValue,
} from '../../data/questionnaire';
import {
  CATEGORY_TRANSLATIONS,
  QUESTION_TITLES_BY_LANG,
  QUESTION_UI_TRANSLATIONS,
} from '../../i18n/questionnaireTranslations';
import { ConditionalFollowUpPanel } from './ConditionalFollowUpPanel';
import { translateAnswerOption } from '../../i18n/answerOptionTranslations';

interface QuestionStepViewProps {
  question: PrimaryQuestionDefinition;
  rawValue: RawQuestionValue;
  skipped: boolean;
  validationError: string | null;
  followUpAnswers: Record<string, RawQuestionValue>;
  onChangeAnswer: (value: RawQuestionValue) => void;
  onChangeFollowUp: (fieldId: string, value: RawQuestionValue) => void;
}

export function QuestionStepView({
  question,
  rawValue,
  skipped,
  validationError,
  followUpAnswers,
  onChangeAnswer,
  onChangeFollowUp,
}: QuestionStepViewProps) {
  const { preferences } = usePreferences();
  const lang = preferences.language;
  const ui = QUESTION_UI_TRANSLATIONS[lang];
  const categoryLabel = CATEGORY_TRANSLATIONS[lang][question.category];
  const localizedTitle =
    QUESTION_TITLES_BY_LANG[lang]?.[question.id] ?? question.displayText;

  const [whyExpanded, setWhyExpanded] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const activeFollowUps = useMemo(
    () => (skipped ? [] : getFollowUpsForQuestion(question.id, rawValue)),
    [question.id, rawValue, skipped]
  );

  const countryValue =
    rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue) && 'countryCode' in rawValue
      ? (rawValue as CountryResponseValue)
      : null;

  const selectedCountryMeta = useMemo(
    () => COUNTRIES.find((c) => c.code === countryValue?.countryCode) ?? null,
    [countryValue?.countryCode]
  );

  const postalValue: PostalResponseValue =
    rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue) && 'postalCode' in rawValue
      ? (rawValue as PostalResponseValue)
      : rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue) && 'preferNotToDisclose' in rawValue
      ? (rawValue as PostalResponseValue)
      : { postalCode: '', preferNotToDisclose: false };

  const measurementValue: MeasurementResponseValue =
    rawValue && typeof rawValue === 'object' && !Array.isArray(rawValue) && 'unitSystem' in rawValue
      ? (rawValue as MeasurementResponseValue)
      : { unitSystem: 'metric', preferNotToDisclose: false };

  const errorId = `error-${question.id}`;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{question.optional ? ui.optionalLabel : ui.requiredLabel}</span>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
          {localizedTitle}
        </h2>

        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {question.supportingExplanation.description}
        </p>

        {question.supportingExplanation.additionalClarification && (
          <ul className="mt-2 list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {question.supportingExplanation.additionalClarification.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Expandable optional explanation of why each question matters */}
      <div>
        <button
          type="button"
          onClick={() => setWhyExpanded((prev) => !prev)}
          aria-expanded={whyExpanded}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded"
        >
          <span>{ui.whyItMatters}</span>
          {whyExpanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {whyExpanded && (
          <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#161C28] dark:text-slate-300">
            {question.supportingExplanation.whyItMatters}
          </div>
        )}
      </div>

      {/* Input Controls */}
      <div className="space-y-3">
        {question.inputType === 'number' && (
          <div className="space-y-2">
            <label
              htmlFor={`input-${question.id}`}
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Age in completed years
            </label>
            <input
              id={`input-${question.id}`}
              type="number"
              inputMode="numeric"
              min={question.validation.min}
              max={question.validation.max}
              step={1}
              value={typeof rawValue === 'number' ? rawValue : ''}
              onChange={(e) => {
                const v = e.target.value;
                onChangeAnswer(v === '' ? null : Number(v));
              }}
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? errorId : undefined}
              placeholder="e.g. 42"
              className="min-h-[48px] w-full max-w-xs rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-mono-tabular text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
            />
            {question.validation.helperConstraintText && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {question.validation.helperConstraintText}
              </p>
            )}
          </div>
        )}

        {question.inputType === 'single_select' && question.options && (
          <fieldset className="space-y-2.5" aria-describedby={validationError ? errorId : undefined}>
            <legend className="sr-only">{localizedTitle}</legend>
            {question.options.map((opt) => {
              const selected = !skipped && rawValue === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-4 py-3 text-sm sm:text-base transition-colors cursor-pointer ${
                    selected
                      ? 'border-blue-600 bg-blue-50/80 text-slate-950 font-medium dark:border-blue-400 dark:bg-blue-950/35 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#10141D] dark:text-slate-200 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={opt.value}
                    checked={selected}
                    onChange={() => onChangeAnswer(opt.value)}
                    className="h-4 w-4 shrink-0 accent-blue-600"
                  />
                  <span>{translateAnswerOption(lang, opt.value, opt.label)}</span>
                </label>
              );
            })}
          </fieldset>
        )}

        {question.inputType === 'multi_select' && question.options && (
          <fieldset className="space-y-2.5" aria-describedby={validationError ? errorId : undefined}>
            <legend className="sr-only">{localizedTitle}</legend>
            {question.options.map((opt) => {
              const selectedArr = !skipped && Array.isArray(rawValue) ? rawValue : [];
              const checked = selectedArr.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-4 py-3 text-sm sm:text-base transition-colors cursor-pointer ${
                    checked
                      ? 'border-blue-600 bg-blue-50/80 text-slate-950 font-medium dark:border-blue-400 dark:bg-blue-950/35 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#10141D] dark:text-slate-200 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-400 dark:bg-blue-500'
                        : 'border-slate-400 bg-white dark:border-slate-600 dark:bg-[#161C28]'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      if (opt.exclusive) {
                        onChangeAnswer(checked ? [] : [opt.value]);
                      } else {
                        const withoutExclusives = selectedArr.filter(
                          (val) => !question.options?.find((o) => o.value === val)?.exclusive
                        );
                        const next = checked
                          ? withoutExclusives.filter((v) => v !== opt.value)
                          : [...withoutExclusives, opt.value];
                        onChangeAnswer(next);
                      }
                    }}
                    className="sr-only"
                  />
                  <span>{translateAnswerOption(lang, opt.value, opt.label)}</span>
                </label>
              );
            })}
          </fieldset>
        )}

        {question.inputType === 'country_select' && (
          <div className="space-y-4">
            <div className="relative">
              <label htmlFor="country-search-input" className="sr-only">
                {ui.searchCountryPlaceholder}
              </label>
              <Search
                className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="country-search-input"
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder={ui.searchCountryPlaceholder}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
              />
            </div>

            <div
              role="listbox"
              aria-label="Country of residence"
              className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 dark:border-slate-800 dark:bg-[#10141D] dark:divide-slate-800"
            >
              {filteredCountries.map((country) => {
                const isSelected = countryValue?.countryCode === country.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() =>
                      onChangeAnswer({
                        countryCode: country.code,
                        countryName: country.name,
                        region: countryValue?.region ?? '',
                      })
                    }
                    className={`flex min-h-[44px] w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 font-medium text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
                        : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span>{country.name}</span>
                    <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                      {country.code}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedCountryMeta?.hasSubnationalField && (
              <div className="space-y-1.5">
                <label
                  htmlFor="region-input"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {selectedCountryMeta.subnationalLabel || ui.regionOptionalLabel}
                </label>
                <input
                  id="region-input"
                  type="text"
                  value={countryValue?.region ?? ''}
                  onChange={(e) =>
                    onChangeAnswer({
                      countryCode: selectedCountryMeta.code,
                      countryName: selectedCountryMeta.name,
                      region: e.target.value,
                    })
                  }
                  placeholder="Optional"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
                />
              </div>
            )}
          </div>
        )}

        {question.inputType === 'text' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor={`text-${question.id}`}
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                ZIP / postal code
              </label>
              <input
                id={`text-${question.id}`}
                type="text"
                disabled={Boolean(postalValue.preferNotToDisclose)}
                maxLength={question.validation.maxLength}
                value={postalValue.postalCode ?? ''}
                onChange={(e) =>
                  onChangeAnswer({
                    postalCode: e.target.value,
                    preferNotToDisclose: false,
                  })
                }
                placeholder="Optional"
                className="min-h-[44px] w-full max-w-xs rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-mono-tabular text-slate-900 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
              />
            </div>

            <label className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(postalValue.preferNotToDisclose)}
                onChange={(e) =>
                  onChangeAnswer({
                    postalCode: '',
                    preferNotToDisclose: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-blue-600"
              />
              <span>{ui.preferNotToDisclose}</span>
            </label>
          </div>
        )}

        {question.inputType === 'measurement' && (
          <div className="space-y-4">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#161C28]">
              <button
                type="button"
                onClick={() =>
                  onChangeAnswer({
                    ...measurementValue,
                    unitSystem: 'metric',
                    preferNotToDisclose: false,
                  })
                }
                className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  measurementValue.unitSystem === 'metric' &&
                  !measurementValue.preferNotToDisclose
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-[#10141D] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {ui.metricLabel}
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeAnswer({
                    ...measurementValue,
                    unitSystem: 'imperial',
                    preferNotToDisclose: false,
                  })
                }
                className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  measurementValue.unitSystem === 'imperial' &&
                  !measurementValue.preferNotToDisclose
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-[#10141D] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {ui.imperialLabel}
              </button>
            </div>

            {!measurementValue.preferNotToDisclose && (
              <>
                {measurementValue.unitSystem === 'metric' ? (
                  <div className="grid gap-4 sm:grid-cols-2 max-w-md">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="height-cm"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        Height (cm)
                      </label>
                      <input
                        id="height-cm"
                        type="number"
                        inputMode="decimal"
                        min={90}
                        max={250}
                        value={measurementValue.heightCm ?? ''}
                        onChange={(e) =>
                          onChangeAnswer({
                            ...measurementValue,
                            heightCm: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        placeholder="e.g. 172"
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono-tabular text-slate-900 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="weight-kg"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        Weight (kg)
                      </label>
                      <input
                        id="weight-kg"
                        type="number"
                        inputMode="decimal"
                        min={25}
                        max={350}
                        value={measurementValue.weightKg ?? ''}
                        onChange={(e) =>
                          onChangeAnswer({
                            ...measurementValue,
                            weightKg: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        placeholder="e.g. 70"
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono-tabular text-slate-900 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-3 max-w-lg">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="height-ft"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        Feet
                      </label>
                      <input
                        id="height-ft"
                        type="number"
                        inputMode="numeric"
                        min={3}
                        max={8}
                        value={measurementValue.heightFeet ?? ''}
                        onChange={(e) =>
                          onChangeAnswer({
                            ...measurementValue,
                            heightFeet: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        placeholder="5"
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono-tabular text-slate-900 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="height-in"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        Inches
                      </label>
                      <input
                        id="height-in"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={11}
                        value={measurementValue.heightInches ?? ''}
                        onChange={(e) =>
                          onChangeAnswer({
                            ...measurementValue,
                            heightInches: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        placeholder="8"
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono-tabular text-slate-900 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="weight-lbs"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        Weight (lbs)
                      </label>
                      <input
                        id="weight-lbs"
                        type="number"
                        inputMode="decimal"
                        min={55}
                        max={770}
                        value={measurementValue.weightLbs ?? ''}
                        onChange={(e) =>
                          onChangeAnswer({
                            ...measurementValue,
                            weightLbs: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        placeholder="154"
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono-tabular text-slate-900 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <label className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(measurementValue.preferNotToDisclose)}
                onChange={(e) =>
                  onChangeAnswer({
                    ...measurementValue,
                    preferNotToDisclose: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-blue-600"
              />
              <span>{ui.preferNotToDisclose}</span>
            </label>
          </div>
        )}
      </div>

      {validationError && (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-medium text-rose-700 dark:text-rose-400"
        >
          {validationError}
        </p>
      )}

      {/* Conditional Follow-ups (Separate from primary 25 count) */}
      <ConditionalFollowUpPanel
        groups={activeFollowUps}
        parentValue={rawValue}
        followUpAnswers={followUpAnswers}
        onChangeFollowUp={onChangeFollowUp}
      />
    </div>
  );
}
