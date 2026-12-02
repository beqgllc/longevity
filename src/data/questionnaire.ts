export type QuestionCategoryId =
  | 'personal_demographic'
  | 'medical_history'
  | 'lifestyle_behavioral'
  | 'physical_sleep_psychological'
  | 'socioeconomic_environmental';

export const QUESTION_CATEGORIES: Record<
  QuestionCategoryId,
  { number: number; title: string }
> = {
  personal_demographic: {
    number: 1,
    title: 'Personal and demographic information',
  },
  medical_history: {
    number: 2,
    title: 'Medical history and health background',
  },
  lifestyle_behavioral: {
    number: 3,
    title: 'Lifestyle and behavioral habits',
  },
  physical_sleep_psychological: {
    number: 4,
    title: 'Physical condition, sleep, and psychological well-being',
  },
  socioeconomic_environmental: {
    number: 5,
    title: 'Socioeconomic and environmental factors',
  },
};

export type QuestionnaireInputType =
  | 'number'
  | 'single_select'
  | 'multi_select'
  | 'country_select'
  | 'text'
  | 'measurement';

export interface AnswerOption {
  value: string;
  label: string;
  /**
   * When true inside multi_select, selecting this option clears other specific choices
   * (e.g., "None of the above", "Not sure", "Prefer not to disclose").
   */
  exclusive?: boolean;
  isUndisclosed?: boolean;
  isNotSure?: boolean;
}

export interface ValidationRule {
  required: boolean;
  min?: number;
  max?: number;
  integerOnly?: boolean;
  maxLength?: number;
  minSelections?: number;
  allowPreferNotToDisclose?: boolean;
  allowSkip?: boolean;
  helperConstraintText?: string;
}

export interface StatisticalVariableMapping {
  variableName: string;
  domain: QuestionCategoryId;
  dataType: 'integer' | 'categorical' | 'categorical_array' | 'country_region' | 'string' | 'anthropometric';
  missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative';
  notes?: string;
}

export interface CountryResponseValue {
  countryCode: string;
  countryName: string;
  region?: string;
}

export interface PostalResponseValue {
  postalCode?: string;
  preferNotToDisclose?: boolean;
}

export interface MeasurementResponseValue {
  unitSystem: 'metric' | 'imperial';
  heightCm?: number;
  heightFeet?: number;
  heightInches?: number;
  weightKg?: number;
  weightLbs?: number;
  preferNotToDisclose?: boolean;
}

export type RawQuestionValue =
  | number
  | string
  | string[]
  | CountryResponseValue
  | PostalResponseValue
  | MeasurementResponseValue
  | null;

export type NormalizedMissingReason =
  | 'answered'
  | 'skipped'
  | 'prefer_not_to_disclose'
  | 'not_sure';

export interface NormalizedAnswerValue {
  questionId: string;
  variableName: string;
  status: NormalizedMissingReason;
  normalizedValue:
    | number
    | string
    | string[]
    | {
        countryCode: string;
        region: string | null;
      }
    | {
        heightCm: number | null;
        weightKg: number | null;
        screeningBmi: number | null;
      }
    | null;
  followUps?: Record<string, unknown>;
}

export interface ConditionalFollowUpField {
  id: string;
  parentQuestionId: string;
  displayText: string;
  inputType: 'number' | 'single_select' | 'multi_select' | 'text';
  options?: AnswerOption[];
  validation: ValidationRule;
  statisticalVariableMapping: {
    variableName: string;
    dataType: 'integer' | 'categorical' | 'categorical_array' | 'string';
  };
  /** Optional predicate on parent's answer AND/OR previous follow-up answers in the same group */
  shouldShow?: (
    parentValue: RawQuestionValue,
    followUpAnswers: Record<string, RawQuestionValue>
  ) => boolean;
}

export interface ConditionalFollowUpDefinition {
  id: string;
  parentQuestionId: string;
  title: string;
  description: string;
  trigger: (parentValue: RawQuestionValue) => boolean;
  fields: ConditionalFollowUpField[];
}

export interface PrimaryQuestionDefinition {
  id: string;
  number: number; // Strictly 1..25
  category: QuestionCategoryId;
  displayText: string;
  supportingExplanation: {
    description: string;
    whyItMatters: string;
    additionalClarification?: string[];
  };
  inputType: QuestionnaireInputType;
  options?: AnswerOption[];
  validation: ValidationRule;
  optional: boolean;
  conditionalFollowUpIds: string[];
  statisticalVariableMapping: StatisticalVariableMapping;
  normalizeAnswer: (
    rawValue: RawQuestionValue,
    skipped?: boolean,
    followUpAnswers?: Record<string, RawQuestionValue>
  ) => NormalizedAnswerValue;
}

export const CONDITIONAL_FOLLOW_UPS: ConditionalFollowUpDefinition[] = [
  {
    id: 'fu_q06_chronic_conditions',
    parentQuestionId: 'q06_chronic_conditions',
    title: 'Additional details about chronic medical conditions',
    description:
      'These optional details help distinguish active conditions from long-managed diagnoses.',
    trigger: (val) =>
      Array.isArray(val) &&
      val.some(
        (v) =>
          v !== 'none_of_the_above' &&
          v !== 'not_sure' &&
          v !== 'prefer_not_to_disclose'
      ),
    fields: [
      {
        id: 'q06_fu_diagnosis_year',
        parentQuestionId: 'q06_chronic_conditions',
        displayText: 'Approximately when was the primary condition diagnosed? (Year)',
        inputType: 'number',
        validation: { required: false, min: 1920, max: 2026, integerOnly: true, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'chronic_condition_diagnosis_year',
          dataType: 'integer',
        },
      },
      {
        id: 'q06_fu_management_status',
        parentQuestionId: 'q06_chronic_conditions',
        displayText: 'Is the condition currently managed or treated?',
        inputType: 'single_select',
        options: [
          { value: 'actively_managed', label: 'Yes, currently managed or treated' },
          { value: 'monitoring_only', label: 'Monitored without active medication' },
          { value: 'not_currently_managed', label: 'Not currently managed or treated' },
          { value: 'not_sure', label: 'Not sure', isNotSure: true },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'chronic_condition_management_status',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q07_cardiovascular_event',
    parentQuestionId: 'q07_cardiovascular_event',
    title: 'Additional details about cardiovascular events',
    description:
      'Time since an event and ongoing care can provide context for statistical models.',
    trigger: (val) =>
      Array.isArray(val) &&
      val.some(
        (v) =>
          v !== 'none_of_the_above' &&
          v !== 'not_sure' &&
          v !== 'prefer_not_to_disclose'
      ),
    fields: [
      {
        id: 'q07_fu_event_year',
        parentQuestionId: 'q07_cardiovascular_event',
        displayText: 'Approximate year of the most recent cardiovascular event',
        inputType: 'number',
        validation: { required: false, min: 1930, max: 2026, integerOnly: true, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'cvd_event_year',
          dataType: 'integer',
        },
      },
      {
        id: 'q07_fu_ongoing_care',
        parentQuestionId: 'q07_cardiovascular_event',
        displayText: 'Do you currently receive ongoing medical treatment or cardiac care?',
        inputType: 'single_select',
        options: [
          { value: 'yes_ongoing_care', label: 'Yes, receiving ongoing care' },
          { value: 'no_ongoing_care', label: 'No, not currently receiving care' },
          { value: 'not_sure', label: 'Not sure', isNotSure: true },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'cvd_ongoing_care',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q08_cancer_diagnosis',
    parentQuestionId: 'q08_cancer_diagnosis',
    title: 'Additional details about cancer history',
    description: 'Do not enter detailed medical records; general context only.',
    trigger: (val) =>
      typeof val === 'string' &&
      [
        'current_treatment',
        'previous_remission',
        'previous_no_treatment',
      ].includes(val),
    fields: [
      {
        id: 'q08_fu_cancer_type',
        parentQuestionId: 'q08_cancer_diagnosis',
        displayText: 'General cancer type (e.g., breast, prostate, skin, colon)',
        inputType: 'text',
        validation: { required: false, maxLength: 80, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'cancer_type_label',
          dataType: 'string',
        },
      },
      {
        id: 'q08_fu_diagnosis_year',
        parentQuestionId: 'q08_cancer_diagnosis',
        displayText: 'Approximate year of diagnosis',
        inputType: 'number',
        validation: { required: false, min: 1930, max: 2026, integerOnly: true, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'cancer_diagnosis_year',
          dataType: 'integer',
        },
      },
      {
        id: 'q08_fu_treatment_status',
        parentQuestionId: 'q08_cancer_diagnosis',
        displayText: 'Current treatment or follow-up status',
        inputType: 'single_select',
        options: [
          { value: 'active_therapy', label: 'Active therapy' },
          { value: 'surveillance_remission', label: 'Completed treatment / surveillance' },
          { value: 'palliative_or_supportive', label: 'Supportive care' },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'cancer_treatment_status_detail',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q09_diabetes',
    parentQuestionId: 'q09_diabetes',
    title: 'Additional details about diabetes or prediabetes',
    description:
      'These details only affect calculations when explicitly supported by the selected statistical model.',
    trigger: (val) =>
      typeof val === 'string' &&
      ['type_1', 'type_2', 'prediabetes', 'gestational_past'].includes(val),
    fields: [
      {
        id: 'q09_fu_diagnosis_year',
        parentQuestionId: 'q09_diabetes',
        displayText: 'Approximate year of diagnosis',
        inputType: 'number',
        validation: { required: false, min: 1930, max: 2026, integerOnly: true, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'diabetes_diagnosis_year',
          dataType: 'integer',
        },
      },
      {
        id: 'q09_fu_management',
        parentQuestionId: 'q09_diabetes',
        displayText: 'Current management approach',
        inputType: 'single_select',
        options: [
          { value: 'lifestyle_only', label: 'Lifestyle and nutrition management' },
          { value: 'oral_or_non_insulin', label: 'Oral or non-insulin medication' },
          { value: 'insulin_therapy', label: 'Insulin therapy' },
          { value: 'not_managed', label: 'Not currently managed' },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'diabetes_management',
          dataType: 'categorical',
        },
      },
      {
        id: 'q09_fu_complications',
        parentQuestionId: 'q09_diabetes',
        displayText: 'Any known diabetes-related complications (e.g., neuropathy, retinopathy, kidney)?',
        inputType: 'single_select',
        options: [
          { value: 'none_known', label: 'No known complications' },
          { value: 'present', label: 'Yes, one or more complications' },
          { value: 'not_sure', label: 'Not sure', isNotSure: true },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'diabetes_complications',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q10_family_history',
    parentQuestionId: 'q10_family_history',
    title: 'Additional details about biological family history',
    description: 'Clarifies relationship and age at diagnosis if known.',
    trigger: (val) =>
      Array.isArray(val) &&
      val.some(
        (v) =>
          v !== 'neither' &&
          v !== 'not_sure' &&
          v !== 'prefer_not_to_disclose'
      ),
    fields: [
      {
        id: 'q10_fu_relative',
        parentQuestionId: 'q10_family_history',
        displayText: 'Which biological relative was affected?',
        inputType: 'multi_select',
        options: [
          { value: 'parent', label: 'Biological parent' },
          { value: 'sibling', label: 'Biological sibling' },
          { value: 'child', label: 'Biological child' },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', exclusive: true, isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'family_history_relatives',
          dataType: 'categorical_array',
        },
      },
      {
        id: 'q10_fu_age_at_diagnosis',
        parentQuestionId: 'q10_family_history',
        displayText: 'Approximate age of relative at diagnosis (if known)',
        inputType: 'number',
        validation: { required: false, min: 1, max: 110, integerOnly: true, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'family_history_diagnosis_age',
          dataType: 'integer',
        },
      },
    ],
  },
  {
    id: 'fu_q12_smoking_status',
    parentQuestionId: 'q12_smoking_status',
    title: 'Additional smoking history details',
    description: 'Duration, daily quantity, and cessation time refine tobacco exposure estimates.',
    trigger: (val) =>
      typeof val === 'string' &&
      ['former_smoker', 'occasional_smoker', 'daily_smoker'].includes(val),
    fields: [
      {
        id: 'q12_fu_years_smoked',
        parentQuestionId: 'q12_smoking_status',
        displayText: 'Approximately how many years have you smoked?',
        inputType: 'number',
        validation: { required: false, min: 0, max: 100, integerOnly: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'smoking_duration_years',
          dataType: 'integer',
        },
      },
      {
        id: 'q12_fu_cigarettes_per_day',
        parentQuestionId: 'q12_smoking_status',
        displayText: 'How many cigarettes do you typically smoke per day (or equivalent)?',
        inputType: 'number',
        validation: { required: false, min: 0, max: 100, integerOnly: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'cigarettes_per_day',
          dataType: 'integer',
        },
      },
      {
        id: 'q12_fu_years_since_quit',
        parentQuestionId: 'q12_smoking_status',
        displayText: 'If you quit, approximately how many years ago did you stop?',
        inputType: 'number',
        validation: { required: false, min: 0, max: 100, integerOnly: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'years_since_smoking_cessation',
          dataType: 'integer',
        },
        shouldShow: (parentVal) => parentVal === 'former_smoker',
      },
    ],
  },
  {
    id: 'fu_q13_vaping_nicotine',
    parentQuestionId: 'q13_vaping_nicotine',
    title: 'Additional nicotine / vaping details',
    description: 'Duration and current frequency of use.',
    trigger: (val) =>
      Array.isArray(val) &&
      val.some(
        (v) =>
          v !== 'never_used' &&
          v !== 'prefer_not_to_disclose'
      ),
    fields: [
      {
        id: 'q13_fu_years_used',
        parentQuestionId: 'q13_vaping_nicotine',
        displayText: 'Approximately how many years have you used these products?',
        inputType: 'number',
        validation: { required: false, min: 0, max: 80, integerOnly: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'non_combustible_nicotine_years',
          dataType: 'integer',
        },
      },
      {
        id: 'q13_fu_frequency',
        parentQuestionId: 'q13_vaping_nicotine',
        displayText: 'How frequently do you currently use them?',
        inputType: 'single_select',
        options: [
          { value: 'daily', label: 'Daily' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'less_than_weekly', label: 'Less than weekly' },
          { value: 'stopped', label: 'No longer using' },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'non_combustible_nicotine_frequency',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q14_alcohol_consumption',
    parentQuestionId: 'q14_alcohol_consumption',
    title: 'Additional alcohol pattern details',
    description: 'Drinking intensity per occasion and heavy episodes provide important context.',
    trigger: (val) =>
      typeof val === 'string' &&
      ['1_2_weekly', '3_6_weekly', '7_14_weekly', '15_plus_weekly', 'varies'].includes(val),
    fields: [
      {
        id: 'q14_fu_drinks_per_day',
        parentQuestionId: 'q14_alcohol_consumption',
        displayText: 'On a typical drinking day, how many standard drinks do you consume?',
        inputType: 'number',
        validation: { required: false, min: 1, max: 30, integerOnly: true, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'drinks_per_drinking_day',
          dataType: 'integer',
        },
      },
      {
        id: 'q14_fu_heavy_episodes',
        parentQuestionId: 'q14_alcohol_consumption',
        displayText: 'How often do you have a heavy drinking episode?',
        inputType: 'single_select',
        options: [
          { value: 'never', label: 'Never' },
          { value: 'less_than_monthly', label: 'Less than once a month' },
          { value: 'monthly', label: 'Monthly' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'several_times_weekly', label: 'Several times per week' },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'heavy_drinking_frequency',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q21_sleep_difficulties',
    parentQuestionId: 'q21_sleep_difficulties',
    title: 'Additional sleep treatment and frequency details',
    description: 'Helps distinguish treated disorders from untreated sleep disruption.',
    trigger: (val) =>
      Array.isArray(val) &&
      val.some(
        (v) =>
          v !== 'no_known_difficulties' &&
          v !== 'not_sure' &&
          v !== 'prefer_not_to_disclose'
      ),
    fields: [
      {
        id: 'q21_fu_treatment',
        parentQuestionId: 'q21_sleep_difficulties',
        displayText:
          'For diagnosed disorders, do you currently receive treatment or use a prescribed device or therapy (e.g., CPAP)?',
        inputType: 'single_select',
        options: [
          { value: 'yes_treated', label: 'Yes, currently receiving treatment or therapy' },
          { value: 'no_not_treated', label: 'No, not currently treated' },
          { value: 'not_applicable', label: 'Not diagnosed with a disorder' },
          { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'sleep_disorder_treatment',
          dataType: 'categorical',
        },
      },
      {
        id: 'q21_fu_difficulty_frequency',
        parentQuestionId: 'q21_sleep_difficulties',
        displayText: 'For non-diagnosed sleep difficulties, how frequently do they occur?',
        inputType: 'single_select',
        options: [
          { value: '1_2_nights_week', label: '1–2 nights per week' },
          { value: '3_4_nights_week', label: '3–4 nights per week' },
          { value: 'almost_every_night', label: 'Almost every night' },
          { value: 'not_applicable', label: 'Not applicable' },
        ],
        validation: { required: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'sleep_difficulty_frequency',
          dataType: 'categorical',
        },
      },
    ],
  },
  {
    id: 'fu_q25_environmental_hazards',
    parentQuestionId: 'q25_environmental_hazards',
    title: 'Additional environmental or occupational exposure details',
    description: 'Exposure type, frequency, and approximate duration in years.',
    trigger: (val) =>
      typeof val === 'string' &&
      [
        'occasional_traffic_pollutants',
        'regular_moderate',
        'frequent_industrial_smoke',
        'significant_prolonged',
      ].includes(val),
    fields: [
      {
        id: 'q25_fu_exposure_type',
        parentQuestionId: 'q25_environmental_hazards',
        displayText: 'Primary type of exposure (e.g., outdoor air pollution, industrial dust, fumes)',
        inputType: 'text',
        validation: { required: false, maxLength: 100, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'environmental_exposure_type',
          dataType: 'string',
        },
      },
      {
        id: 'q25_fu_exposure_years',
        parentQuestionId: 'q25_environmental_hazards',
        displayText: 'Approximately how many years have you experienced this exposure?',
        inputType: 'number',
        validation: { required: false, min: 0, max: 90, integerOnly: false, allowSkip: true },
        statisticalVariableMapping: {
          variableName: 'environmental_exposure_years',
          dataType: 'integer',
        },
      },
    ],
  },
];

function buildStandardCategoricalNormalizer(
  questionId: string,
  variableName: string
) {
  return (
    rawValue: RawQuestionValue,
    skipped = false,
    followUpAnswers?: Record<string, RawQuestionValue>
  ): NormalizedAnswerValue => {
    if (skipped || rawValue === null || rawValue === undefined || rawValue === '') {
      return {
        questionId,
        variableName,
        status: 'skipped',
        normalizedValue: null,
      };
    }
    if (rawValue === 'prefer_not_to_disclose') {
      return {
        questionId,
        variableName,
        status: 'prefer_not_to_disclose',
        normalizedValue: null,
      };
    }
    if (rawValue === 'not_sure') {
      return {
        questionId,
        variableName,
        status: 'not_sure',
        normalizedValue: null,
      };
    }
    return {
      questionId,
      variableName,
      status: 'answered',
      normalizedValue: String(rawValue),
      followUps: followUpAnswers,
    };
  };
}

function buildMultiSelectNormalizer(questionId: string, variableName: string) {
  return (
    rawValue: RawQuestionValue,
    skipped = false,
    followUpAnswers?: Record<string, RawQuestionValue>
  ): NormalizedAnswerValue => {
    if (skipped || !Array.isArray(rawValue) || rawValue.length === 0) {
      return {
        questionId,
        variableName,
        status: 'skipped',
        normalizedValue: null,
      };
    }
    if (rawValue.includes('prefer_not_to_disclose')) {
      return {
        questionId,
        variableName,
        status: 'prefer_not_to_disclose',
        normalizedValue: null,
      };
    }
    if (rawValue.includes('not_sure')) {
      return {
        questionId,
        variableName,
        status: 'not_sure',
        normalizedValue: null,
      };
    }
    return {
      questionId,
      variableName,
      status: 'answered',
      normalizedValue: [...rawValue],
      followUps: followUpAnswers,
    };
  };
}

export const PRIMARY_QUESTIONS: PrimaryQuestionDefinition[] = [
  // SECTION 1 — Personal and demographic information
  {
    id: 'q01_age',
    number: 1,
    category: 'personal_demographic',
    displayText: 'How old are you?',
    supportingExplanation: {
      description:
        'Enter your current age in completed years. Your age helps determine the appropriate population mortality baseline.',
      whyItMatters:
        'Age is the strongest baseline determinant in actuarial life tables because annual mortality probabilities vary continuously across each year of life.',
      additionalClarification: [
        'We collect age in completed years rather than your exact date of birth to protect privacy.',
      ],
    },
    inputType: 'number',
    validation: {
      required: true,
      min: 18,
      max: 115,
      integerOnly: true,
      helperConstraintText: 'Enter an integer age in completed years (18–115).',
    },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'age_years',
      domain: 'personal_demographic',
      dataType: 'integer',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: (rawValue, skipped = false) => {
      if (skipped || rawValue === null || rawValue === '' || typeof rawValue !== 'number' || Number.isNaN(rawValue)) {
        return {
          questionId: 'q01_age',
          variableName: 'age_years',
          status: 'skipped',
          normalizedValue: null,
        };
      }
      return {
        questionId: 'q01_age',
        variableName: 'age_years',
        status: 'answered',
        normalizedValue: Math.floor(rawValue),
      };
    },
  },
  {
    id: 'q02_sex_assigned_at_birth',
    number: 2,
    category: 'personal_demographic',
    displayText: 'What sex were you assigned at birth?',
    supportingExplanation: {
      description:
        'This information may be used to select the appropriate reference population for actuarial calculations. It is not a judgment about gender identity.',
      whyItMatters:
        'National and global actuarial mortality tables are typically published by biological sex classification. Intersex or undisclosed answers are never silently reclassified as male or female.',
    },
    inputType: 'single_select',
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'intersex', label: 'Intersex' },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: {
      required: true,
      allowPreferNotToDisclose: true,
    },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'sex_assigned_at_birth',
      domain: 'personal_demographic',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
      notes: 'Calculation engine must not silently reclassify intersex or undisclosed as male or female.',
    },
    normalizeAnswer: (rawValue, skipped = false) => {
      if (skipped || !rawValue) {
        return {
          questionId: 'q02_sex_assigned_at_birth',
          variableName: 'sex_assigned_at_birth',
          status: 'skipped',
          normalizedValue: null,
        };
      }
      if (rawValue === 'prefer_not_to_disclose') {
        return {
          questionId: 'q02_sex_assigned_at_birth',
          variableName: 'sex_assigned_at_birth',
          status: 'prefer_not_to_disclose',
          normalizedValue: 'prefer_not_to_disclose',
        };
      }
      if (rawValue === 'not_sure') {
        return {
          questionId: 'q02_sex_assigned_at_birth',
          variableName: 'sex_assigned_at_birth',
          status: 'not_sure',
          normalizedValue: 'not_sure',
        };
      }
      return {
        questionId: 'q02_sex_assigned_at_birth',
        variableName: 'sex_assigned_at_birth',
        status: 'answered',
        normalizedValue: String(rawValue),
      };
    },
  },
  {
    id: 'q03_country_residence',
    number: 3,
    category: 'personal_demographic',
    displayText: 'Which country do you currently live in?',
    supportingExplanation: {
      description:
        'Mortality rates, healthcare access, environmental exposures, and population health patterns vary across countries.',
      whyItMatters:
        'Selecting your country (and optional state, province, or region) lets the engine verify whether a matched population mortality dataset exists.',
    },
    inputType: 'country_select',
    validation: {
      required: true,
      helperConstraintText: 'Select a country of residence to verify mortality dataset availability.',
    },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'country_region',
      domain: 'personal_demographic',
      dataType: 'country_region',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: (rawValue, skipped = false) => {
      if (
        skipped ||
        !rawValue ||
        typeof rawValue !== 'object' ||
        Array.isArray(rawValue) ||
        !('countryCode' in rawValue) ||
        !rawValue.countryCode
      ) {
        return {
          questionId: 'q03_country_residence',
          variableName: 'country_region',
          status: 'skipped',
          normalizedValue: null,
        };
      }
      const val = rawValue as CountryResponseValue;
      return {
        questionId: 'q03_country_residence',
        variableName: 'country_region',
        status: 'answered',
        normalizedValue: {
          countryCode: val.countryCode,
          region: val.region?.trim() ? val.region.trim() : null,
        },
      };
    },
  },
  {
    id: 'q04_postal_code',
    number: 4,
    category: 'personal_demographic',
    displayText: 'What is your ZIP code or postal code?',
    supportingExplanation: {
      description:
        'Your approximate geographic location can help identify regional health and environmental differences.',
      whyItMatters:
        'Postal codes allow regional context without ever collecting street addresses or precise GPS coordinates.',
    },
    inputType: 'text',
    validation: {
      required: false,
      maxLength: 20,
      allowPreferNotToDisclose: true,
      allowSkip: true,
    },
    optional: true,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'postal_code',
      domain: 'personal_demographic',
      dataType: 'string',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: (rawValue, skipped = false) => {
      if (skipped || !rawValue) {
        return {
          questionId: 'q04_postal_code',
          variableName: 'postal_code',
          status: 'skipped',
          normalizedValue: null,
        };
      }
      if (typeof rawValue === 'object' && !Array.isArray(rawValue) && 'preferNotToDisclose' in rawValue) {
        const postalVal = rawValue as PostalResponseValue;
        if (postalVal.preferNotToDisclose) {
          return {
            questionId: 'q04_postal_code',
            variableName: 'postal_code',
            status: 'prefer_not_to_disclose',
            normalizedValue: null,
          };
        }
        const cleaned = postalVal.postalCode?.trim() ?? '';
        if (!cleaned) {
          return {
            questionId: 'q04_postal_code',
            variableName: 'postal_code',
            status: 'skipped',
            normalizedValue: null,
          };
        }
        return {
          questionId: 'q04_postal_code',
          variableName: 'postal_code',
          status: 'answered',
          normalizedValue: cleaned,
        };
      }
      return {
        questionId: 'q04_postal_code',
        variableName: 'postal_code',
        status: 'answered',
        normalizedValue: String(rawValue).trim(),
      };
    },
  },

  // SECTION 2 — Medical history and health background
  {
    id: 'q05_overall_health',
    number: 5,
    category: 'medical_history',
    displayText: 'How would you describe your overall health right now?',
    supportingExplanation: {
      description:
        'Consider your physical health, energy levels, daily functioning, and general well-being.',
      whyItMatters:
        'Self-rated health is a well-studied global summary indicator across population cohort studies that captures functional status beyond individual diagnoses.',
    },
    inputType: 'single_select',
    options: [
      { value: 'excellent', label: 'Excellent' },
      { value: 'very_good', label: 'Very good' },
      { value: 'good', label: 'Good' },
      { value: 'fair', label: 'Fair' },
      { value: 'poor', label: 'Poor' },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'self_rated_health',
      domain: 'medical_history',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q05_overall_health', 'self_rated_health'),
  },
  {
    id: 'q06_chronic_conditions',
    number: 6,
    category: 'medical_history',
    displayText: 'Have you been diagnosed with any chronic medical conditions?',
    supportingExplanation: {
      description:
        'Select any medical conditions that have been diagnosed by a healthcare professional.',
      whyItMatters:
        'Chronic cardiovascular, renal, respiratory, hepatic, autoimmune, and neurological conditions carry distinct population hazard profiles depending on management.',
    },
    inputType: 'multi_select',
    options: [
      { value: 'hypertension', label: 'High blood pressure (hypertension)' },
      { value: 'chronic_kidney_disease', label: 'Chronic kidney disease' },
      { value: 'chronic_respiratory_copd', label: 'Chronic respiratory disease, including COPD' },
      { value: 'asthma', label: 'Asthma' },
      { value: 'chronic_liver_disease', label: 'Chronic liver disease' },
      { value: 'autoimmune_inflammatory', label: 'Autoimmune or inflammatory disease' },
      { value: 'neurological_condition', label: 'Neurological condition' },
      { value: 'other_chronic_condition', label: 'Other chronic medical condition' },
      { value: 'none_of_the_above', label: 'None of the above', exclusive: true },
      { value: 'not_sure', label: 'Not sure', exclusive: true, isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', exclusive: true, isUndisclosed: true },
    ],
    validation: { required: true, minSelections: 1, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q06_chronic_conditions'],
    statisticalVariableMapping: {
      variableName: 'chronic_conditions',
      domain: 'medical_history',
      dataType: 'categorical_array',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildMultiSelectNormalizer('q06_chronic_conditions', 'chronic_conditions'),
  },
  {
    id: 'q07_cardiovascular_event',
    number: 7,
    category: 'medical_history',
    displayText: 'Have you ever experienced a serious cardiovascular event?',
    supportingExplanation: {
      description:
        'Cardiovascular events can be important indicators of long-term health risk.',
      whyItMatters:
        'Prior myocardial infarction, stroke, or heart failure significantly shifts baseline cardiovascular hazard in epidemiological survival models.',
    },
    inputType: 'multi_select',
    options: [
      { value: 'heart_attack', label: 'Heart attack' },
      { value: 'stroke', label: 'Stroke' },
      { value: 'heart_failure', label: 'Heart failure' },
      { value: 'serious_heart_procedure', label: 'Serious heart-related hospitalization or procedure' },
      { value: 'more_than_one', label: 'More than one of the above' },
      { value: 'none_of_the_above', label: 'None of the above', exclusive: true },
      { value: 'not_sure', label: 'Not sure', exclusive: true, isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', exclusive: true, isUndisclosed: true },
    ],
    validation: { required: true, minSelections: 1, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q07_cardiovascular_event'],
    statisticalVariableMapping: {
      variableName: 'cardiovascular_event_history',
      domain: 'medical_history',
      dataType: 'categorical_array',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildMultiSelectNormalizer('q07_cardiovascular_event', 'cardiovascular_event_history'),
  },
  {
    id: 'q08_cancer_diagnosis',
    number: 8,
    category: 'medical_history',
    displayText: 'Have you ever been diagnosed with cancer?',
    supportingExplanation: {
      description:
        'This information helps distinguish between current cancer-related health circumstances and a previous cancer diagnosis.',
      whyItMatters:
        'Active cancer treatment versus long-term remission carries markedly different population survival curves.',
    },
    inputType: 'single_select',
    options: [
      { value: 'current_treatment', label: 'Yes, currently undergoing treatment' },
      { value: 'previous_remission', label: 'Yes, previously diagnosed and currently in remission' },
      { value: 'previous_no_treatment', label: 'Yes, previously diagnosed but no longer receiving treatment' },
      { value: 'never_diagnosed', label: 'No, never diagnosed' },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q08_cancer_diagnosis'],
    statisticalVariableMapping: {
      variableName: 'cancer_history_status',
      domain: 'medical_history',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q08_cancer_diagnosis', 'cancer_history_status'),
  },
  {
    id: 'q09_diabetes',
    number: 9,
    category: 'medical_history',
    displayText: 'Have you ever been diagnosed with diabetes or prediabetes?',
    supportingExplanation: {
      description: 'Diabetes and prediabetes can influence long-term health outcomes.',
      whyItMatters:
        'Glycemic history interacts with cardiovascular and renal health trajectories across adult age groups.',
    },
    inputType: 'single_select',
    options: [
      { value: 'type_1', label: 'Type 1 diabetes' },
      { value: 'type_2', label: 'Type 2 diabetes' },
      { value: 'prediabetes', label: 'Prediabetes' },
      { value: 'gestational_past', label: 'Gestational diabetes in the past' },
      { value: 'no', label: 'No' },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q09_diabetes'],
    statisticalVariableMapping: {
      variableName: 'diabetes_status',
      domain: 'medical_history',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q09_diabetes', 'diabetes_status'),
  },
  {
    id: 'q10_family_history',
    number: 10,
    category: 'medical_history',
    displayText:
      'Does your immediate biological family have a history of serious disease at a relatively young age?',
    supportingExplanation: {
      description:
        'Family history can provide additional context about inherited and shared health risks.',
      whyItMatters:
        'Premature cardiovascular events or early-onset cancers in first-degree relatives reflect shared genetic or environmental predisposition.',
      additionalClarification: [
        'Cardiovascular disease before age 55 in male relatives',
        'Cardiovascular disease before age 65 in female relatives',
        'Cancer diagnosed before age 50',
      ],
    },
    inputType: 'multi_select',
    options: [
      { value: 'premature_cvd', label: 'Heart attack or stroke at an unusually young age' },
      { value: 'early_cancer', label: 'Cancer diagnosed at an unusually young age' },
      { value: 'both_cvd_and_cancer', label: 'Both cardiovascular disease and cancer' },
      { value: 'neither', label: 'Neither', exclusive: true },
      { value: 'not_sure', label: 'Not sure', exclusive: true, isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', exclusive: true, isUndisclosed: true },
    ],
    validation: { required: false, allowSkip: true, allowPreferNotToDisclose: true },
    optional: true,
    conditionalFollowUpIds: ['fu_q10_family_history'],
    statisticalVariableMapping: {
      variableName: 'family_premature_disease_history',
      domain: 'medical_history',
      dataType: 'categorical_array',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildMultiSelectNormalizer('q10_family_history', 'family_premature_disease_history'),
  },
  {
    id: 'q11_preventive_healthcare',
    number: 11,
    category: 'medical_history',
    displayText: 'How often do you receive routine preventive healthcare?',
    supportingExplanation: {
      description:
        'This includes routine checkups, recommended health screenings, and preventive appointments when accessible.',
      whyItMatters:
        'Preventive screening supports early detection of hypertension, dyslipidemia, and treatable cancers.',
    },
    inputType: 'single_select',
    options: [
      { value: 'regularly', label: 'Regularly, according to recommended intervals' },
      { value: 'occasionally', label: 'Occasionally, but not consistently' },
      { value: 'when_symptomatic', label: 'Mostly when I experience symptoms' },
      { value: 'rarely_or_never', label: 'Rarely or never' },
      { value: 'difficulty_accessing', label: 'I have difficulty accessing healthcare' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: false, allowSkip: true, allowPreferNotToDisclose: true },
    optional: true,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'preventive_healthcare_frequency',
      domain: 'medical_history',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q11_preventive_healthcare',
      'preventive_healthcare_frequency'
    ),
  },

  // SECTION 3 — Lifestyle and behavioral habits
  {
    id: 'q12_smoking_status',
    number: 12,
    category: 'lifestyle_behavioral',
    displayText: 'What is your current cigarette or combustible tobacco smoking status?',
    supportingExplanation: {
      description:
        'Include cigarettes, cigars, pipes, and other combustible tobacco products.',
      whyItMatters:
        'Combustible tobacco exposure is one of the largest modifiable contributors to all-cause mortality in population studies, with risk declining steadily after cessation.',
    },
    inputType: 'single_select',
    options: [
      { value: 'never_smoked', label: 'Never smoked' },
      { value: 'former_smoker', label: 'Previously smoked but quit' },
      { value: 'occasional_smoker', label: 'Smoke occasionally' },
      { value: 'daily_smoker', label: 'Smoke daily' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q12_smoking_status'],
    statisticalVariableMapping: {
      variableName: 'smoking_status',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q12_smoking_status', 'smoking_status'),
  },
  {
    id: 'q13_vaping_nicotine',
    number: 13,
    category: 'lifestyle_behavioral',
    displayText: 'Do you currently use vaping or smokeless nicotine products?',
    supportingExplanation: {
      description:
        'Include nicotine vaping devices, electronic cigarettes, nicotine pouches, chewing tobacco, and similar products.',
      whyItMatters:
        'Separating combustible tobacco from non-combustible nicotine exposures allows models to track distinct exposure profiles accurately.',
    },
    inputType: 'multi_select',
    options: [
      { value: 'never_used', label: 'Never used these products', exclusive: true },
      { value: 'former_user', label: 'Previously used them but stopped' },
      { value: 'occasional_vaping', label: 'Occasionally use nicotine vaping products' },
      { value: 'regular_vaping', label: 'Regularly use nicotine vaping products' },
      { value: 'smokeless_nicotine', label: 'Use smokeless tobacco or nicotine products' },
      { value: 'multiple_products', label: 'Use multiple types of these products' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', exclusive: true, isUndisclosed: true },
    ],
    validation: { required: true, minSelections: 1, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q13_vaping_nicotine'],
    statisticalVariableMapping: {
      variableName: 'non_combustible_nicotine_status',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical_array',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildMultiSelectNormalizer(
      'q13_vaping_nicotine',
      'non_combustible_nicotine_status'
    ),
  },
  {
    id: 'q14_alcohol_consumption',
    number: 14,
    category: 'lifestyle_behavioral',
    displayText: 'How much alcohol do you typically consume?',
    supportingExplanation: {
      description:
        'Think about your typical weekly alcohol consumption, rather than an unusually light or heavy week.',
      whyItMatters:
        'Both total weekly alcohol volume and episodic heavy drinking influence hepatic, cardiovascular, and injury-related mortality patterns.',
      additionalClarification: [
        'A standard drink is defined by local public health guidelines (for example, in the United States, one standard drink contains approximately 14 grams of pure alcohol).',
      ],
    },
    inputType: 'single_select',
    options: [
      { value: 'none', label: 'I do not consume alcohol' },
      { value: '1_2_weekly', label: '1–2 standard drinks per week' },
      { value: '3_6_weekly', label: '3–6 standard drinks per week' },
      { value: '7_14_weekly', label: '7–14 standard drinks per week' },
      { value: '15_plus_weekly', label: '15 or more standard drinks per week' },
      { value: 'varies', label: 'My consumption varies considerably' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q14_alcohol_consumption'],
    statisticalVariableMapping: {
      variableName: 'alcohol_weekly_tier',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q14_alcohol_consumption',
      'alcohol_weekly_tier'
    ),
  },
  {
    id: 'q15_physical_activity',
    number: 15,
    category: 'lifestyle_behavioral',
    displayText: 'How much moderate-to-vigorous physical activity do you typically complete each week?',
    supportingExplanation: {
      description:
        'Include activities such as brisk walking, cycling, swimming, running, sports, and other activities that noticeably increase your breathing or heart rate.',
      whyItMatters:
        'Aerobic activity volume consistently shows strong dose-response associations with cardiorespiratory fitness and long-term survival.',
      additionalClarification: [
        'Vigorous activity should be accounted for differently from moderate activity when calculating total activity minutes.',
      ],
    },
    inputType: 'single_select',
    options: [
      { value: 'none', label: 'None' },
      { value: 'lt_60_min', label: 'Less than 60 minutes per week' },
      { value: '60_149_min', label: '60–149 minutes per week' },
      { value: '150_299_min', label: '150–299 minutes per week' },
      { value: '300_plus_min', label: '300 or more minutes per week' },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
    ],
    validation: { required: true },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'aerobic_activity_weekly_tier',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q15_physical_activity',
      'aerobic_activity_weekly_tier'
    ),
  },
  {
    id: 'q16_strength_training',
    number: 16,
    category: 'lifestyle_behavioral',
    displayText: 'How frequently do you participate in strength-training activities?',
    supportingExplanation: {
      description:
        'Include weightlifting, resistance exercises, bodyweight training, and other activities that strengthen major muscle groups.',
      whyItMatters:
        'Muscle-strengthening activity supports metabolic health, bone density, and physical resilience in aging independent of aerobic exercise.',
    },
    inputType: 'single_select',
    options: [
      { value: 'never', label: 'Never' },
      { value: 'lt_once_week', label: 'Less than once per week' },
      { value: 'once_week', label: 'Once per week' },
      { value: 'twice_week', label: 'Twice per week' },
      { value: 'three_plus_week', label: 'Three or more times per week' },
    ],
    validation: { required: true },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'strength_training_frequency',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q16_strength_training',
      'strength_training_frequency'
    ),
  },
  {
    id: 'q17_sitting_time',
    number: 17,
    category: 'lifestyle_behavioral',
    displayText: 'Approximately how many hours do you spend sitting on a typical day?',
    supportingExplanation: {
      description:
        'Include time spent sitting at work, using a computer, watching television, gaming, driving, and other sedentary activities while awake.',
      whyItMatters:
        'Prolonged daily sedentary time can interact with physical activity levels in shaping cardiometabolic risk.',
    },
    inputType: 'single_select',
    options: [
      { value: 'lt_4_hours', label: 'Less than 4 hours' },
      { value: '4_6_hours', label: '4–6 hours' },
      { value: '6_8_hours', label: 'More than 6–8 hours' },
      { value: '8_10_hours', label: 'More than 8–10 hours' },
      { value: 'gt_10_hours', label: 'More than 10 hours' },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
    ],
    validation: { required: true },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'daily_sitting_tier',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q17_sitting_time', 'daily_sitting_tier'),
  },
  {
    id: 'q18_eating_habits',
    number: 18,
    category: 'lifestyle_behavioral',
    displayText: 'How would you describe your typical eating habits?',
    supportingExplanation: {
      description:
        'Consider the foods you regularly eat, including fruit, vegetables, whole grains, protein sources, processed foods, and sugary foods.',
      whyItMatters:
        'Overall dietary quality correlates with long-term cardiovascular, metabolic, and inflammatory health patterns.',
    },
    inputType: 'single_select',
    options: [
      { value: 'primarily_whole_foods', label: 'Primarily whole foods with a varied, balanced diet' },
      { value: 'generally_balanced', label: 'Generally balanced, with occasional processed foods' },
      { value: 'mixed_diet', label: 'A mixture of nutritious and heavily processed foods' },
      { value: 'frequent_ultra_processed', label: 'Frequently consume fast food or ultra-processed foods' },
      { value: 'predominantly_processed', label: 'Predominantly consume processed or convenience foods' },
      { value: 'varies_considerably', label: 'My eating habits vary considerably' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'diet_quality_tier',
      domain: 'lifestyle_behavioral',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q18_eating_habits', 'diet_quality_tier'),
  },

  // SECTION 4 — Physical condition, sleep, and psychological well-being
  {
    id: 'q19_height_weight',
    number: 19,
    category: 'physical_sleep_psychological',
    displayText: 'What are your current height and weight?',
    supportingExplanation: {
      description:
        'Your height and weight can be used to calculate body mass index (BMI), which is a screening measure and does not independently establish an individual’s health status.',
      whyItMatters:
        'Normalized anthropometric measurements may be evaluated alongside age, physical activity, and metabolic factors without serving as a standalone predictor or diagnosis.',
    },
    inputType: 'measurement',
    validation: {
      required: false,
      allowPreferNotToDisclose: true,
      allowSkip: true,
      helperConstraintText:
        'Choose Metric (cm / kg) or Imperial (ft/in / lbs), or select Prefer not to disclose.',
    },
    optional: true,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'anthropometrics_metric',
      domain: 'physical_sleep_psychological',
      dataType: 'anthropometric',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
      notes: 'BMI is a screening measure only and must not be treated as a standalone predictor or diagnosis.',
    },
    normalizeAnswer: (rawValue, skipped = false) => {
      if (skipped || !rawValue || typeof rawValue !== 'object' || Array.isArray(rawValue)) {
        return {
          questionId: 'q19_height_weight',
          variableName: 'anthropometrics_metric',
          status: 'skipped',
          normalizedValue: null,
        };
      }
      const m = rawValue as MeasurementResponseValue;
      if (m.preferNotToDisclose) {
        return {
          questionId: 'q19_height_weight',
          variableName: 'anthropometrics_metric',
          status: 'prefer_not_to_disclose',
          normalizedValue: null,
        };
      }

      let heightCm: number | null = null;
      let weightKg: number | null = null;

      if (m.unitSystem === 'metric') {
        if (typeof m.heightCm === 'number' && m.heightCm > 0) heightCm = m.heightCm;
        if (typeof m.weightKg === 'number' && m.weightKg > 0) weightKg = m.weightKg;
      } else {
        const feet = typeof m.heightFeet === 'number' ? m.heightFeet : 0;
        const inches = typeof m.heightInches === 'number' ? m.heightInches : 0;
        const totalInches = feet * 12 + inches;
        if (totalInches > 0) heightCm = Number((totalInches * 2.54).toFixed(1));
        if (typeof m.weightLbs === 'number' && m.weightLbs > 0) {
          weightKg = Number((m.weightLbs * 0.45359237).toFixed(1));
        }
      }

      if (heightCm === null || weightKg === null) {
        return {
          questionId: 'q19_height_weight',
          variableName: 'anthropometrics_metric',
          status: 'skipped',
          normalizedValue: null,
        };
      }

      const heightM = heightCm / 100;
      const screeningBmi = Number((weightKg / (heightM * heightM)).toFixed(1));

      return {
        questionId: 'q19_height_weight',
        variableName: 'anthropometrics_metric',
        status: 'answered',
        normalizedValue: {
          heightCm,
          weightKg,
          screeningBmi,
        },
      };
    },
  },
  {
    id: 'q20_sleep_duration',
    number: 20,
    category: 'physical_sleep_psychological',
    displayText: 'How many hours of sleep do you usually get each night?',
    supportingExplanation: {
      description: 'Consider your average sleep duration over a typical week.',
      whyItMatters:
        'Both habitually short and unusually prolonged sleep durations show U-shaped associations in population sleep cohorts.',
    },
    inputType: 'single_select',
    options: [
      { value: 'lt_5_hours', label: 'Less than 5 hours' },
      { value: '5_5_9_hours', label: '5–5.9 hours' },
      { value: '6_6_9_hours', label: '6–6.9 hours' },
      { value: '7_9_hours', label: '7–9 hours' },
      { value: 'gt_9_hours', label: 'More than 9 hours' },
      { value: 'varies', label: 'My sleep schedule varies considerably' },
    ],
    validation: { required: true },
    optional: false,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'sleep_duration_tier',
      domain: 'physical_sleep_psychological',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q20_sleep_duration', 'sleep_duration_tier'),
  },
  {
    id: 'q21_sleep_difficulties',
    number: 21,
    category: 'physical_sleep_psychological',
    displayText: 'Do you experience sleep-related difficulties or have a diagnosed sleep disorder?',
    supportingExplanation: {
      description:
        'Consider diagnosed sleep conditions as well as persistent difficulties with sleep quality.',
      whyItMatters:
        'Untreated obstructive sleep apnea and chronic sleep disruption affect cardiovascular and metabolic recovery.',
    },
    inputType: 'multi_select',
    options: [
      { value: 'sleep_apnea', label: 'Diagnosed obstructive sleep apnea' },
      { value: 'insomnia', label: 'Diagnosed insomnia' },
      { value: 'other_sleep_disorder', label: 'Another diagnosed sleep disorder' },
      { value: 'difficulty_falling_asleep', label: 'Frequent difficulty falling asleep' },
      { value: 'difficulty_staying_asleep', label: 'Frequent difficulty staying asleep' },
      { value: 'wake_unrested', label: 'Frequently wake up feeling unrested' },
      { value: 'no_known_difficulties', label: 'No known sleep-related difficulties', exclusive: true },
      { value: 'not_sure', label: 'Not sure', exclusive: true, isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', exclusive: true, isUndisclosed: true },
    ],
    validation: { required: true, minSelections: 1, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q21_sleep_difficulties'],
    statisticalVariableMapping: {
      variableName: 'sleep_disorder_profile',
      domain: 'physical_sleep_psychological',
      dataType: 'categorical_array',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildMultiSelectNormalizer('q21_sleep_difficulties', 'sleep_disorder_profile'),
  },
  {
    id: 'q22_psychological_stress',
    number: 22,
    category: 'physical_sleep_psychological',
    displayText: 'How frequently do you experience significant psychological stress or emotional distress?',
    supportingExplanation: {
      description:
        'Consider prolonged stress, emotional strain, and difficulties that regularly affect your daily life.',
      whyItMatters:
        'Chronic psychological stress influences blood pressure, sleep architecture, and health behaviors over time.',
    },
    inputType: 'single_select',
    options: [
      { value: 'rarely', label: 'Rarely' },
      { value: 'occasionally', label: 'Occasionally' },
      { value: 'frequently', label: 'Frequently' },
      { value: 'almost_every_day', label: 'Almost every day' },
      { value: 'varies_significantly', label: 'My stress levels vary significantly' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: false, allowSkip: true, allowPreferNotToDisclose: true },
    optional: true,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'chronic_stress_frequency',
      domain: 'physical_sleep_psychological',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q22_psychological_stress',
      'chronic_stress_frequency'
    ),
  },
  {
    id: 'q23_social_support',
    number: 23,
    category: 'physical_sleep_psychological',
    displayText: 'How would you describe your current level of social support?',
    supportingExplanation: {
      description:
        'Think about whether you have people you can rely on for emotional support, practical help, or meaningful social interaction.',
      whyItMatters:
        'Social isolation and strong community ties show consistent associations with long-term health outcomes across epidemiological cohorts.',
    },
    inputType: 'single_select',
    options: [
      { value: 'strong_support', label: 'Strong support network' },
      { value: 'moderate_support', label: 'Moderate support network' },
      { value: 'limited_support', label: 'Limited support network' },
      { value: 'very_little_support', label: 'Very little social interaction or support' },
      { value: 'frequently_isolated', label: 'I frequently feel socially isolated' },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: false, allowSkip: true, allowPreferNotToDisclose: true },
    optional: true,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'social_support_tier',
      domain: 'physical_sleep_psychological',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer('q23_social_support', 'social_support_tier'),
  },

  // SECTION 5 — Socioeconomic and environmental factors
  {
    id: 'q24_financial_stability',
    number: 24,
    category: 'socioeconomic_environmental',
    displayText:
      'How would you describe your current financial stability and access to essential resources?',
    supportingExplanation: {
      description:
        'Consider your ability to consistently access housing, nutritious food, transportation, basic necessities, and healthcare.',
      whyItMatters:
        'Access to stable housing, nutrition, and healthcare strongly shapes population-level health disparities.',
    },
    inputType: 'single_select',
    options: [
      {
        value: 'comfortable_consistent',
        label: 'Financially comfortable, with consistent access to essential resources',
      },
      {
        value: 'generally_stable',
        label: 'Generally stable, with occasional financial difficulties',
      },
      { value: 'frequent_strain', label: 'Frequent financial strain' },
      {
        value: 'regularly_struggle_basics',
        label: 'Regularly struggle to afford basic necessities',
      },
      {
        value: 'unable_access_healthcare',
        label: 'Frequently unable to access necessary healthcare or resources',
      },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: false, allowSkip: true, allowPreferNotToDisclose: true },
    optional: true,
    conditionalFollowUpIds: [],
    statisticalVariableMapping: {
      variableName: 'resource_stability_tier',
      domain: 'socioeconomic_environmental',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q24_financial_stability',
      'resource_stability_tier'
    ),
  },
  {
    id: 'q25_environmental_hazards',
    number: 25,
    category: 'socioeconomic_environmental',
    displayText: 'How much exposure do you have to environmental or occupational hazards?',
    supportingExplanation: {
      description:
        'Consider pollution, air quality, workplace exposure, hazardous materials, and other environmental conditions that may affect your health over time.',
      whyItMatters:
        'Long-term exposure to particulate matter, industrial dust, or toxic substances contributes to respiratory and cardiovascular risk.',
    },
    inputType: 'single_select',
    options: [
      { value: 'minimal', label: 'Minimal exposure' },
      {
        value: 'occasional_traffic_pollutants',
        label: 'Occasional exposure to traffic pollution or environmental pollutants',
      },
      {
        value: 'regular_moderate',
        label: 'Regular exposure to moderate pollution or workplace hazards',
      },
      {
        value: 'frequent_industrial_smoke',
        label: 'Frequent exposure to industrial chemicals, dust, smoke, or other hazardous substances',
      },
      {
        value: 'significant_prolonged',
        label: 'Significant or prolonged occupational/environmental exposure',
      },
      { value: 'not_sure', label: 'Not sure', isNotSure: true },
      { value: 'prefer_not_to_disclose', label: 'Prefer not to disclose', isUndisclosed: true },
    ],
    validation: { required: true, allowPreferNotToDisclose: true },
    optional: false,
    conditionalFollowUpIds: ['fu_q25_environmental_hazards'],
    statisticalVariableMapping: {
      variableName: 'environmental_hazard_tier',
      domain: 'socioeconomic_environmental',
      dataType: 'categorical',
      missingValueSemantics: 'explicit_undisclosed_or_missing_never_negative',
    },
    normalizeAnswer: buildStandardCategoricalNormalizer(
      'q25_environmental_hazards',
      'environmental_hazard_tier'
    ),
  },
];

export function getFollowUpsForQuestion(
  questionId: string,
  rawValue: RawQuestionValue
): ConditionalFollowUpDefinition[] {
  return CONDITIONAL_FOLLOW_UPS.filter(
    (fu) => fu.parentQuestionId === questionId && fu.trigger(rawValue)
  );
}
