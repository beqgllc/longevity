import type { MortalityDataset } from '../types.ts';

/**
 * Official CDC / National Center for Health Statistics (NCHS)
 * United States Complete Period Life Tables, 2024
 * Source: Arias E, Xu JQ, Tejada-Vera B. United States life tables, 2024.
 * National Vital Statistics Reports, Vol. 75, No. 5. August 25, 2026.
 * DOI: https://dx.doi.org/10.15620/cdc/252458
 * Local archived copy: /assets/aistudio/nvsr75-05_43e24a1f.pdf
 */

const SHARED_NVSR_75_05_LIMITATIONS = [
  'Period life table snapshot: reflects what would happen to a hypothetical cohort experiencing 2024 U.S. age-specific death rates throughout life, not a cohort projection.',
  'National average across all origins and health statuses; does not independently account for individual medical conditions, behaviors, or genetics.',
  'Medicare data supplement vital statistics for ages 66–99 and Kannisto logistic smoothing is applied at ages 85–120 by NCHS.',
  'Excludes deaths of nonresidents of the United States.',
];

// Table 1. Life table for the total population: United States, 2024 (pages 14–15)
const US_2024_TOTAL_QX: Record<number, number> = {
  0: 0.005531, 1: 0.000401, 2: 0.000260, 3: 0.000205, 4: 0.000166,
  5: 0.000148, 6: 0.000135, 7: 0.000126, 8: 0.000115, 9: 0.000104,
  10: 0.000098, 11: 0.000105, 12: 0.000137, 13: 0.000196, 14: 0.000274,
  15: 0.000359, 16: 0.000439, 17: 0.000515, 18: 0.000583, 19: 0.000646,
  20: 0.000714, 21: 0.000783, 22: 0.000841, 23: 0.000883, 24: 0.000915,
  25: 0.000942, 26: 0.000978, 27: 0.001028, 28: 0.001099, 29: 0.001183,
  30: 0.001269, 31: 0.001351, 32: 0.001430, 33: 0.001506, 34: 0.001583,
  35: 0.001664, 36: 0.001753, 37: 0.001849, 38: 0.001955, 39: 0.002066,
  40: 0.002190, 41: 0.002319, 42: 0.002440, 43: 0.002550, 44: 0.002661,
  45: 0.002786, 46: 0.002942, 47: 0.003133, 48: 0.003359, 49: 0.003615,
  50: 0.003898, 51: 0.004205, 52: 0.004529, 53: 0.004873, 54: 0.005252,
  55: 0.005652, 56: 0.006104, 57: 0.006656, 58: 0.007316, 59: 0.008040,
  60: 0.008779, 61: 0.009511, 62: 0.010252, 63: 0.011021, 64: 0.011837,
  65: 0.012723, 66: 0.013783, 67: 0.014771, 68: 0.015845, 69: 0.016966,
  70: 0.018110, 71: 0.019489, 72: 0.021136, 73: 0.022936, 74: 0.025125,
  75: 0.027586, 76: 0.030376, 77: 0.032830, 78: 0.037438, 79: 0.041077,
  80: 0.046154, 81: 0.051126, 82: 0.057587, 83: 0.063598, 84: 0.070988,
  85: 0.078467, 86: 0.088254, 87: 0.099057, 88: 0.110928, 89: 0.123911,
  90: 0.138036, 91: 0.153317, 92: 0.169746, 93: 0.187293, 94: 0.205902,
  95: 0.225491, 96: 0.245949, 97: 0.267138, 98: 0.288900, 99: 0.311054,
  100: 1.000000,
};

// Table 2. Life table for males: United States, 2024 (pages 16–17)
const US_2024_MALE_QX: Record<number, number> = {
  0: 0.005886, 1: 0.000444, 2: 0.000289, 3: 0.000239, 4: 0.000177,
  5: 0.000161, 6: 0.000149, 7: 0.000137, 8: 0.000122, 9: 0.000104,
  10: 0.000092, 11: 0.000100, 12: 0.000146, 13: 0.000237, 14: 0.000358,
  15: 0.000488, 16: 0.000612, 17: 0.000727, 18: 0.000831, 19: 0.000926,
  20: 0.001028, 21: 0.001131, 22: 0.001217, 23: 0.001278, 24: 0.001322,
  25: 0.001360, 26: 0.001407, 27: 0.001470, 28: 0.001556, 29: 0.001657,
  30: 0.001759, 31: 0.001856, 32: 0.001949, 33: 0.002040, 34: 0.002133,
  35: 0.002229, 36: 0.002334, 37: 0.002448, 38: 0.002574, 39: 0.002706,
  40: 0.002855, 41: 0.003010, 42: 0.003152, 43: 0.003275, 44: 0.003395,
  45: 0.003529, 46: 0.003703, 47: 0.003928, 48: 0.004209, 49: 0.004533,
  50: 0.004894, 51: 0.005279, 52: 0.005680, 53: 0.006100, 54: 0.006559,
  55: 0.007039, 56: 0.007582, 57: 0.008254, 58: 0.009068, 59: 0.009968,
  60: 0.010888, 61: 0.011794, 62: 0.012706, 63: 0.013641, 64: 0.014627,
  65: 0.015689, 66: 0.016983, 67: 0.018174, 68: 0.019493, 69: 0.020850,
  70: 0.022217, 71: 0.023870, 72: 0.025771, 73: 0.027815, 74: 0.030162,
  75: 0.032905, 76: 0.035853, 77: 0.038564, 78: 0.043719, 79: 0.048014,
  80: 0.053909, 81: 0.059306, 82: 0.066965, 83: 0.073424, 84: 0.082267,
  85: 0.090583, 86: 0.100272, 87: 0.112582, 88: 0.126066, 89: 0.140756,
  90: 0.156662, 91: 0.173770, 92: 0.192044, 93: 0.211415, 94: 0.231786,
  95: 0.253029, 96: 0.274988, 97: 0.297481, 98: 0.320310, 99: 0.343262,
  100: 1.000000,
};

// Table 3. Life table for females: United States, 2024 (pages 18–19)
const US_2024_FEMALE_QX: Record<number, number> = {
  0: 0.005161, 1: 0.000356, 2: 0.000229, 3: 0.000170, 4: 0.000155,
  5: 0.000134, 6: 0.000122, 7: 0.000113, 8: 0.000107, 9: 0.000104,
  10: 0.000104, 11: 0.000111, 12: 0.000127, 13: 0.000153, 14: 0.000186,
  15: 0.000223, 16: 0.000259, 17: 0.000293, 18: 0.000323, 19: 0.000352,
  20: 0.000384, 21: 0.000418, 22: 0.000448, 23: 0.000471, 24: 0.000491,
  25: 0.000510, 26: 0.000535, 27: 0.000574, 28: 0.000629, 29: 0.000696,
  30: 0.000767, 31: 0.000834, 32: 0.000899, 33: 0.000960, 34: 0.001021,
  35: 0.001087, 36: 0.001159, 37: 0.001238, 38: 0.001323, 39: 0.001413,
  40: 0.001512, 41: 0.001617, 42: 0.001719, 43: 0.001818, 44: 0.001922,
  45: 0.002041, 46: 0.002182, 47: 0.002341, 48: 0.002514, 49: 0.002702,
  50: 0.002909, 51: 0.003139, 52: 0.003387, 53: 0.003658, 54: 0.003962,
  55: 0.004287, 56: 0.004653, 57: 0.005094, 58: 0.005611, 59: 0.006175,
  60: 0.006751, 61: 0.007328, 62: 0.007922, 63: 0.008548, 64: 0.009222,
  65: 0.009963, 66: 0.010839, 67: 0.011666, 68: 0.012552, 69: 0.013498,
  70: 0.014470, 71: 0.015649, 72: 0.017112, 73: 0.018741, 74: 0.020826,
  75: 0.023080, 76: 0.025764, 77: 0.028037, 78: 0.032269, 79: 0.035463,
  80: 0.040007, 81: 0.044761, 82: 0.050473, 83: 0.056333, 84: 0.062861,
  85: 0.070216, 86: 0.079436, 87: 0.089684, 88: 0.101026, 89: 0.113521,
  90: 0.127213, 91: 0.142133, 92: 0.158288, 93: 0.175666, 94: 0.194222,
  95: 0.213884, 96: 0.234549, 97: 0.256081, 98: 0.278317, 99: 0.301068,
  100: 1.000000,
};

export const US_2024_CDC_NVSR_75_05_DATASETS: MortalityDataset[] = [
  {
    datasetId: 'us-cdc-nchs-2024-male-v1',
    datasetVersion: '2024.nvsr75-05',
    effectiveDate: '2026-08-25',
    publicationYear: 2026,
    sourceOrganization: 'Centers for Disease Control and Prevention / NCHS (NVSR Vol. 75, No. 5 — Table 2)',
    sourceUrl: 'https://dx.doi.org/10.15620/cdc/252458',
    countryCode: 'US',
    countryName: 'United States',
    region: null,
    sexClassification: 'male',
    ageRange: { minAge: 0, maxAge: 100 },
    annualMortalityProbabilities: US_2024_MALE_QX,
    openEndedIntervalYears: 2369 / 1170, // Official Table 2 L_100 / l_100 = 2.024786
    dataLimitations: SHARED_NVSR_75_05_LIMITATIONS,
    isSynthetic: false,
    environmentRestriction: 'production-eligible',
  },
  {
    datasetId: 'us-cdc-nchs-2024-female-v1',
    datasetVersion: '2024.nvsr75-05',
    effectiveDate: '2026-08-25',
    publicationYear: 2026,
    sourceOrganization: 'Centers for Disease Control and Prevention / NCHS (NVSR Vol. 75, No. 5 — Table 3)',
    sourceUrl: 'https://dx.doi.org/10.15620/cdc/252458',
    countryCode: 'US',
    countryName: 'United States',
    region: null,
    sexClassification: 'female',
    ageRange: { minAge: 0, maxAge: 100 },
    annualMortalityProbabilities: US_2024_FEMALE_QX,
    openEndedIntervalYears: 6759 / 2966, // Official Table 3 L_100 / l_100 = 2.278827
    dataLimitations: SHARED_NVSR_75_05_LIMITATIONS,
    isSynthetic: false,
    environmentRestriction: 'production-eligible',
  },
  {
    datasetId: 'us-cdc-nchs-2024-total-v1',
    datasetVersion: '2024.nvsr75-05',
    effectiveDate: '2026-08-25',
    publicationYear: 2026,
    sourceOrganization: 'Centers for Disease Control and Prevention / NCHS (NVSR Vol. 75, No. 5 — Table 1)',
    sourceUrl: 'https://dx.doi.org/10.15620/cdc/252458',
    countryCode: 'US',
    countryName: 'United States',
    region: null,
    sexClassification: 'total',
    ageRange: { minAge: 0, maxAge: 100 },
    annualMortalityProbabilities: US_2024_TOTAL_QX,
    openEndedIntervalYears: 4709 / 2116, // Official Table 1 L_100 / l_100 = 2.225425
    dataLimitations: SHARED_NVSR_75_05_LIMITATIONS,
    isSynthetic: false,
    environmentRestriction: 'production-eligible',
  },
];
