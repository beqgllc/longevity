import type { MortalityDataset } from '../types.ts';
import { US_2024_CDC_NVSR_75_05_DATASETS } from './us2024Nvsr7505.ts';

/**
 * Production Mortality Dataset Registry.
 * Contains only verified official actuarial life tables (no invented mortality rates).
 */
export const PRODUCTION_MORTALITY_DATASETS: MortalityDataset[] = [
  ...US_2024_CDC_NVSR_75_05_DATASETS,
];

/**
 * SYNTHETIC DEVELOPMENT-ONLY DATASET.
 * Strictly marked `isSynthetic: true` and `environmentRestriction: 'development-only'`.
 * Blocked from ever being selected in production longevity estimates.
 */
function buildSyntheticGompertzQx(
  sexOffset: number
): Record<number, number> {
  const table: Record<number, number> = {};
  for (let age = 18; age <= 110; age++) {
    // Smooth mathematical Gompertz-like synthetic curve strictly for unit-test & sandbox math verification
    const raw = 0.00035 * Math.exp(0.083 * (age - 18)) * sexOffset;
    table[age] = Number(Math.min(0.995, Math.max(0.0001, raw)).toFixed(6));
  }
  return table;
}

export const SYNTHETIC_DEV_DATASETS: MortalityDataset[] = [
  {
    datasetId: 'synthetic-dev-us-male-v1',
    datasetVersion: '0.1.0-synthetic',
    effectiveDate: '2026-01-01',
    publicationYear: 2026,
    sourceOrganization: 'Left to Live Synthetic Math Fixture (NON-ACTUARIAL)',
    sourceUrl: 'https://example.invalid/synthetic-development-only',
    countryCode: 'US',
    countryName: 'United States',
    region: null,
    sexClassification: 'male',
    ageRange: { minAge: 18, maxAge: 110 },
    annualMortalityProbabilities: buildSyntheticGompertzQx(1.12),
    annualMortalityStandardErrors: Object.fromEntries(
      Array.from({ length: 93 }, (_, i) => [18 + i, 0.00025])
    ),
    dataLimitations: [
      'SYNTHETIC — DEVELOPMENT ONLY: Generated from a smooth mathematical Gompertz test curve, not real national mortality records.',
      'Cannot be used for production longevity estimates or real health interpretation.',
    ],
    isSynthetic: true,
    environmentRestriction: 'development-only',
    syntheticBanner:
      'SYNTHETIC — DEVELOPMENT ONLY: Non-actuarial fixture for mathematical verification.',
  },
  {
    datasetId: 'synthetic-dev-us-female-v1',
    datasetVersion: '0.1.0-synthetic',
    effectiveDate: '2026-01-01',
    publicationYear: 2026,
    sourceOrganization: 'Left to Live Synthetic Math Fixture (NON-ACTUARIAL)',
    sourceUrl: 'https://example.invalid/synthetic-development-only',
    countryCode: 'US',
    countryName: 'United States',
    region: null,
    sexClassification: 'female',
    ageRange: { minAge: 18, maxAge: 110 },
    annualMortalityProbabilities: buildSyntheticGompertzQx(0.84),
    annualMortalityStandardErrors: Object.fromEntries(
      Array.from({ length: 93 }, (_, i) => [18 + i, 0.00022])
    ),
    dataLimitations: [
      'SYNTHETIC — DEVELOPMENT ONLY: Generated from a smooth mathematical Gompertz test curve, not real national mortality records.',
      'Cannot be used for production longevity estimates or real health interpretation.',
    ],
    isSynthetic: true,
    environmentRestriction: 'development-only',
    syntheticBanner:
      'SYNTHETIC — DEVELOPMENT ONLY: Non-actuarial fixture for mathematical verification.',
  },
];

export function listMortalityDatasets(options?: {
  includeSynthetic?: boolean;
  extraDatasets?: MortalityDataset[];
}): MortalityDataset[] {
  const base = options?.includeSynthetic
    ? [...PRODUCTION_MORTALITY_DATASETS, ...SYNTHETIC_DEV_DATASETS]
    : [...PRODUCTION_MORTALITY_DATASETS];
  const extras = options?.extraDatasets ?? [];
  return [...base, ...extras].filter((d) =>
    options?.includeSynthetic ? true : !d.isSynthetic && d.environmentRestriction === 'production-eligible'
  );
}

export function findMatchingMortalityDataset(params: {
  countryCode: string | null;
  region: string | null;
  sexAssignedAtBirth: string | null;
  ageYears: number | null;
  includeSynthetic: boolean;
  extraDatasets?: MortalityDataset[];
}): MortalityDataset | null {
  if (!params.countryCode || !params.sexAssignedAtBirth || params.ageYears === null) {
    return null;
  }
  // Never silently reclassify intersex, not_sure, or prefer_not_to_disclose as male or female
  if (params.sexAssignedAtBirth !== 'male' && params.sexAssignedAtBirth !== 'female') {
    return null;
  }

  const candidates = listMortalityDatasets({
    includeSynthetic: params.includeSynthetic,
    extraDatasets: params.extraDatasets,
  });

  const orderedCandidates = params.includeSynthetic
    ? [
        ...candidates.filter((d) => d.isSynthetic),
        ...candidates.filter((d) => !d.isSynthetic),
      ]
    : candidates;

  // Prefer exact country + region match first, then country-level (region === null)
  const regionMatch = orderedCandidates.find(
    (d) =>
      d.countryCode === params.countryCode &&
      params.region !== null &&
      d.region?.toLowerCase() === params.region.toLowerCase() &&
      d.sexClassification === params.sexAssignedAtBirth &&
      params.ageYears! >= d.ageRange.minAge &&
      params.ageYears! <= d.ageRange.maxAge
  );
  if (regionMatch) return regionMatch;

  return (
    orderedCandidates.find(
      (d) =>
        d.countryCode === params.countryCode &&
        d.region === null &&
        d.sexClassification === params.sexAssignedAtBirth &&
        params.ageYears! >= d.ageRange.minAge &&
        params.ageYears! <= d.ageRange.maxAge
    ) ?? null
  );
}
