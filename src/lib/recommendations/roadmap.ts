import type { NormalizedAssessmentPayload, RiskFactorContribution } from '../longevity/types.ts';

export interface ScientificReference {
  title: string;
  organization: string;
  year: number;
  url: string;
}

export interface RoadmapRecommendation {
  id: string;
  domain: string;
  title: string;
  explanation: string;
  whyRelevant: string;
  suggestedAction: string;
  priority: 'high' | 'moderate' | 'maintenance';
  evidenceStrength: 'strong' | 'moderate';
  practicalityScore: number;
  accessibilityNote: string;
  safetyNote: string;
  scientificReferences: ScientificReference[];
  noGuaranteeNotice: string;
}

export const APPROVED_EVIDENCE_LIBRARY: Record<string, ScientificReference> = {
  who_physical_activity_2020: {
    title: 'WHO Guidelines on Physical Activity and Sedentary Behaviour',
    organization: 'World Health Organization',
    year: 2020,
    url: 'https://www.who.int/publications/i/item/9789240015128',
  },
  cdc_smoking_cessation: {
    title: 'Smoking Cessation: A Report of the Surgeon General',
    organization: 'U.S. Department of Health and Human Services / CDC',
    year: 2020,
    url: 'https://www.cdc.gov/tobacco/sgr/2020-smoking-cessation/index.html',
  },
  who_healthy_diet: {
    title: 'Healthy Diet Fact Sheet & Dietary Guidelines',
    organization: 'World Health Organization',
    year: 2020,
    url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
  },
  cdc_sleep_basics: {
    title: 'About Sleep and Your Health',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    year: 2024,
    url: 'https://www.cdc.gov/sleep/about/index.html',
  },
  uspstf_preventive: {
    title: 'A and B Recommendations for Adult Preventive Health',
    organization: 'U.S. Preventive Services Task Force',
    year: 2024,
    url: 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation-topics/uspstf-a-and-b-recommendations',
  },
};

const NO_GUARANTEE_TEXT =
  'General public health guidance supports well-being across populations and never guarantees a specific number of additional years of life.';

/**
 * Independent Service 1: Personalized Longevity Roadmap.
 * Completely decoupled from the statistical calculation engine.
 */
export function generatePersonalizedRoadmap(params: {
  payload: NormalizedAssessmentPayload;
  riskBreakdown?: RiskFactorContribution[] | null;
}): RoadmapRecommendation[] {
  const { payload, riskBreakdown } = params;
  const answers = payload.answersByQuestionId;
  const recommendations: RoadmapRecommendation[] = [];

  const getRiskDirection = (key: string) =>
    riskBreakdown?.find((r) => r.factorKey === key)?.direction ?? null;

  // 1. Combustible tobacco smoking
  const smoking = answers['q12_smoking_status']?.normalizedValue;
  if (smoking === 'daily_smoker' || smoking === 'occasional_smoker') {
    recommendations.push({
      id: 'rec_smoking_cessation',
      domain: 'Tobacco & Nicotine',
      title: 'Structured smoking cessation support',
      explanation:
        'Stopping combustible tobacco use reduces ongoing vascular, respiratory, and oncologic exposure over time.',
      whyRelevant:
        smoking === 'daily_smoker'
          ? 'You reported daily combustible tobacco use, which is consistently one of the strongest modifiable health risks in population studies.'
          : 'You reported occasional combustible tobacco use; even non-daily exposure carries measurable cardiovascular risk.',
      suggestedAction:
        'Discuss evidence-based behavioral support and approved cessation options with a healthcare professional or national quitline.',
      priority: 'high',
      evidenceStrength: 'strong',
      practicalityScore: 4,
      accessibilityNote: 'Free behavioral quitlines and primary-care counseling are widely available.',
      safetyNote: 'Consult a clinician before starting nicotine replacement or prescription cessation aids, especially if you have cardiovascular disease.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.cdc_smoking_cessation],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // 2. Aerobic physical activity
  const activity = answers['q15_physical_activity']?.normalizedValue;
  if (activity === 'none' || activity === 'lt_60_min' || activity === '60_149_min') {
    recommendations.push({
      id: 'rec_aerobic_activity',
      domain: 'Physical Activity',
      title: 'Gradually build toward regular moderate aerobic movement',
      explanation:
        'Public health guidelines associate 150–300 minutes per week of moderate aerobic activity with improved cardiorespiratory and metabolic health.',
      whyRelevant: `Your reported weekly activity tier (${String(activity)}) is below the standard 150-minute adult benchmark${
        getRiskDirection('aerobic_activity_weekly_tier') === 'elevated-risk'
          ? ' and contributed to elevated modeled risk'
          : ''
      }.`,
      suggestedAction:
        'Start with accessible low-impact sessions such as brisk 15–20 minute walks most days of the week and increase duration gradually.',
      priority: activity === 'none' ? 'high' : 'moderate',
      evidenceStrength: 'strong',
      practicalityScore: 5,
      accessibilityNote: 'Walking or home-based movement requires no equipment or gym membership.',
      safetyNote: 'If you have cardiovascular symptoms, chronic respiratory disease, or prior heart events, confirm safe exertion levels with your clinician first.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.who_physical_activity_2020],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // 3. Strength training
  const strength = answers['q16_strength_training']?.normalizedValue;
  if (strength === 'never' || strength === 'lt_once_week' || strength === 'once_week') {
    recommendations.push({
      id: 'rec_strength_training',
      domain: 'Physical Activity',
      title: 'Add twice-weekly muscle-strengthening routines',
      explanation:
        'WHO guidelines recommend muscle-strengthening activities involving major muscle groups on two or more days per week.',
      whyRelevant:
        'Your current resistance-training frequency is below two sessions per week.',
      suggestedAction:
        'Incorporate 20–30 minutes of bodyweight movements, resistance bands, or light weights twice weekly with rest days between sessions.',
      priority: 'moderate',
      evidenceStrength: 'strong',
      practicalityScore: 4,
      accessibilityNote: 'Bodyweight and chair-supported exercises can be adapted at home.',
      safetyNote: 'Focus on controlled form and gradual progression to avoid joint or tendon strain.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.who_physical_activity_2020],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // 4. Sedentary sitting time
  const sitting = answers['q17_sitting_time']?.normalizedValue;
  if (sitting === '8_10_hours' || sitting === 'gt_10_hours') {
    recommendations.push({
      id: 'rec_reduce_sedentary',
      domain: 'Sedentary Behavior',
      title: 'Break up prolonged daily sitting intervals',
      explanation:
        'Replacing prolonged uninterrupted sitting with light-intensity movement supports glycemic and vascular regulation.',
      whyRelevant:
        'You reported spending more than 8 hours sitting on a typical day.',
      suggestedAction:
        'Stand or walk for 3–5 minutes every hour during desk work, or take brief post-meal walks.',
      priority: 'moderate',
      evidenceStrength: 'moderate',
      practicalityScore: 5,
      accessibilityNote: 'Requires only brief movement breaks during existing daily routines.',
      safetyNote: 'Use supportive footwear and ergonomically comfortable standing/walking breaks.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.who_physical_activity_2020],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // 5. Dietary pattern
  const diet = answers['q18_eating_habits']?.normalizedValue;
  if (
    diet === 'mixed_diet' ||
    diet === 'frequent_ultra_processed' ||
    diet === 'predominantly_processed' ||
    diet === 'varies_considerably'
  ) {
    recommendations.push({
      id: 'rec_whole_food_diet',
      domain: 'Nutrition',
      title: 'Shift dietary balance toward minimally processed whole foods',
      explanation:
        'Dietary patterns emphasizing vegetables, fruits, legumes, whole grains, and unsaturated fats are associated with lower cardiometabolic risk.',
      whyRelevant:
        'Your reported eating pattern indicates frequent processed/convenience foods or high dietary variability.',
      suggestedAction:
        'Swap one ultra-processed snack or beverage per day for whole fruit, nuts, legumes, or whole-grain staples.',
      priority:
        diet === 'frequent_ultra_processed' || diet === 'predominantly_processed'
          ? 'high'
          : 'moderate',
      evidenceStrength: 'strong',
      practicalityScore: 4,
      accessibilityNote: 'Frozen vegetables, dried beans, oats, and seasonal produce offer budget-friendly whole-food options.',
      safetyNote: 'If you manage diabetes, kidney disease, or food allergies, align dietary adjustments with a registered dietitian or physician.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.who_healthy_diet],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // 6. Sleep duration & disruption
  const sleep = answers['q20_sleep_duration']?.normalizedValue;
  if (sleep === 'lt_5_hours' || sleep === '5_5_9_hours' || sleep === 'varies') {
    recommendations.push({
      id: 'rec_sleep_consistency',
      domain: 'Sleep Health',
      title: 'Stabilize sleep schedule and target 7–9 hours when possible',
      explanation:
        'Consistent, sufficient adult sleep supports metabolic regulation, blood pressure stability, and immune recovery.',
      whyRelevant:
        'Your reported sleep duration is under 6 hours or varies considerably across the week.',
      suggestedAction:
        'Anchor a consistent wake time across weekdays and weekends, limit late caffeine, and evaluate persistent snoring or daytime fatigue with a clinician.',
      priority: sleep === 'lt_5_hours' ? 'high' : 'moderate',
      evidenceStrength: 'moderate',
      practicalityScore: 4,
      accessibilityNote: 'Consistent sleep-wake cues and light management are low-cost behavioral habits.',
      safetyNote: 'If you experience loud snoring, gasping, or chronic insomnia, seek evaluation for treatable sleep disorders rather than self-medicating.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.cdc_sleep_basics],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // 7. Preventive care maintenance
  const preventive = answers['q11_preventive_healthcare']?.normalizedValue;
  if (
    preventive === 'when_symptomatic' ||
    preventive === 'rarely_or_never' ||
    preventive === 'difficulty_accessing'
  ) {
    recommendations.push({
      id: 'rec_preventive_care',
      domain: 'Preventive Healthcare',
      title: 'Prioritize age-appropriate preventive screenings',
      explanation:
        'Routine blood pressure, lipid, glycemic, and age-appropriate cancer screenings allow earlier detection of manageable conditions.',
      whyRelevant:
        'You indicated infrequent preventive visits or barriers to accessing routine care.',
      suggestedAction:
        'Explore community health clinics, employer wellness screenings, or primary-care checkups to review blood pressure and metabolic markers.',
      priority: 'moderate',
      evidenceStrength: 'strong',
      practicalityScore: 3,
      accessibilityNote: 'Many public health departments and community clinics provide sliding-scale blood pressure and preventive screenings.',
      safetyNote: 'Screening intervals depend on age, sex, and family history—confirm personalized intervals with a clinician.',
      scientificReferences: [APPROVED_EVIDENCE_LIBRARY.uspstf_preventive],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // Always provide a maintenance item if user is already well-aligned across core domains
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'rec_maintain_protective_habits',
      domain: 'Maintenance',
      title: 'Maintain protective routines and periodic preventive checkups',
      explanation:
        'Your reported responses align closely with standard adult preventive guidelines across activity, tobacco avoidance, sleep, and nutrition.',
      whyRelevant:
        'Sustaining baseline protective habits consistently over decades supports long-term functional health.',
      suggestedAction:
        'Continue routine primary-care checkups and revisit your assessment annually or after meaningful lifestyle changes.',
      priority: 'maintenance',
      evidenceStrength: 'strong',
      practicalityScore: 5,
      accessibilityNote: 'Focuses on sustaining existing daily habits.',
      safetyNote: 'Always discuss new symptoms or family history changes with a qualified healthcare provider.',
      scientificReferences: [
        APPROVED_EVIDENCE_LIBRARY.who_physical_activity_2020,
        APPROVED_EVIDENCE_LIBRARY.uspstf_preventive,
      ],
      noGuaranteeNotice: NO_GUARANTEE_TEXT,
    });
  }

  // Sort high -> moderate -> maintenance, then practicality
  const priorityOrder = { high: 0, moderate: 1, maintenance: 2 };
  return recommendations.sort(
    (a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority] ||
      b.practicalityScore - a.practicalityScore
  );
}
