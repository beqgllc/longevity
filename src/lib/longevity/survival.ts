import type {
  ExtractedFeatureRecord,
  MortalityDataset,
  StatisticalModelDefinition,
  SurvivalCurvePoint,
} from './types.ts';

export function computeLogHazardAtAge(params: {
  age: number;
  features: ExtractedFeatureRecord[];
  model: StatisticalModelDefinition;
  coefficientOverrides?: Record<string, number>;
}): { logHazardRatio: number; hazardRatio: number } {
  const { age, features, model, coefficientOverrides } = params;
  let logHr = 0;

  const presentMap = new Map<string, string>();
  for (const feat of features) {
    if (feat.status === 'present' && feat.resolvedCategory) {
      presentMap.set(feat.featureKey, feat.resolvedCategory);
    }
  }

  for (const coeff of model.coefficients) {
    if (presentMap.get(coeff.featureKey) === coeff.categoryOrLevel) {
      const key = `${coeff.featureKey}:${coeff.categoryOrLevel}`;
      logHr +=
        coefficientOverrides && key in coefficientOverrides
          ? coefficientOverrides[key]
          : coeff.logHazardRatio;
    }
  }

  for (const interaction of model.interactions) {
    if (
      presentMap.get(interaction.featureA.key) === interaction.featureA.level &&
      presentMap.get(interaction.featureB.key) === interaction.featureB.level
    ) {
      const intKey = `interaction:${interaction.interactionId}`;
      logHr +=
        coefficientOverrides && intKey in coefficientOverrides
          ? coefficientOverrides[intKey]
          : interaction.logHazardRatioDelta;
    }
  }

  if (model.ageDependentModifiers) {
    for (const mod of model.ageDependentModifiers) {
      if (presentMap.get(mod.featureKey) === mod.categoryOrLevel) {
        logHr += mod.slopePerYearAboveReference * (age - mod.referenceAge);
      }
    }
  }

  const hazardRatio = Math.exp(logHr);
  return {
    logHazardRatio: logHr,
    hazardRatio: Number.isFinite(hazardRatio) ? hazardRatio : 1,
  };
}

/**
 * Proportional hazards discrete annual mortality adjustment:
 *   adjustedQx = 1 - (1 - baselineQx) ^ hazardRatio
 * Clamped safely inside [0, 1].
 */
export function computeAdjustedQx(
  baselineQx: number,
  hazardRatio: number,
  competingRiskFloor = 0
): number {
  const clampedBase = Math.min(1, Math.max(0, baselineQx));
  if (clampedBase >= 1) return 1;
  if (clampedBase <= 0) return 0;

  const adjusted = 1 - Math.pow(1 - clampedBase, Math.max(0.01, hazardRatio));
  return Math.min(1, Math.max(competingRiskFloor, adjusted));
}

export function computeSurvivalCurve(params: {
  currentAge: number;
  dataset: MortalityDataset;
  features: ExtractedFeatureRecord[];
  model: StatisticalModelDefinition;
  coefficientOverrides?: Record<string, number>;
  baselineQxOverrides?: Record<number, number>;
}): {
  curve: SurvivalCurvePoint[];
  estimatedRemainingYears: number;
  baselineRemainingYears: number;
  baselineAgeHazardRatio: number;
} {
  const {
    currentAge,
    dataset,
    features,
    model,
    coefficientOverrides,
    baselineQxOverrides,
  } = params;

  const maxAge = dataset.ageRange.maxAge;
  const curve: SurvivalCurvePoint[] = [];

  let cumulativeSurvival = 1;
  let baselineCumulativeSurvival = 1;
  let estimatedRemainingYears = 0;
  let baselineRemainingYears = 0;
  let baselineAgeHazardRatio = 1;

  for (let age = currentAge; age <= maxAge; age++) {
    const yearsFromBaseline = age - currentAge;
    const rawQx =
      baselineQxOverrides && age in baselineQxOverrides
        ? baselineQxOverrides[age]
        : dataset.annualMortalityProbabilities[age];

    const baselineQx = Math.min(1, Math.max(0, rawQx ?? 1));
    const { hazardRatio } = computeLogHazardAtAge({
      age,
      features,
      model,
      coefficientOverrides,
    });

    if (yearsFromBaseline === 0) {
      baselineAgeHazardRatio = hazardRatio;
    }

    const adjustedQx = computeAdjustedQx(baselineQx, hazardRatio);

    // Record S(t) at start of interval t, then advance survival across [age, age+1)
    curve.push({
      age,
      yearsFromBaseline,
      baselineQx,
      adjustedQx,
      cumulativeSurvival,
      baselineCumulativeSurvival,
    });

    const nextAdjustedSurvival = cumulativeSurvival * (1 - adjustedQx);
    const nextBaselineSurvival = baselineCumulativeSurvival * (1 - baselineQx);

    if (age === maxAge && dataset.openEndedIntervalYears !== undefined && adjustedQx >= 1) {
      const scaledOpenInterval =
        dataset.openEndedIntervalYears / Math.pow(Math.max(0.25, hazardRatio), 0.5);
      estimatedRemainingYears += cumulativeSurvival * scaledOpenInterval;
      baselineRemainingYears += baselineCumulativeSurvival * dataset.openEndedIntervalYears;
    } else {
      // Trapezoidal life-table integration: 0.5 * (S(t) + S(t+1)) gives standard actuarial e_x accuracy
      estimatedRemainingYears += 0.5 * (cumulativeSurvival + nextAdjustedSurvival);
      baselineRemainingYears += 0.5 * (baselineCumulativeSurvival + nextBaselineSurvival);
    }

    cumulativeSurvival = nextAdjustedSurvival;
    baselineCumulativeSurvival = nextBaselineSurvival;
  }

  return {
    curve,
    estimatedRemainingYears: Number(estimatedRemainingYears.toFixed(2)),
    baselineRemainingYears: Number(baselineRemainingYears.toFixed(2)),
    baselineAgeHazardRatio: Number(baselineAgeHazardRatio.toFixed(4)),
  };
}
