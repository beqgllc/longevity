import { usePreferences } from '../../context/PreferencesContext';
import type {
  ConditionalFollowUpDefinition,
  RawQuestionValue,
} from '../../data/questionnaire';
import { QUESTION_UI_TRANSLATIONS } from '../../i18n/questionnaireTranslations';
import { translateAnswerOption } from '../../i18n/answerOptionTranslations';

interface ConditionalFollowUpPanelProps {
  groups: ConditionalFollowUpDefinition[];
  parentValue: RawQuestionValue;
  followUpAnswers: Record<string, RawQuestionValue>;
  onChangeFollowUp: (fieldId: string, value: RawQuestionValue) => void;
}

export function ConditionalFollowUpPanel({
  groups,
  parentValue,
  followUpAnswers,
  onChangeFollowUp,
}: ConditionalFollowUpPanelProps) {
  const { preferences } = usePreferences();
  const ui = QUESTION_UI_TRANSLATIONS[preferences.language];

  if (groups.length === 0) return null;

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#161C28]">
      <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
        {ui.followUpTitle}
      </p>

      <div className="mt-4 space-y-5">
        {groups.map((group) => (
          <div key={group.id} className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {group.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {group.description}
              </p>
            </div>

            {group.fields.map((field) => {
              const visible = field.shouldShow
                ? field.shouldShow(parentValue, followUpAnswers)
                : true;
              if (!visible) return null;

              const currentVal = followUpAnswers[field.id];

              return (
                <div key={field.id} className="space-y-2">
                  <label
                    htmlFor={field.id}
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    {field.displayText}
                  </label>

                  {field.inputType === 'number' && (
                    <input
                      id={field.id}
                      type="number"
                      min={field.validation.min}
                      max={field.validation.max}
                      value={typeof currentVal === 'number' ? currentVal : ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        onChangeFollowUp(field.id, raw === '' ? null : Number(raw));
                      }}
                      className="min-h-[44px] w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 font-mono-tabular focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#10141D] dark:text-slate-100"
                    />
                  )}

                  {field.inputType === 'text' && (
                    <input
                      id={field.id}
                      type="text"
                      maxLength={field.validation.maxLength}
                      value={typeof currentVal === 'string' ? currentVal : ''}
                      onChange={(e) => onChangeFollowUp(field.id, e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#10141D] dark:text-slate-100"
                    />
                  )}

                  {field.inputType === 'single_select' && field.options && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {field.options.map((opt) => {
                        const selected = currentVal === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              onChangeFollowUp(field.id, selected ? null : opt.value)
                            }
                            aria-pressed={selected}
                            className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer ${
                              selected
                                ? 'border-blue-600 bg-blue-50 text-slate-950 font-medium dark:border-blue-400 dark:bg-blue-950/40 dark:text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#10141D] dark:text-slate-300 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            {translateAnswerOption(preferences.language, opt.value, opt.label)}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {field.inputType === 'multi_select' && field.options && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {field.options.map((opt) => {
                        const arr = Array.isArray(currentVal) ? currentVal : [];
                        const selected = arr.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              if (opt.exclusive) {
                                onChangeFollowUp(field.id, selected ? [] : [opt.value]);
                              } else {
                                const withoutExclusives = arr.filter(
                                  (v) =>
                                    !field.options?.find((o) => o.value === v)?.exclusive
                                );
                                const next = selected
                                  ? withoutExclusives.filter((v) => v !== opt.value)
                                  : [...withoutExclusives, opt.value];
                                onChangeFollowUp(field.id, next);
                              }
                            }}
                            aria-pressed={selected}
                            className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer ${
                              selected
                                ? 'border-blue-600 bg-blue-50 text-slate-950 font-medium dark:border-blue-400 dark:bg-blue-950/40 dark:text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#10141D] dark:text-slate-300 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            {translateAnswerOption(preferences.language, opt.value, opt.label)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
