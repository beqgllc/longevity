export type AppRoute =
  | 'home'
  | 'assessment'
  | 'results'
  | 'methodology'
  | 'premium'
  | 'faq'
  | 'settings'
  | 'privacy'
  | 'terms'
  | 'design-system';

export type SupportedLanguage = 'en' | 'es' | 'fr' | 'zh-CN' | 'ru';

export type ThemePreference = 'auto' | 'light' | 'dark';

export type ResolvedTheme = 'light' | 'dark';

export type TextScale = 'standard' | 'large' | 'xlarge';

export type MotionPreference = 'auto' | 'reduce';

export interface UserPreferences {
  language: SupportedLanguage;
  theme: ThemePreference;
  textScale: TextScale;
  motion: MotionPreference;
  highContrast: boolean;
}

/**
 * Questionnaire Module Boundary (UI only, zero calculation logic)
 */
export type QuestionInputKind =
  | 'single-choice'
  | 'multi-choice'
  | 'numeric'
  | 'range'
  | 'anthropometric';

export interface QuestionDefinition {
  id: string;
  index: number; // 1..25 for primary questions
  domain:
    | 'demographics'
    | 'anthropometrics'
    | 'cardiometabolic'
    | 'tobacco'
    | 'alcohol'
    | 'activity'
    | 'sleep'
    | 'nutrition'
    | 'preventive'
    | 'medical-history'
    | 'family-history'
    | 'psychosocial'
    | 'environment'
    | 'socioeconomic';
  kind: QuestionInputKind;
  optional: boolean;
  conditionalParentId?: string;
}

export interface QuestionResponseValue {
  questionId: string;
  skipped: boolean;
  value: string | number | string[] | Record<string, number | string> | null;
}

export interface QuestionnaireSubmission {
  submissionId: string;
  submittedAtIso: string;
  locale: SupportedLanguage;
  responses: QuestionResponseValue[];
}

/**
 * Statistical Calculation Engine Boundary (Versioned & Independently Replaceable)
 */
export type ModelValidationStatus =
  | 'unvalidated-development'
  | 'validated-reference';

export interface StatisticalModelMetadata {
  modelId: string;
  version: string;
  validationStatus: ModelValidationStatus;
  effectiveDateIso: string;
  dataSources: string[];
  limitations: string[];
}

export interface UncertaintyInterval {
  lowerYears: number;
  upperYears: number;
  confidenceLabel: 'low' | 'moderate' | 'high';
  completenessRatio: number;
}

export interface FactorContribution {
  factorId: string;
  domain: QuestionDefinition['domain'];
  direction: 'protective' | 'neutral' | 'elevated-risk';
  relativeMagnitude: number;
  modifiable: boolean;
}

export interface LongevityEstimateResult {
  modelMetadata: StatisticalModelMetadata;
  expectedRemainingYears: number | null;
  expectedAgeAtDeath: number | null;
  uncertaintyInterval: UncertaintyInterval | null;
  influentialFactors: FactorContribution[];
  disclosureNotice: string;
}

export interface LongevityCalculationEngine {
  readonly metadata: StatisticalModelMetadata;
  estimate(submission: QuestionnaireSubmission): Promise<LongevityEstimateResult>;
}

/**
 * Recommendation Engine Boundary (Strictly separate from Statistical Calculation Engine)
 */
export interface RecommendationItem {
  id: string;
  domain: QuestionDefinition['domain'];
  priority: 'primary' | 'secondary' | 'maintenance';
  titleKey: string;
  rationaleKey: string;
  modifiableByUser: boolean;
}

export interface RecommendationEngine {
  generate(
    submission: QuestionnaireSubmission,
    estimate: LongevityEstimateResult
  ): Promise<RecommendationItem[]>;
}

/**
 * Server-Authoritative Entitlement Boundary
 */
export interface UserEntitlementSnapshot {
  isAuthenticated: boolean;
  isLifetimePremium: boolean;
  verifiedAtIso: string | null;
}
