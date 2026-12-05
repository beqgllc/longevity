import { computeSurvivalCurve } from './survival.ts';
import type {
  FeatureExtractionOutput,
  MortalityDataset,
  StatisticalModelDefinition,
  SurvivalCurvePoint,
  SurvivalCurveUncertaintyPoint,
  UncertaintyBreakdown,
} from './types.ts';

/**
 * Deterministic Mulberry32 PRNG seeded from assessment attributes so identical
 * inputs and identical model versions always produce bit-identical intervals.
 */
function createSeededPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rand: () => number): number {
  const u1 = Math.max(1e-12, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function quantile(sortedValues: number[], q: number): number {
  if (sortedValues.length === 0) return 0;
  const pos = (sortedValues.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sortedValues[base + 1] !== undefined) {
    return sortedValues[base] + rest * (sortedValues[base + 1] - sortedValues[base]);
  }
  return sortedValues[base];
}

function computeIndividualOutcomeQuartiles(
  curve: SurvivalCurvePoint[]
): { p25RemainingYears: number; p50RemainingYears: number; p75RemainingYears: number } {
  // For cumulative survival S(t):
  // P(T > t) = S(t), so 75% survive past t where S(t) drops below 0.75 (p25 remaining),
  // 50% survive past median remaining (S(t) = 0.50), 25% survive past p75 remaining (S(t) = 0.25).
  const findCrossingYears = (targetSurvival: number): number => {
    for (let i = 0; i < curve.length; i++) {
      if (curve[i].cumulativeSurvival <= targetSurvival) {
        return curve[i].yearsFromBaseline;
      }
    }
    return curve[curve.length - 1]?.yearsFromBaseline ?? 0;
  };

  return {
    p25RemainingYears: Number(findCrossingYears(0.75).toFixed(1)),
    p50RemainingYears: Number(findCrossingYears(0.5).toFixed(1)),
    p75RemainingYears: Number(findCrossingYears(0.25).toFixed(1)),
  };
}

export function computeUncertaintyIntervals(params: {
  currentAge: number;
  dataset: MortalityDataset;
  extracted: FeatureExtractionOutput;
  model: StatisticalModelDefinition;
  pointSurvivalCurve: SurvivalCurvePoint[];
  bootstrapIterations?: number;
}): UncertaintyBreakdown {
  const {
    currentAge,
    dataset,
    extracted,
    model,
    pointSurvivalCurve,
    bootstrapIterations = 80,
  } = params;

  const missingFactorCount = extracted.features.filter(
    (f) => f.status !== 'present'
  ).length;
  const missingUncertaintyScale =
    1 +
    missingFactorCount *
      model.missingDataStrategy.uncertaintyPenaltyPerMissingOptional *
      4;

  // Seed deterministically from age + dataset + model version + feature count
  const seedInput =
    currentAge * 1009 +
    model.version.length * 37 +
    dataset.datasetId.length * 13 +
    missingFactorCount * 97;

  const paramRand = createSeededPrng(seedInput);
  const popRand = createSeededPrng(seedInput + 7919);

  const paramSamples: number[] = [];
  const popSamples: number[] = [];
  const combinedSamples: number[] = [];
  const survivalSamplesByAgeIndex: number[][] = pointSurvivalCurve.map(() => []);
  const qxSamplesByAgeIndex: number[][] = pointSurvivalCurve.map(() => []);

  for (let i = 0; i < bootstrapIterations; i++) {
    // 1. Parameter uncertainty draw (model log-HR standard errors, widened for missingness)
    const coeffOverrides: Record<string, number> = {};
    for (const coeff of model.coefficients) {
      const z = sampleStandardNormal(paramRand);
      coeffOverrides[`${coeff.featureKey}:${coeff.categoryOrLevel}`] =
        coeff.logHazardRatio + z * coeff.standardError * missingUncertaintyScale;
    }
    for (const inter of model.interactions) {
      const z = sampleStandardNormal(paramRand);
      coeffOverrides[`interaction:${inter.interactionId}`] =
        inter.logHazardRatioDelta + z * inter.standardError * missingUncertaintyScale;
    }

    const paramRun = computeSurvivalCurve({
      currentAge,
      dataset,
      features: extracted.features,
      model,
      coefficientOverrides: coeffOverrides,
    });
    paramSamples.push(paramRun.estimatedRemainingYears);

    // 2. Population mortality table uncertainty draw
    const qxOverrides: Record<number, number> = {};
    const tableShiftZ = sampleStandardNormal(popRand);
    for (let age = currentAge; age <= dataset.ageRange.maxAge; age++) {
      const baseQx = dataset.annualMortalityProbabilities[age] ?? 0;
      const se = dataset.annualMortalityStandardErrors?.[age] ?? baseQx * 0.03;
      qxOverrides[age] = Math.min(1, Math.max(0, baseQx + tableShiftZ * se));
    }

    const popRun = computeSurvivalCurve({
      currentAge,
      dataset,
      features: extracted.features,
      model,
      baselineQxOverrides: qxOverrides,
    });
    popSamples.push(popRun.estimatedRemainingYears);

    // 3. Combined model + population uncertainty draw
    const combinedRun = computeSurvivalCurve({
      currentAge,
      dataset,
      features: extracted.features,
      model,
      coefficientOverrides: coeffOverrides,
      baselineQxOverrides: qxOverrides,
    });
    combinedSamples.push(combinedRun.estimatedRemainingYears);
    for (let ageIdx = 0; ageIdx < combinedRun.curve.length; ageIdx++) {
      const pt = combinedRun.curve[ageIdx];
      survivalSamplesByAgeIndex[ageIdx]?.push(pt.cumulativeSurvival);
      qxSamplesByAgeIndex[ageIdx]?.push(pt.adjustedQx);
    }
  }

  paramSamples.sort((a, b) => a - b);
  popSamples.sort((a, b) => a - b);
  combinedSamples.sort((a, b) => a - b);

  const survivalCurveInterval90: SurvivalCurveUncertaintyPoint[] = pointSurvivalCurve.map(
    (pt, ageIdx) => {
      const sortedSurvival = (survivalSamplesByAgeIndex[ageIdx] ?? [pt.cumulativeSurvival])
        .slice()
        .sort((a, b) => a - b);
      const sortedQx = (qxSamplesByAgeIndex[ageIdx] ?? [pt.adjustedQx])
        .slice()
        .sort((a, b) => a - b);
      return {
        age: pt.age,
        lowerSurvival: Number(quantile(sortedSurvival, 0.05).toFixed(4)),
        upperSurvival: Number(quantile(sortedSurvival, 0.95).toFixed(4)),
        lowerQx: Number(quantile(sortedQx, 0.05).toFixed(6)),
        upperQx: Number(quantile(sortedQx, 0.95).toFixed(6)),
      };
    }
  );

  const lower90 = Number(quantile(combinedSamples, 0.05).toFixed(1));
  const upper90 = Number(quantile(combinedSamples, 0.95).toFixed(1));

  const paramSpread = Number(
    (quantile(paramSamples, 0.95) - quantile(paramSamples, 0.05)).toFixed(2)
  );
  const popSpread = Number(
    (quantile(popSamples, 0.95) - quantile(popSamples, 0.05)).toFixed(2)
  );

  const individualOutcomeInterquartileYears =
    computeIndividualOutcomeQuartiles(pointSurvivalCurve);

  return {
    method: 'seeded-parametric-bootstrap',
    bootstrapIterations,
    remainingYearsInterval90: {
      lower: lower90,
      upper: upper90,
    },
    expectedAgeInterval90: {
      lower: Number((currentAge + lower90).toFixed(1)),
      upper: Number((currentAge + upper90).toFixed(1)),
    },
    survivalCurveInterval90,
    components: {
      modelParameterSpreadYears: paramSpread,
      populationMortalitySpreadYears: popSpread,
      individualOutcomeInterquartileYears,
    },
    explanation:
      'The 90% model interval captures uncertainty in statistical coefficients, missing inputs, and baseline population mortality tables. Individual lifespan outcomes naturally span a much wider distribution (shown by the 25th–75th survival quartiles).',
  };
}
