import type {
  EngineExecutionMode,
  MortalityDataset,
  StatisticalModelDefinition,
} from './types.ts';

export interface ValidationCheckOutput {
  valid: boolean;
  errors: string[];
}

export function validateMortalityDataset(
  dataset: MortalityDataset,
  executionMode: EngineExecutionMode
): ValidationCheckOutput {
  const errors: string[] = [];

  if (executionMode === 'production') {
    if (dataset.isSynthetic || dataset.environmentRestriction !== 'production-eligible') {
      errors.push(
        `Dataset ${dataset.datasetId} is restricted to development-only and cannot be used in production mode.`
      );
    }
  }

  if (
    !Number.isInteger(dataset.ageRange.minAge) ||
    !Number.isInteger(dataset.ageRange.maxAge) ||
    dataset.ageRange.minAge > dataset.ageRange.maxAge
  ) {
    errors.push('Invalid dataset ageRange bounds.');
  }

  for (let age = dataset.ageRange.minAge; age <= dataset.ageRange.maxAge; age++) {
    const qx = dataset.annualMortalityProbabilities[age];
    if (typeof qx !== 'number' || !Number.isFinite(qx) || qx < 0 || qx > 1) {
      errors.push(`Invalid mortality probability q_x at age ${age}: ${String(qx)}.`);
      break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateStatisticalModel(
  model: StatisticalModelDefinition,
  executionMode: EngineExecutionMode
): ValidationCheckOutput {
  const errors: string[] = [];

  if (executionMode === 'production' && model.isSyntheticOnly) {
    errors.push(
      `Model ${model.modelId}@${model.version} is marked synthetic-only and cannot execute in production mode.`
    );
  }

  if (!model.modelId || !model.version) {
    errors.push('Model must declare non-empty modelId and version.');
  }

  for (const coeff of model.coefficients) {
    if (
      typeof coeff.logHazardRatio !== 'number' ||
      !Number.isFinite(coeff.logHazardRatio) ||
      typeof coeff.standardError !== 'number' ||
      !Number.isFinite(coeff.standardError) ||
      coeff.standardError < 0
    ) {
      errors.push(
        `Invalid coefficient detected for ${coeff.featureKey}:${coeff.categoryOrLevel}.`
      );
    }
    const hr = Math.exp(coeff.logHazardRatio);
    if (!Number.isFinite(hr) || hr <= 0) {
      errors.push(
        `Non-positive or infinite hazard ratio for ${coeff.featureKey}:${coeff.categoryOrLevel}.`
      );
    }
  }

  for (const interaction of model.interactions) {
    if (
      !Number.isFinite(interaction.logHazardRatioDelta) ||
      !Number.isFinite(interaction.standardError) ||
      interaction.standardError < 0
    ) {
      errors.push(`Invalid interaction term ${interaction.interactionId}.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
