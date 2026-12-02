import { z } from 'zod';
import {
  PRIMARY_QUESTIONS,
  type CountryResponseValue,
  type MeasurementResponseValue,
  type PostalResponseValue,
  type PrimaryQuestionDefinition,
  type RawQuestionValue,
} from '../data/questionnaire';

export interface QuestionValidationResult {
  valid: boolean;
  errorMessage: string | null;
}

const ageSchema = z.number().int().min(18).max(115);

export function validatePrimaryQuestionAnswer(
  question: PrimaryQuestionDefinition,
  rawValue: RawQuestionValue,
  skipped = false
): QuestionValidationResult {
  if (skipped) {
    if (question.optional) {
      return { valid: true, errorMessage: null };
    }
    return {
      valid: false,
      errorMessage: 'This question is required before proceeding.',
    };
  }

  switch (question.inputType) {
    case 'number': {
      if (rawValue === null || rawValue === undefined || rawValue === '') {
        return question.optional
          ? { valid: true, errorMessage: null }
          : { valid: false, errorMessage: 'Please enter a valid number.' };
      }
      if (typeof rawValue !== 'number' || Number.isNaN(rawValue)) {
        return { valid: false, errorMessage: 'Please enter a valid numeric value.' };
      }
      if (question.id === 'q01_age') {
        const parsed = ageSchema.safeParse(rawValue);
        if (!parsed.success) {
          return {
            valid: false,
            errorMessage: 'Please enter an integer age in completed years between 18 and 115.',
          };
        }
        return { valid: true, errorMessage: null };
      }
      const min = question.validation.min ?? -Infinity;
      const max = question.validation.max ?? Infinity;
      if (rawValue < min || rawValue > max) {
        return {
          valid: false,
          errorMessage: `Value must be between ${min} and ${max}.`,
        };
      }
      if (question.validation.integerOnly && !Number.isInteger(rawValue)) {
        return { valid: false, errorMessage: 'Please enter a whole number.' };
      }
      return { valid: true, errorMessage: null };
    }

    case 'single_select': {
      if (typeof rawValue === 'string' && rawValue.length > 0) {
        const validValues = new Set((question.options ?? []).map((o) => o.value));
        if (validValues.has(rawValue)) {
          return { valid: true, errorMessage: null };
        }
      }
      return question.optional
        ? { valid: true, errorMessage: null }
        : { valid: false, errorMessage: 'Please select an option to continue.' };
    }

    case 'multi_select': {
      if (Array.isArray(rawValue) && rawValue.length > 0) {
        const validValues = new Set((question.options ?? []).map((o) => o.value));
        const allValid = rawValue.every((item) => validValues.has(item));
        if (allValid) {
          return { valid: true, errorMessage: null };
        }
      }
      return question.optional
        ? { valid: true, errorMessage: null }
        : {
            valid: false,
            errorMessage: 'Please select at least one option to continue.',
          };
    }

    case 'country_select': {
      if (
        rawValue &&
        typeof rawValue === 'object' &&
        !Array.isArray(rawValue) &&
        'countryCode' in rawValue
      ) {
        const countryVal = rawValue as CountryResponseValue;
        if (countryVal.countryCode && countryVal.countryCode.trim().length > 0) {
          return { valid: true, errorMessage: null };
        }
      }
      return {
        valid: false,
        errorMessage: 'Please select your country of residence.',
      };
    }

    case 'text': {
      if (
        rawValue &&
        typeof rawValue === 'object' &&
        !Array.isArray(rawValue) &&
        'preferNotToDisclose' in rawValue
      ) {
        const p = rawValue as PostalResponseValue;
        if (p.preferNotToDisclose) return { valid: true, errorMessage: null };
        const text = p.postalCode?.trim() ?? '';
        if (
          question.validation.maxLength &&
          text.length > question.validation.maxLength
        ) {
          return {
            valid: false,
            errorMessage: `Please keep input under ${question.validation.maxLength} characters.`,
          };
        }
        return { valid: true, errorMessage: null };
      }
      return question.optional
        ? { valid: true, errorMessage: null }
        : { valid: false, errorMessage: 'Please enter a response.' };
    }

    case 'measurement': {
      if (!rawValue) {
        return question.optional
          ? { valid: true, errorMessage: null }
          : { valid: false, errorMessage: 'Please enter your height and weight.' };
      }
      if (typeof rawValue === 'object' && !Array.isArray(rawValue) && 'unitSystem' in rawValue) {
        const m = rawValue as MeasurementResponseValue;
        if (m.preferNotToDisclose) return { valid: true, errorMessage: null };

        if (m.unitSystem === 'metric') {
          const hasHeight = typeof m.heightCm === 'number' && !Number.isNaN(m.heightCm);
          const hasWeight = typeof m.weightKg === 'number' && !Number.isNaN(m.weightKg);
          if (!hasHeight && !hasWeight && question.optional) {
            return { valid: true, errorMessage: null };
          }
          if (!hasHeight || m.heightCm! < 90 || m.heightCm! > 250) {
            return { valid: false, errorMessage: 'Height must be between 90 cm and 250 cm.' };
          }
          if (!hasWeight || m.weightKg! < 25 || m.weightKg! > 350) {
            return { valid: false, errorMessage: 'Weight must be between 25 kg and 350 kg.' };
          }
          return { valid: true, errorMessage: null };
        } else {
          const hasFeet = typeof m.heightFeet === 'number' && !Number.isNaN(m.heightFeet);
          const hasWeight = typeof m.weightLbs === 'number' && !Number.isNaN(m.weightLbs);
          if (!hasFeet && !hasWeight && question.optional) {
            return { valid: true, errorMessage: null };
          }
          const inches = typeof m.heightInches === 'number' ? m.heightInches : 0;
          if (!hasFeet || m.heightFeet! < 3 || m.heightFeet! > 8 || inches < 0 || inches >= 12) {
            return {
              valid: false,
              errorMessage: 'Height must be between 3 ft and 8 ft (0–11 inches).',
            };
          }
          if (!hasWeight || m.weightLbs! < 55 || m.weightLbs! > 770) {
            return { valid: false, errorMessage: 'Weight must be between 55 lbs and 770 lbs.' };
          }
          return { valid: true, errorMessage: null };
        }
      }
      return { valid: true, errorMessage: null };
    }
  }
}

export function isQuestionnaireComplete(
  answers: Record<string, RawQuestionValue>,
  skippedQuestions: Record<string, boolean>
): { complete: boolean; firstIncompleteIndex: number } {
  for (let i = 0; i < PRIMARY_QUESTIONS.length; i++) {
    const q = PRIMARY_QUESTIONS[i];
    const check = validatePrimaryQuestionAnswer(
      q,
      answers[q.id] ?? null,
      Boolean(skippedQuestions[q.id])
    );
    if (!check.valid) {
      return { complete: false, firstIncompleteIndex: i };
    }
  }
  return { complete: true, firstIncompleteIndex: -1 };
}
