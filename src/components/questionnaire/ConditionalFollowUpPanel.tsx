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
    <div className="mt-6 rounded-2xl border border-[#E4DDD0] bg-[#FAF7F2] p-4 sm:p-5 dark:border-[#28332E] dark:bg-[#1B221F]">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B4D3E] dark:text-[#58B894]">
        {ui.followUpTitle}
      </p>

      <div className="mt-4 space-y-5">
        {groups.map((group) => (
          <div key={group.id} className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {group.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#626964] dark:text-[#98A19B]">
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
                    className="block text-sm font-medium text-[#1A1D1B] dark:text-[#F3F1EB]"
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
                      className="min-h-[44px] w-full max-w-xs rounded-xl border border-[#D5CCBC] bg-white px-3 py-2 text-sm text-[#1A1D1B] font-mono-tabular focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#394840] dark:bg-[#141917] dark:text-[#F3F1EB] dark:focus-visible:outline-[#58B894]"
                    />
                  )}

                  {field.inputType === 'text' && (
                    <input
                      id={field.id}
                      type="text"
                      maxLength={field.validation.maxLength}
                      value={typeof currentVal === 'string' ? currentVal : ''}
                      onChange={(e) => onChangeFollowUp(field.id, e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 py-2 text-sm text-[#1A1D1B] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#394840] dark:bg-[#141917] dark:text-[#F3F1EB] dark:focus-visible:outline-[#58B894]"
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
                            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] cursor-pointer ${
                              selected
                                ? 'border-[#1B4D3E] bg-[#E9F2EE] text-[#1A1D1B] font-medium dark:border-[#58B894] dark:bg-[#192923] dark:text-[#F3F1EB]'
                                : 'border-[#E4DDD0] bg-white text-[#464C48] hover:bg-[#FAF7F2] dark:border-[#28332E] dark:bg-[#141917] dark:text-[#C9CEC8] dark:hover:bg-[#222B27]'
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
                            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] cursor-pointer ${
                              selected
                                ? 'border-[#1B4D3E] bg-[#E9F2EE] text-[#1A1D1B] font-medium dark:border-[#58B894] dark:bg-[#192923] dark:text-[#F3F1EB]'
                                : 'border-[#E4DDD0] bg-white text-[#464C48] hover:bg-[#FAF7F2] dark:border-[#28332E] dark:bg-[#141917] dark:text-[#C9CEC8] dark:hover:bg-[#222B27]'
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
