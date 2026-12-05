import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  HelpCircle,
  Info,
  Minus,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PremiumExperiencePanel } from '../components/premium/PremiumExperiencePanel';
import { WhatIfSimulatorPanel } from '../components/results/WhatIfSimulatorPanel';
import { usePreferences } from '../context/PreferencesContext';
import { PRIMARY_QUESTIONS } from '../data/questionnaire';
import {
  Button,
  Container,
  DisclosureNotice,
  Eyebrow,
  Surface,
} from '../design-system/primitives';
import { translateAnswerOption } from '../i18n/answerOptionTranslations';
import { QUESTION_TITLES_BY_LANG } from '../i18n/questionnaireTranslations';
import { RESULTS_TRANSLATIONS } from '../i18n/resultsTranslations';
import type {
  EngineExecutionMode,
  RiskFactorContribution,
  WhatIfScenarioChange,
  WhatIfSimulationResult,
} from '../lib/longevity/types';
import { AssessmentEngine } from '../services/AssessmentEngine';
import {
  runAssessmentWhatIfSimulation,
  submitNormalizedAssessment,
} from '../services/assessmentSubmissionService';
import { isQuestionnaireComplete } from '../services/questionnaireValidation';
import {
  triggerReportDownload,
  type ExportComparisonScenario,
} from '../services/reportExportService';
import type { AppRoute } from '../types/foundation';

export interface ResultsPageProps {
  engine?: AssessmentEngine;
  onEditAssessment?: () => void;
  onNavigate: (route: AppRoute) => void;
}

type ChartMode = 'survival' | 'mortality';

interface OverlayScenarioConfig {
  id: string;
  label: string;
  presetKey?: string;
  changes: WhatIfScenarioChange[];
  visible: boolean;
}

interface ComputedOverlayScenario extends OverlayScenarioConfig {
  simulation: WhatIfSimulationResult;
  strokeLight: string;
  strokeDark: string;
  dashArray: string;
  dataKeySurvival: string;
  dataKeyMortality: string;
}

interface ChartDatum {
  age: number;
  yearsFromBaseline: number;
  modeledPct: number;
  baselinePct: number;
  uncertaintyLowerPct: number;
  uncertaintyUpperPct: number;
  survivalUncertaintyBand: [number, number];
  modeledQxPct: number;
  baselineQxPct: number;
  qxLowerPct: number;
  qxUpperPct: number;
  qxUncertaintyBand: [number, number];
  [scenarioKey: string]: number | [number, number];
}

const SCENARIO_PALETTE = [
  { light: '#246A73', dark: '#5EC2CE', dash: '4 2' },
  { light: '#9A6324', dark: '#E0A96D', dash: '2 2' },
  { light: '#6B4C7B', dark: '#C09BD8', dash: '8 3' },
  { light: '#2B5B84', dark: '#6FA8DC', dash: '10 2 2 2' },
] as const;

const MAX_OVERLAY_SCENARIOS = 4;

const CUSTOM_SCENARIO_VARIABLES: {
  questionId: WhatIfScenarioChange['questionId'];
  label: string;
  options: { value: string; label: string }[];
}[] = [
  {
    questionId: 'q12_smoking_status',
    label: 'Smoking',
    options: [
      { value: 'never_smoked', label: 'Never smoked' },
      { value: 'former_smoker', label: 'Former smoker (quit)' },
      { value: 'occasional_smoker', label: 'Smoke occasionally' },
      { value: 'daily_smoker', label: 'Smoke daily' },
    ],
  },
  {
    questionId: 'q15_physical_activity',
    label: 'Weekly Activity',
    options: [
      { value: 'none', label: 'None' },
      { value: 'lt_60_min', label: 'Less than 60 min/week' },
      { value: '60_149_min', label: '60–149 min/week' },
      { value: '150_299_min', label: '150–299 min/week' },
      { value: '300_plus_min', label: '300+ min/week' },
    ],
  },
  {
    questionId: 'q18_eating_habits',
    label: 'Eating Habits',
    options: [
      { value: 'primarily_whole_foods', label: 'Primarily whole foods' },
      { value: 'generally_balanced', label: 'Generally balanced' },
      { value: 'mixed_diet', label: 'Mixed nutritious & processed' },
      { value: 'frequent_ultra_processed', label: 'Frequent ultra-processed' },
      { value: 'predominantly_processed', label: 'Predominantly processed' },
    ],
  },
  {
    questionId: 'q20_sleep_duration',
    label: 'Nightly Sleep',
    options: [
      { value: 'lt_5_hours', label: 'Less than 5 hours' },
      { value: '5_5_9_hours', label: '5–5.9 hours' },
      { value: '6_6_9_hours', label: '6–6.9 hours' },
      { value: '7_9_hours', label: '7–9 hours' },
      { value: 'gt_9_hours', label: 'More than 9 hours' },
    ],
  },
  {
    questionId: 'q17_sitting_time',
    label: 'Daily Sitting',
    options: [
      { value: 'lt_4_hours', label: 'Less than 4 hours' },
      { value: '4_6_hours', label: '4–6 hours' },
      { value: '6_8_hours', label: 'More than 6–8 hours' },
      { value: '8_10_hours', label: 'More than 8–10 hours' },
      { value: 'gt_10_hours', label: 'More than 10 hours' },
    ],
  },
];

const MODIFIABLE_PROFILE_QUESTION_IDS = [
  'q12_smoking_status',
  'q15_physical_activity',
  'q16_strength_training',
  'q17_sitting_time',
  'q18_eating_habits',
  'q20_sleep_duration',
] as const;

function getRiskDirectionIcon(direction: RiskFactorContribution['direction']) {
  switch (direction) {
    case 'elevated-risk':
      return (
        <ArrowUpRight
          className="h-3.5 w-3.5 text-[#9A6324] dark:text-[#E0A96D]"
          aria-hidden="true"
        />
      );
    case 'protective':
      return (
        <ArrowDownRight
          className="h-3.5 w-3.5 text-[#1B4D3E] dark:text-[#58B894]"
          aria-hidden="true"
        />
      );
    case 'undisclosed':
      return (
        <HelpCircle
          className="h-3.5 w-3.5 text-[#626964] dark:text-[#98A19B]"
          aria-hidden="true"
        />
      );
    default:
      return (
        <Minus
          className="h-3.5 w-3.5 text-[#626964] dark:text-[#98A19B]"
          aria-hidden="true"
        />
      );
  }
}

function getSuitabilityIcon(level: 'high' | 'moderate' | 'limited') {
  if (level === 'high') {
    return (
      <CheckCircle2
        className="h-4 w-4 text-[#1B4D3E] dark:text-[#58B894] shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (level === 'moderate') {
    return (
      <Info
        className="h-4 w-4 text-[#246A73] dark:text-[#5EC2CE] shrink-0"
        aria-hidden="true"
      />
    );
  }
  return (
    <ShieldAlert
      className="h-4 w-4 text-[#9A6324] dark:text-[#E0A96D] shrink-0"
      aria-hidden="true"
    />
  );
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: { payload?: ChartDatum }[];
  chartMode: ChartMode;
  copy: (typeof RESULTS_TRANSLATIONS)['en'];
  visibleOverlays: ComputedOverlayScenario[];
  isDark: boolean;
}

function ResultsChartTooltip({
  active,
  payload,
  chartMode,
  copy,
  visibleOverlays,
  isDark,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }

  const point = payload[0].payload;
  const modeledValue = chartMode === 'survival' ? point.modeledPct : point.modeledQxPct;
  const baselineValue = chartMode === 'survival' ? point.baselinePct : point.baselineQxPct;
  const lowerValue =
    chartMode === 'survival' ? point.uncertaintyLowerPct : point.qxLowerPct;
  const upperValue =
    chartMode === 'survival' ? point.uncertaintyUpperPct : point.qxUpperPct;
  const decimals = chartMode === 'survival' ? 1 : 2;

  return (
    <div className="rounded-xl border border-[#E4DDD0] bg-white/95 p-3.5 shadow-sm dark:border-[#28332E] dark:bg-[#141917]/95 max-w-xs">
      <p className="text-xs font-semibold text-[#1A1D1B] dark:text-[#F3F1EB] font-mono-tabular">
        {copy.ageLabel} {point.age} ({point.yearsFromBaseline} {copy.yearsShort})
      </p>
      <dl className="mt-2 space-y-1 text-xs font-mono-tabular">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#1B4D3E] dark:text-[#58B894]">
            {chartMode === 'survival'
              ? copy.modeledEstimateLegend
              : copy.modeledMortalityLegend}
          </dt>
          <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
            {modeledValue.toFixed(decimals)}%
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#626964] dark:text-[#98A19B]">
            {chartMode === 'survival'
              ? copy.populationBaselineLegend
              : copy.baselineMortalityLegend}
          </dt>
          <dd className="font-semibold text-[#464C48] dark:text-[#C9CEC8]">
            {baselineValue.toFixed(decimals)}%
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[#EFE9DE] pt-1 dark:border-[#232D28]">
          <dt className="text-[#246A73] dark:text-[#5EC2CE]">
            {copy.uncertaintyIntervalLegend}
          </dt>
          <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
            {lowerValue.toFixed(decimals)}%–{upperValue.toFixed(decimals)}%
          </dd>
        </div>
        {visibleOverlays.map((sc) => {
          const val =
            chartMode === 'survival'
              ? point[sc.dataKeySurvival]
              : point[sc.dataKeyMortality];
          if (typeof val !== 'number') return null;
          return (
            <div key={sc.id} className="flex items-center justify-between gap-4 pt-0.5">
              <dt
                className="truncate max-w-[160px]"
                style={{ color: isDark ? sc.strokeDark : sc.strokeLight }}
              >
                {sc.label}
              </dt>
              <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {val.toFixed(decimals)}%
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function ResultsPage({
  engine: providedEngine,
  onEditAssessment,
  onNavigate,
}: ResultsPageProps) {
  const { preferences, resolvedTheme } = usePreferences();
  const copy = RESULTS_TRANSLATIONS[preferences.language];
  const isDark = resolvedTheme === 'dark';

  const [fallbackEngine] = useState(
    () =>
      new AssessmentEngine({
        locale: preferences.language,
        executionMode: 'production',
        persistDraft: true,
      })
  );
  const engine = providedEngine ?? fallbackEngine;

  useEffect(() => {
    engine.setLocale(preferences.language);
  }, [engine, preferences.language]);

  const engineState = useSyncExternalStore(
    (listener) => engine.subscribe(listener),
    () => engine.getState(),
    () => engine.getState()
  );

  // If the AssessmentEngine holds all required answers but hasn't produced lastSubmission yet, compute it.
  useEffect(() => {
    if (!engineState.lastSubmission) {
      const check = isQuestionnaireComplete(
        engineState.answers,
        engineState.skippedQuestions
      );
      if (check.complete) {
        engine.calculateInitialEstimate();
      }
    }
  }, [
    engine,
    engineState.answers,
    engineState.lastSubmission,
    engineState.skippedQuestions,
  ]);

  const baseSubmission = engineState.lastSubmission;

  // Production mode is strictly default; developer synthetic mode is isolated to explicit inspection.
  const [inspectionMode, setInspectionMode] = useState<EngineExecutionMode>(
    baseSubmission?.calculationResult.executionMode ?? 'production'
  );
  const [chartMode, setChartMode] = useState<ChartMode>('survival');
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Multi-scenario What-If comparison overlay state
  const [overlaidScenarios, setOverlaidScenarios] = useState<OverlayScenarioConfig[]>([]);
  const [customScenarioLabel, setCustomScenarioLabel] = useState('');
  const [customDraftChanges, setCustomDraftChanges] = useState<
    Partial<Record<WhatIfScenarioChange['questionId'], string>>
  >({});

  const activeSubmission = useMemo(() => {
    if (!baseSubmission) return null;
    if (inspectionMode === baseSubmission.calculationResult.executionMode) {
      return baseSubmission;
    }
    return submitNormalizedAssessment(
      baseSubmission.normalizedPayload,
      inspectionMode
    );
  }, [baseSubmission, inspectionMode]);

  const handleEdit = onEditAssessment ?? (() => onNavigate('assessment'));

  const questionSummaries = engine.getQuestionSummaries();
  const answeredTotalCount = questionSummaries.filter(
    (q) => q.status !== 'unanswered'
  ).length;

  const est = activeSubmission?.calculationResult.estimates ?? null;
  const result = activeSubmission?.calculationResult ?? null;
  const normalizedPayload = activeSubmission?.normalizedPayload ?? null;

  const comparisonPresets = useMemo(
    () => [
      {
        presetKey: 'smoke_free',
        label: copy.presetSmokeFree,
        changes: [
          {
            questionId: 'q12_smoking_status' as const,
            newValue: 'never_smoked',
            label: copy.presetSmokeFree,
          },
        ],
      },
      {
        presetKey: 'active_150',
        label: copy.presetActive150,
        changes: [
          {
            questionId: 'q15_physical_activity' as const,
            newValue: '150_299_min',
            label: copy.presetActive150,
          },
        ],
      },
      {
        presetKey: 'whole_foods_sleep',
        label: copy.presetWholeFoodsSleep,
        changes: [
          {
            questionId: 'q18_eating_habits' as const,
            newValue: 'primarily_whole_foods',
            label: 'Primarily whole foods',
          },
          {
            questionId: 'q20_sleep_duration' as const,
            newValue: '7_9_hours',
            label: '7–9 hours sleep',
          },
        ],
      },
      {
        presetKey: 'optimal_combined',
        label: copy.presetOptimalCombined,
        changes: [
          {
            questionId: 'q12_smoking_status' as const,
            newValue: 'never_smoked',
            label: copy.presetSmokeFree,
          },
          {
            questionId: 'q15_physical_activity' as const,
            newValue: '300_plus_min',
            label: '300+ min/wk activity',
          },
          {
            questionId: 'q18_eating_habits' as const,
            newValue: 'primarily_whole_foods',
            label: 'Primarily whole foods',
          },
          {
            questionId: 'q20_sleep_duration' as const,
            newValue: '7_9_hours',
            label: '7–9 hours sleep',
          },
          {
            questionId: 'q17_sitting_time' as const,
            newValue: 'lt_4_hours',
            label: 'Less than 4 hours sitting',
          },
        ],
      },
    ],
    [
      copy.presetActive150,
      copy.presetOptimalCombined,
      copy.presetSmokeFree,
      copy.presetWholeFoodsSleep,
    ]
  );

  const computedOverlays = useMemo<ComputedOverlayScenario[]>(() => {
    if (!normalizedPayload) return [];
    return overlaidScenarios.map((sc, idx) => {
      const palette = SCENARIO_PALETTE[idx % SCENARIO_PALETTE.length];
      const simulation = runAssessmentWhatIfSimulation(
        normalizedPayload,
        sc.changes,
        inspectionMode
      );
      return {
        ...sc,
        simulation,
        strokeLight: palette.light,
        strokeDark: palette.dark,
        dashArray: palette.dash,
        dataKeySurvival: `scenario_${idx}_s`,
        dataKeyMortality: `scenario_${idx}_q`,
      };
    });
  }, [inspectionMode, normalizedPayload, overlaidScenarios]);

  const visibleOverlays = useMemo(
    () => computedOverlays.filter((sc) => sc.visible),
    [computedOverlays]
  );

  const chartData = useMemo<ChartDatum[]>(() => {
    if (!est) return [];
    const expectedMeanRounded = Math.round(est.expectedAgeAtDeath);
    const intervalMap = new Map(
      (est.uncertainty.survivalCurveInterval90 ?? []).map((pt) => [pt.age, pt])
    );

    const overlayAgeMaps = visibleOverlays.map((sc) => {
      const curve = sc.simulation.hypotheticalResult.estimates?.survivalCurve ?? [];
      return new Map(curve.map((pt) => [pt.age, pt]));
    });

    const sampled = est.survivalCurve.filter(
      (pt, idx) =>
        idx === 0 ||
        idx % 2 === 0 ||
        idx === est.survivalCurve.length - 1 ||
        pt.age === expectedMeanRounded
    );

    return sampled.map((pt) => {
      const ci = intervalMap.get(pt.age);
      const lowerS = Number(
        ((ci?.lowerSurvival ?? pt.cumulativeSurvival) * 100).toFixed(1)
      );
      const upperS = Number(
        ((ci?.upperSurvival ?? pt.cumulativeSurvival) * 100).toFixed(1)
      );
      const lowerQ = Number(((ci?.lowerQx ?? pt.adjustedQx) * 100).toFixed(2));
      const upperQ = Number(((ci?.upperQx ?? pt.adjustedQx) * 100).toFixed(2));

      const datum: ChartDatum = {
        age: pt.age,
        yearsFromBaseline: pt.yearsFromBaseline,
        modeledPct: Number((pt.cumulativeSurvival * 100).toFixed(1)),
        baselinePct: Number((pt.baselineCumulativeSurvival * 100).toFixed(1)),
        uncertaintyLowerPct: lowerS,
        uncertaintyUpperPct: upperS,
        survivalUncertaintyBand: [lowerS, upperS],
        modeledQxPct: Number((pt.adjustedQx * 100).toFixed(2)),
        baselineQxPct: Number((pt.baselineQx * 100).toFixed(2)),
        qxLowerPct: lowerQ,
        qxUpperPct: upperQ,
        qxUncertaintyBand: [lowerQ, upperQ],
      };

      visibleOverlays.forEach((sc, idx) => {
        const scPt = overlayAgeMaps[idx]?.get(pt.age);
        if (scPt) {
          datum[sc.dataKeySurvival] = Number((scPt.cumulativeSurvival * 100).toFixed(1));
          datum[sc.dataKeyMortality] = Number((scPt.adjustedQx * 100).toFixed(2));
        }
      });

      return datum;
    });
  }, [est, visibleOverlays]);

  const mortalityChartData = useMemo(
    () => chartData.filter((pt) => pt.baselineQxPct < 99),
    [chartData]
  );

  const activeChartData = chartMode === 'survival' ? chartData : mortalityChartData;

  const meanMarkerAge = useMemo(() => {
    if (!est || activeChartData.length === 0) return undefined;
    const target = Math.round(est.expectedAgeAtDeath);
    let closest = activeChartData[0].age;
    let minDiff = Math.abs(closest - target);
    for (const pt of activeChartData) {
      const diff = Math.abs(pt.age - target);
      if (diff < minDiff) {
        closest = pt.age;
        minDiff = diff;
      }
    }
    return closest;
  }, [activeChartData, est]);

  const riskChartData = useMemo(() => {
    if (!est) return [];
    return est.riskBreakdown.slice(0, 6).map((r) => ({
      factor: r.factorKey.replace(/_/g, ' '),
      hazardRatio: r.appliedHazardRatio,
      logHr: r.logHazardContribution,
    }));
  }, [est]);

  const recordedModifiableProfile = useMemo(() => {
    if (!normalizedPayload) return [];
    return MODIFIABLE_PROFILE_QUESTION_IDS.map((questionId) => {
      const question = PRIMARY_QUESTIONS.find((q) => q.id === questionId);
      const ans = normalizedPayload.answersByQuestionId[questionId];
      const title =
        QUESTION_TITLES_BY_LANG[preferences.language]?.[questionId] ??
        question?.displayText ??
        questionId;

      let valueLabel = copy.missing;
      if (ans?.status === 'answered' && typeof ans.normalizedValue === 'string') {
        const option = question?.options?.find(
          (o) => o.value === ans.normalizedValue
        );
        valueLabel = translateAnswerOption(
          preferences.language,
          ans.normalizedValue,
          option?.label ?? ans.normalizedValue
        );
      } else if (ans?.status) {
        valueLabel = translateAnswerOption(
          preferences.language,
          ans.status,
          ans.status
        );
      }

      return {
        questionId,
        title,
        valueLabel,
      };
    });
  }, [copy.missing, normalizedPayload, preferences.language]);

  const handleTogglePreset = (preset: (typeof comparisonPresets)[number]) => {
    setOverlaidScenarios((prev) => {
      const existing = prev.find((item) => item.presetKey === preset.presetKey);
      if (existing) {
        return prev.filter((item) => item.id !== existing.id);
      }
      if (prev.length >= MAX_OVERLAY_SCENARIOS) {
        return prev;
      }
      return [
        ...prev,
        {
          id: `preset-${preset.presetKey}-${Date.now()}`,
          presetKey: preset.presetKey,
          label: preset.label,
          changes: preset.changes,
          visible: true,
        },
      ];
    });
  };

  const handleAddCustomScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (overlaidScenarios.length >= MAX_OVERLAY_SCENARIOS) return;

    const changes: WhatIfScenarioChange[] = [];
    for (const spec of CUSTOM_SCENARIO_VARIABLES) {
      const selectedVal = customDraftChanges[spec.questionId];
      if (selectedVal) {
        const optLabel =
          spec.options.find((o) => o.value === selectedVal)?.label ?? selectedVal;
        changes.push({
          questionId: spec.questionId,
          newValue: selectedVal,
          label: `${spec.label}: ${optLabel}`,
        });
      }
    }

    if (changes.length === 0) return;

    const fallbackLabel = changes.map((c) => c.label).slice(0, 2).join(' + ');
    const label = customScenarioLabel.trim() || fallbackLabel;

    setOverlaidScenarios((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}-${prev.length}`,
        label,
        changes,
        visible: true,
      },
    ]);
    setCustomScenarioLabel('');
  };

  const handleDownload = (format: 'csv' | 'pdf') => {
    if (!result || !normalizedPayload) return;
    const exportScenarios: ExportComparisonScenario[] = visibleOverlays.map((sc) => ({
      id: sc.id,
      label: sc.label,
      simulation: sc.simulation,
    }));
    const { filename } = triggerReportDownload(
      {
        result,
        normalizedPayload,
        language: preferences.language,
        recordedProfile: recordedModifiableProfile,
        comparisonScenarios: exportScenarios,
      },
      format
    );
    setExportStatus(copy.exportReadyNotice(filename));
  };

  // Empty / Incomplete state when navigated directly without a completed assessment
  if (!activeSubmission || !result || !normalizedPayload) {
    return (
      <Container narrow className="py-12 sm:py-16">
        <Surface className="p-6 sm:p-9 space-y-5">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {copy.emptyStateTitle}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
            {copy.emptyStateBody(answeredTotalCount, engine.totalQuestions)}
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={handleEdit}>
              <span>{copy.resumeAssessmentCta}</span>
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('methodology')}>
              <span>{copy.inspectDataModels}</span>
            </Button>
          </div>
        </Surface>
      </Container>
    );
  }

  const isPeriodBaselineOnly =
    result.modelMetadata?.modelId === 'us-cdc-2024-period-baseline';
  const isCdcNvsrDataset =
    result.datasetMetadata?.datasetId.startsWith('us-cdc-nchs-2024-') ?? false;

  const deltaYears = est
    ? Number((est.estimatedRemainingYears - est.baselineRemainingYears).toFixed(1))
    : 0;

  const gridStroke = isDark ? '#28332E' : '#E4DDD0';
  const tickColor = isDark ? '#98A19B' : '#626964';
  const baselineStroke = isDark ? '#98A19B' : '#737A75';
  const modeledStroke = isDark ? '#58B894' : '#1B4D3E';
  const uncertaintyFill = isDark ? '#5EC2CE' : '#246A73';
  const uncertaintyEdge = isDark ? '#5EC2CE' : '#246A73';

  const hasCustomDraftSelection = Object.values(customDraftChanges).some(Boolean);
  const sexLabel = translateAnswerOption(
    preferences.language,
    result.requestedPopulation.sexAssignedAtBirth ?? '',
    result.requestedPopulation.sexAssignedAtBirth ?? copy.missing
  );

  return (
    <Container className="py-10 sm:py-14 space-y-8">
      {/* Header Controls & Personal Stratum Metadata */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-[#E4DDD0] pb-6 dark:border-[#28332E]">
        <div className="space-y-2">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {copy.dashboardTitle}
          </h1>
          <p className="text-xs sm:text-sm font-mono-tabular text-[#626964] dark:text-[#98A19B] flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5">
            <span>
              {copy.age}: {result.requestedPopulation.ageYears ?? copy.missing}
            </span>
            <span aria-hidden="true">·</span>
            <span>{sexLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {result.requestedPopulation.countryCode ?? copy.missing} (
              {result.requestedPopulation.region ?? copy.national})
            </span>
            {result.datasetMetadata && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#1B4D3E] dark:text-[#58B894]">
                  {result.datasetMetadata.datasetId}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={handleEdit}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.editAnswers}</span>
          </Button>
          {result.status === 'calculated' && est && (
            <>
              <Button
                variant="secondary"
                onClick={() => handleDownload('csv')}
                aria-label={copy.downloadCsv}
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                <span>{copy.downloadCsv}</span>
              </Button>
              <Button
                variant="primary"
                onClick={() => handleDownload('pdf')}
                aria-label={copy.downloadPdf}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{copy.downloadPdf}</span>
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={() => onNavigate('methodology')}>
            {copy.inspectDataModels}
          </Button>
        </div>
      </div>

      {exportStatus && (
        <div
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-[#1B4D3E] dark:text-[#58B894]"
        >
          {exportStatus}
        </div>
      )}

      {/* Prominent non-prognosis scientific disclosure */}
      <DisclosureNotice
        tone="neutral"
        title={copy.prognosisTitle}
        body={copy.populationEstimateNotice}
      />

      {/* Explicit SYNTHETIC banner if user toggled developer synthetic sandbox */}
      {result.isSyntheticResult && (
        <DisclosureNotice
          tone="caution"
          title={copy.syntheticTitle}
          body={
            result.syntheticWarningBanner ||
            'This demonstration uses a non-actuarial synthetic Gompertz test fixture. It has zero medical validity and is blocked from production longevity estimates.'
          }
        />
      )}

      {/* Production Gate: Unavailable Model / Unsupported Population */}
      {result.status !== 'calculated' || !est ? (
        <Surface className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-6 w-6 shrink-0 text-[#9A6324] dark:text-[#E0A96D]"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {copy.unavailableTitle} ({result.status})
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
                {result.statusReason}
              </p>
              <p className="text-sm text-[#626964] dark:text-[#98A19B]">
                {copy.unavailableIntegrity}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF7F2] p-4 sm:p-5 dark:border-[#28332E] dark:bg-[#1B221F] space-y-3">
            <p className="text-xs font-medium text-[#464C48] dark:text-[#C9CEC8]">
              {copy.requestedPopulation}
            </p>
            <dl className="grid gap-3 sm:grid-cols-4 text-sm font-mono-tabular">
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">
                  {copy.age}
                </dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {result.requestedPopulation.ageYears ?? copy.missing}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">
                  {copy.sexAtBirth}
                </dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {sexLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">
                  {copy.country}
                </dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {result.requestedPopulation.countryCode ?? copy.missing}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">
                  {copy.region}
                </dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {result.requestedPopulation.region ?? copy.national}
                </dd>
              </div>
            </dl>
          </div>

          {/* Isolated Development-Only Synthetic Sandbox Trigger */}
          <div className="border-t border-[#E4DDD0] pt-5 dark:border-[#28332E] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#626964] dark:text-[#98A19B] max-w-xl">
              {copy.sandboxDescription}
            </p>
            <Button
              variant="secondary"
              onClick={() => setInspectionMode('development-synthetic')}
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>{copy.inspectSandbox}</span>
            </Button>
          </div>
        </Surface>
      ) : (
        <>
          {isPeriodBaselineOnly && !result.isSyntheticResult && (
            <DisclosureNotice
              tone="neutral"
              title={copy.baselineNoticeTitle}
              body={copy.baselineNoticeBody}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {isCdcNvsrDataset && (
              <a
                href="/assets/aistudio/nvsr75-05_43e24a1f.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D5CCBC] bg-white px-4 py-2 text-sm font-medium text-[#1A1D1B] transition-colors hover:bg-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#2E3B35] dark:bg-[#1B221F] dark:text-[#F3F1EB] dark:hover:bg-[#222B27] dark:focus-visible:outline-[#58B894]"
              >
                <FileText
                  className="h-4 w-4 text-[#1B4D3E] dark:text-[#58B894]"
                  aria-hidden="true"
                />
                <span>{copy.inspectLifeTables}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#626964] dark:text-[#98A19B]" aria-hidden="true" />
              </a>
            )}

            <div className="ml-auto flex flex-wrap items-center gap-2">
              {inspectionMode === 'development-synthetic' ? (
                <Button
                  variant="secondary"
                  onClick={() => setInspectionMode('production')}
                >
                  {copy.returnBaseline}
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setInspectionMode('development-synthetic')}
                >
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.inspectSandbox}</span>
                </Button>
              )}
            </div>
          </div>

          {/* Primary KPI Summary Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Surface muted className="p-5 sm:p-6 space-y-1.5 border-[#CBDAD3] dark:border-[#2D453B]">
              <p className="text-xs font-medium text-[#1B4D3E] dark:text-[#58B894]">
                {copy.estimatedRemainingLifespan}
              </p>
              <p className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-[#1A1D1B] dark:text-[#F3F1EB]">
                {est.estimatedRemainingYears.toFixed(1)}{' '}
                <span className="font-sans text-sm font-normal text-[#626964] dark:text-[#98A19B]">
                  {copy.yearsShort}
                </span>
              </p>
              <p className="text-xs font-mono-tabular text-[#464C48] dark:text-[#C9CEC8]">
                {copy.populationBaseline}: {est.baselineRemainingYears.toFixed(1)}{' '}
                {copy.yearsShort}
              </p>
              <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                {Math.abs(deltaYears) < 0.05
                  ? copy.noDifferenceBaseline
                  : copy.differenceFromBaseline(deltaYears, copy.yearsShort)}
              </p>
            </Surface>

            <Surface className="p-5 sm:p-6 space-y-1.5">
              <p className="text-xs font-medium text-[#626964] dark:text-[#98A19B]">
                {copy.expectedAgeMean}
              </p>
              <p className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-[#1A1D1B] dark:text-[#F3F1EB]">
                {est.expectedAgeAtDeath.toFixed(1)}{' '}
                <span className="font-sans text-sm font-normal text-[#626964] dark:text-[#98A19B]">
                  {copy.yearsShort}
                </span>
              </p>
              <p className="text-xs font-mono-tabular text-[#464C48] dark:text-[#C9CEC8]">
                {copy.expectedAgeIntervalLabel}:{' '}
                {est.uncertainty.expectedAgeInterval90.lower.toFixed(1)}–
                {est.uncertainty.expectedAgeInterval90.upper.toFixed(1)}{' '}
                {copy.yearsShort}
              </p>
              <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                {copy.notCalendarDate}
              </p>
            </Surface>

            <Surface className="p-5 sm:p-6 space-y-1.5">
              <p className="text-xs font-medium text-[#626964] dark:text-[#98A19B]">
                {copy.uncertainty90}
              </p>
              <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums text-[#1A1D1B] dark:text-[#F3F1EB]">
                {est.uncertainty.remainingYearsInterval90.lower.toFixed(1)}–
                {est.uncertainty.remainingYearsInterval90.upper.toFixed(1)}{' '}
                <span className="font-sans text-sm font-normal text-[#626964] dark:text-[#98A19B]">
                  {copy.yearsShort}
                </span>
              </p>
              <p className="text-xs font-mono-tabular text-[#464C48] dark:text-[#C9CEC8]">
                {copy.individualIqr}:{' '}
                {est.uncertainty.components.individualOutcomeInterquartileYears.p25RemainingYears}
                –
                {est.uncertainty.components.individualOutcomeInterquartileYears.p75RemainingYears}{' '}
                {copy.yearsShort}
              </p>
            </Surface>

            <Surface className="p-5 sm:p-6 space-y-1.5">
              <p className="text-xs font-medium text-[#626964] dark:text-[#98A19B]">
                {copy.suitability}
              </p>
              <div className="flex items-center gap-2">
                {getSuitabilityIcon(est.suitability.suitabilityLevel)}
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {copy.suitabilityLevels[est.suitability.suitabilityLevel]}
                </p>
              </div>
              <p className="text-xs font-mono-tabular text-[#464C48] dark:text-[#C9CEC8]">
                {copy.questionsAnswered(
                  est.suitability.answeredCount,
                  est.suitability.totalPrimaryCount
                )}
              </p>
            </Surface>
          </div>

          {/* Interactive Recharts Baseline vs Estimate + 90% Uncertainty + Multi-Scenario What-If Overlay */}
          <Surface className="p-5 sm:p-7 space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1 max-w-2xl">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {chartMode === 'survival'
                    ? copy.survivalCurveTitle
                    : copy.mortalityCurveTitle}
                </h2>
                <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">
                  {chartMode === 'survival'
                    ? isPeriodBaselineOnly
                      ? copy.baselineCurveDescription
                      : copy.adjustedCurveDescription
                    : copy.mortalityCurveDescription}
                </p>
              </div>

              {/* Segmented Chart View Switch */}
              <div
                role="group"
                aria-label="Chart visualization mode"
                className="inline-flex rounded-xl border border-[#E4DDD0] bg-[#F2EDE4] p-1 dark:border-[#28332E] dark:bg-[#1B221F] self-start"
              >
                <button
                  type="button"
                  aria-pressed={chartMode === 'survival'}
                  onClick={() => setChartMode('survival')}
                  className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] cursor-pointer ${
                    chartMode === 'survival'
                      ? 'bg-white text-[#1A1D1B] shadow-xs dark:bg-[#141917] dark:text-[#F3F1EB]'
                      : 'text-[#464C48] hover:text-[#1A1D1B] dark:text-[#98A19B] dark:hover:text-[#F3F1EB]'
                  }`}
                >
                  {copy.chartModeSurvival}
                </button>
                <button
                  type="button"
                  aria-pressed={chartMode === 'mortality'}
                  onClick={() => setChartMode('mortality')}
                  className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] cursor-pointer ${
                    chartMode === 'mortality'
                      ? 'bg-white text-[#1A1D1B] shadow-xs dark:bg-[#141917] dark:text-[#F3F1EB]'
                      : 'text-[#464C48] hover:text-[#1A1D1B] dark:text-[#98A19B] dark:hover:text-[#F3F1EB]'
                  }`}
                >
                  {copy.chartModeMortality}
                </button>
              </div>
            </div>

            {/* Explicit non-hue-only visual legend including active overlaid What-If lines */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#464C48] dark:text-[#C9CEC8]">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-0.5 w-6 bg-[#1B4D3E] dark:bg-[#58B894]"
                />
                <span>
                  {chartMode === 'survival'
                    ? copy.modeledEstimateLegend
                    : copy.modeledMortalityLegend}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-0.5 w-6 border-t-2 border-dashed border-[#737A75] dark:border-[#98A19B]"
                />
                <span>
                  {chartMode === 'survival'
                    ? copy.populationBaselineLegend
                    : copy.baselineMortalityLegend}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-6 rounded-xs border border-[#246A73]/40 bg-[#246A73]/18 dark:border-[#5EC2CE]/40 dark:bg-[#5EC2CE]/22"
                />
                <span>{copy.uncertaintyIntervalLegend}</span>
              </div>
              {visibleOverlays.map((sc) => {
                const color = isDark ? sc.strokeDark : sc.strokeLight;
                return (
                  <div key={sc.id} className="flex items-center gap-2">
                    <svg
                      width="24"
                      height="6"
                      viewBox="0 0 24 6"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <line
                        x1="0"
                        y1="3"
                        x2="24"
                        y2="3"
                        stroke={color}
                        strokeWidth="2.5"
                        strokeDasharray={sc.dashArray}
                      />
                    </svg>
                    <span className="font-medium">{sc.label}</span>
                  </div>
                );
              })}
            </div>

            <div
              className="h-72 sm:h-80 w-full"
              role="region"
              aria-label={
                chartMode === 'survival'
                  ? copy.survivalCurveTitle
                  : copy.mortalityCurveTitle
              }
            >
              <ResponsiveContainer width="100%" height="100%" minWidth={240} minHeight={240}>
                <ComposedChart
                  data={activeChartData}
                  margin={{ top: 12, right: 20, left: 0, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridStroke}
                    strokeOpacity={0.55}
                  />
                  <XAxis
                    dataKey="age"
                    tick={{ fontSize: 12, fill: tickColor }}
                    stroke={gridStroke}
                  />
                  <YAxis
                    domain={chartMode === 'survival' ? [0, 100] : [0, 'auto']}
                    unit="%"
                    tick={{ fontSize: 12, fill: tickColor }}
                    stroke={gridStroke}
                    width={46}
                  />
                  <Tooltip
                    content={
                      <ResultsChartTooltip
                        chartMode={chartMode}
                        copy={copy}
                        visibleOverlays={visibleOverlays}
                        isDark={isDark}
                      />
                    }
                  />
                  {meanMarkerAge !== undefined && (
                    <ReferenceLine
                      x={meanMarkerAge}
                      stroke={isDark ? '#E0A96D' : '#9A6324'}
                      strokeDasharray="3 3"
                      label={{
                        value: copy.meanAgeMarkerLabel(est.expectedAgeAtDeath),
                        position: 'insideTopRight',
                        fill: isDark ? '#E0A96D' : '#9A6324',
                        fontSize: 11,
                      }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey={
                      chartMode === 'survival'
                        ? 'survivalUncertaintyBand'
                        : 'qxUncertaintyBand'
                    }
                    name={copy.uncertaintyIntervalLegend}
                    stroke={uncertaintyEdge}
                    strokeOpacity={0.35}
                    strokeWidth={1}
                    strokeDasharray="2 2"
                    fill={uncertaintyFill}
                    fillOpacity={isDark ? 0.22 : 0.15}
                    activeDot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey={
                      chartMode === 'survival' ? 'baselinePct' : 'baselineQxPct'
                    }
                    name={
                      chartMode === 'survival'
                        ? copy.populationBaselineLegend
                        : copy.baselineMortalityLegend
                    }
                    stroke={baselineStroke}
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey={
                      chartMode === 'survival' ? 'modeledPct' : 'modeledQxPct'
                    }
                    name={
                      chartMode === 'survival'
                        ? copy.modeledEstimateLegend
                        : copy.modeledMortalityLegend
                    }
                    stroke={modeledStroke}
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                  {visibleOverlays.map((sc) => (
                    <Line
                      key={sc.id}
                      type="monotone"
                      dataKey={
                        chartMode === 'survival'
                          ? sc.dataKeySurvival
                          : sc.dataKeyMortality
                      }
                      name={sc.label}
                      stroke={isDark ? sc.strokeDark : sc.strokeLight}
                      strokeWidth={2}
                      strokeDasharray={sc.dashArray}
                      dot={false}
                      isAnimationActive={false}
                    />
                  ))}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Multi-Scenario What-If Overlay Builder & Comparison Table */}
            <div className="border-t border-[#E4DDD0] pt-6 dark:border-[#28332E] space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                    {copy.compareScenariosHeading}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#464C48] dark:text-[#C9CEC8]">
                    {copy.compareScenariosSubtitle}
                  </p>
                </div>

                {overlaidScenarios.length > 0 && (
                  <Button
                    variant="ghost"
                    onClick={() => setOverlaidScenarios([])}
                  >
                    {copy.clearScenariosCta}
                  </Button>
                )}
              </div>

              {isPeriodBaselineOnly && overlaidScenarios.length > 0 && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#5A3F1F] dark:text-[#F3DFC6] bg-[#FBF4E9] dark:bg-[#231B12] border border-[#DFC39D] dark:border-[#634828] rounded-xl p-3.5">
                  <p className="leading-relaxed">{copy.baselineOverlayHint}</p>
                  <Button
                    variant="secondary"
                    onClick={() => setInspectionMode('development-synthetic')}
                  >
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.inspectSandbox}</span>
                  </Button>
                </div>
              )}

              {/* Quick Preset Overlay Toggles */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#464C48] dark:text-[#C9CEC8]">
                  {copy.scenarioPresetsLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {comparisonPresets.map((preset) => {
                    const active = overlaidScenarios.some(
                      (s) => s.presetKey === preset.presetKey
                    );
                    const disabled =
                      !active && overlaidScenarios.length >= MAX_OVERLAY_SCENARIOS;
                    return (
                      <button
                        key={preset.presetKey}
                        type="button"
                        aria-pressed={active}
                        disabled={disabled}
                        onClick={() => handleTogglePreset(preset)}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] ${
                          active
                            ? 'border-[#1B4D3E] bg-[#E9F2EE] text-[#1B4D3E] dark:border-[#58B894] dark:bg-[#192923] dark:text-[#58B894]'
                            : 'border-[#D5CCBC] bg-white text-[#464C48] hover:bg-[#FAF7F2] dark:border-[#2E3B35] dark:bg-[#1B221F] dark:text-[#C9CEC8] dark:hover:bg-[#222B27]'
                        }`}
                      >
                        <Plus
                          className={`h-3.5 w-3.5 transition-transform ${
                            active ? 'rotate-45' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Scenario Overlay Form */}
              <form
                onSubmit={handleAddCustomScenario}
                className="space-y-3 border-t border-[#EFE9DE] pt-4 dark:border-[#232D28]"
              >
                <p className="text-xs font-medium text-[#464C48] dark:text-[#C9CEC8]">
                  {copy.customScenarioTitle}
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label
                      htmlFor="custom-scenario-label"
                      className="block text-xs text-[#626964] dark:text-[#98A19B] mb-1"
                    >
                      {copy.scenarioNameLabel}
                    </label>
                    <input
                      id="custom-scenario-label"
                      type="text"
                      value={customScenarioLabel}
                      onChange={(e) => setCustomScenarioLabel(e.target.value)}
                      placeholder={copy.scenarioNamePlaceholder}
                      maxLength={60}
                      className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 py-2 text-sm text-[#1A1D1B] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB] dark:focus-visible:outline-[#58B894]"
                    />
                  </div>
                  {CUSTOM_SCENARIO_VARIABLES.map((spec) => (
                    <div key={spec.questionId}>
                      <label
                        htmlFor={`overlay-select-${spec.questionId}`}
                        className="block text-xs text-[#626964] dark:text-[#98A19B] mb-1"
                      >
                        {spec.label}
                      </label>
                      <select
                        id={`overlay-select-${spec.questionId}`}
                        value={customDraftChanges[spec.questionId] ?? ''}
                        onChange={(e) =>
                          setCustomDraftChanges((prev) => ({
                            ...prev,
                            [spec.questionId]: e.target.value,
                          }))
                        }
                        className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 py-2 text-sm text-[#1A1D1B] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB] dark:focus-visible:outline-[#58B894]"
                      >
                        <option value="">Keep current</option>
                        {spec.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={
                      !hasCustomDraftSelection ||
                      overlaidScenarios.length >= MAX_OVERLAY_SCENARIOS
                    }
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.addScenarioCta}</span>
                  </Button>
                  {overlaidScenarios.length >= MAX_OVERLAY_SCENARIOS && (
                    <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                      {copy.maxScenariosNote}
                    </p>
                  )}
                </div>
              </form>

              {/* Side-by-Side Comparison Summary Table */}
              {computedOverlays.length > 0 && (
                <div className="overflow-x-auto border-t border-[#E4DDD0] pt-4 dark:border-[#28332E]">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E4DDD0] text-[#626964] dark:border-[#28332E] dark:text-[#98A19B]">
                        <th className="py-2 pr-4 font-medium">
                          {copy.comparisonTableScenario}
                        </th>
                        <th className="py-2 px-3 font-medium">
                          {copy.comparisonTableRemaining}
                        </th>
                        <th className="py-2 px-3 font-medium">
                          {copy.comparisonTableDelta}
                        </th>
                        <th className="py-2 px-3 font-medium">
                          {copy.comparisonTableExpectedAge}
                        </th>
                        <th className="py-2 px-3 font-medium">
                          {copy.comparisonTableInterval}
                        </th>
                        <th className="py-2 pl-3 text-right font-medium">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DDD0] dark:divide-[#28332E] font-mono-tabular">
                      <tr>
                        <td className="py-2.5 pr-4 font-sans font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                          <span className="inline-flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="inline-block h-0.5 w-4 bg-[#1B4D3E] dark:bg-[#58B894]"
                            />
                            <span>{copy.currentEstimateRow}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#1A1D1B] dark:text-[#F3F1EB]">
                          {est.estimatedRemainingYears.toFixed(1)} {copy.yearsShort}
                        </td>
                        <td className="py-2.5 px-3 text-[#626964] dark:text-[#98A19B]">
                          0.0 {copy.yearsShort}
                        </td>
                        <td className="py-2.5 px-3 text-[#1A1D1B] dark:text-[#F3F1EB]">
                          {est.expectedAgeAtDeath.toFixed(1)} {copy.yearsShort}
                        </td>
                        <td className="py-2.5 px-3 text-[#464C48] dark:text-[#C9CEC8]">
                          {est.uncertainty.remainingYearsInterval90.lower.toFixed(1)}–
                          {est.uncertainty.remainingYearsInterval90.upper.toFixed(1)}{' '}
                          {copy.yearsShort}
                        </td>
                        <td className="py-2.5 pl-3" />
                      </tr>
                      {computedOverlays.map((sc) => {
                        const scEst = sc.simulation.hypotheticalResult.estimates;
                        if (!scEst) return null;
                        const delta =
                          scEst.estimatedRemainingYears - est.estimatedRemainingYears;
                        const color = isDark ? sc.strokeDark : sc.strokeLight;
                        return (
                          <tr
                            key={sc.id}
                            className={sc.visible ? '' : 'opacity-50'}
                          >
                            <td className="py-2.5 pr-4 font-sans font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                              <span className="inline-flex items-center gap-2">
                                <svg
                                  width="16"
                                  height="6"
                                  viewBox="0 0 16 6"
                                  aria-hidden="true"
                                  className="shrink-0"
                                >
                                  <line
                                    x1="0"
                                    y1="3"
                                    x2="16"
                                    y2="3"
                                    stroke={color}
                                    strokeWidth="2.5"
                                    strokeDasharray={sc.dashArray}
                                  />
                                </svg>
                                <span>{sc.label}</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-[#1A1D1B] dark:text-[#F3F1EB]">
                              {scEst.estimatedRemainingYears.toFixed(1)}{' '}
                              {copy.yearsShort}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                              {delta >= 0 ? '+' : ''}
                              {delta.toFixed(1)} {copy.yearsShort}
                            </td>
                            <td className="py-2.5 px-3 text-[#1A1D1B] dark:text-[#F3F1EB]">
                              {scEst.expectedAgeAtDeath.toFixed(1)} {copy.yearsShort}
                            </td>
                            <td className="py-2.5 px-3 text-[#464C48] dark:text-[#C9CEC8]">
                              {scEst.uncertainty.remainingYearsInterval90.lower.toFixed(
                                1
                              )}
                              –
                              {scEst.uncertainty.remainingYearsInterval90.upper.toFixed(
                                1
                              )}{' '}
                              {copy.yearsShort}
                            </td>
                            <td className="py-2.5 pl-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`${copy.toggleScenarioVisibility}: ${sc.label}`}
                                  aria-pressed={sc.visible}
                                  onClick={() =>
                                    setOverlaidScenarios((prev) =>
                                      prev.map((item) =>
                                        item.id === sc.id
                                          ? { ...item, visible: !item.visible }
                                          : item
                                      )
                                    )
                                  }
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#464C48] hover:bg-[#F2EDE4] hover:text-[#1A1D1B] dark:text-[#98A19B] dark:hover:bg-[#1B221F] dark:hover:text-[#F3F1EB] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894]"
                                >
                                  {sc.visible ? (
                                    <Eye className="h-4 w-4" aria-hidden="true" />
                                  ) : (
                                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  aria-label={`${copy.removeScenario}: ${sc.label}`}
                                  onClick={() =>
                                    setOverlaidScenarios((prev) =>
                                      prev.filter((item) => item.id !== sc.id)
                                    )
                                  }
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#626964] hover:bg-[#F2EDE4] hover:text-[#1A1D1B] dark:text-[#98A19B] dark:hover:bg-[#1B221F] dark:hover:text-[#F3F1EB] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894]"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Surface>

          {/* Risk Breakdown & Missing Data / Uncertainty Decomposition */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Surface className="p-5 sm:p-7 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {copy.modeledRiskBreakdown}
              </h2>
              <p className="text-xs sm:text-sm text-[#464C48] dark:text-[#C9CEC8]">
                {copy.causalAttributionNotice}
              </p>

              {riskChartData.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF7F2] p-4 text-xs sm:text-sm text-[#464C48] dark:border-[#28332E] dark:bg-[#1B221F] dark:text-[#C9CEC8] space-y-2">
                    <p className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                      {copy.baselineModelTitle}
                    </p>
                    <p className="leading-relaxed">{copy.baselineModelBody}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                      {copy.recordedProfileTitle}
                    </p>
                    <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                      {copy.recordedProfileSubtitle}
                    </p>
                    <dl className="divide-y divide-[#E4DDD0] border-t border-[#E4DDD0] dark:divide-[#28332E] dark:border-[#28332E]">
                      {recordedModifiableProfile.map((entry) => (
                        <div
                          key={entry.questionId}
                          className="py-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs"
                        >
                          <dt className="text-[#464C48] dark:text-[#C9CEC8]">
                            {entry.title}
                          </dt>
                          <dd className="font-mono-tabular font-medium text-[#1A1D1B] dark:text-[#F3F1EB] shrink-0">
                            {entry.valueLabel} · HR 1.00
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              ) : (
                <>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={180}>
                      <BarChart
                        data={riskChartData}
                        layout="vertical"
                        margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={gridStroke}
                          strokeOpacity={0.5}
                        />
                        <XAxis
                          type="number"
                          domain={[0.5, 'auto']}
                          tick={{ fontSize: 11, fill: tickColor }}
                          stroke={gridStroke}
                        />
                        <YAxis
                          dataKey="factor"
                          type="category"
                          width={120}
                          tick={{ fontSize: 11, fill: tickColor }}
                          stroke={gridStroke}
                        />
                        <ReferenceLine x={1} stroke={baselineStroke} strokeDasharray="3 3" />
                        <Tooltip />
                        <Bar
                          dataKey="hazardRatio"
                          name={copy.appliedHazardRatio}
                          fill={modeledStroke}
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="divide-y divide-[#E4DDD0] dark:divide-[#28332E]">
                    {est.riskBreakdown.map((item) => (
                      <div key={item.factorKey} className="py-3 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                            {item.label}
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8]">
                            HR {item.appliedHazardRatio.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#626964] dark:text-[#98A19B]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#464C48] dark:text-[#C9CEC8]">
                            {getRiskDirectionIcon(item.direction)}
                            <span>{copy.riskDirections[item.direction]}</span>
                          </span>
                          {item.modifiable && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{copy.modifiableLabel}</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Surface>

            <Surface className="p-5 sm:p-7 space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {copy.suitabilityMethodology}
              </h2>

              <div className="space-y-2 text-sm">
                <p className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {copy.missingInformation}
                </p>
                <p className="text-xs sm:text-sm text-[#464C48] dark:text-[#C9CEC8]">
                  {est.suitability.explanation}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-[#626964] dark:text-[#98A19B]">
                  {est.suitability.missingDataEffects.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 text-sm border-t border-[#E4DDD0] pt-4 dark:border-[#28332E]">
                <p className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {copy.uncertaintyDecomposition}
                </p>
                <p className="text-xs text-[#464C48] dark:text-[#C9CEC8]">
                  {est.uncertainty.explanation}
                </p>
                <p className="text-xs font-mono-tabular text-[#626964] dark:text-[#98A19B]">
                  {copy.parameterSpread}: ±
                  {(est.uncertainty.components.modelParameterSpreadYears / 2).toFixed(2)}{' '}
                  {copy.yearsShort} · {copy.mortalityTableSpread}: ±
                  {(est.uncertainty.components.populationMortalitySpreadYears / 2).toFixed(2)}{' '}
                  {copy.yearsShort}
                </p>
              </div>

              {result.modelMetadata && result.datasetMetadata && (
                <div className="space-y-2 text-xs border-t border-[#E4DDD0] pt-4 dark:border-[#28332E] text-[#626964] dark:text-[#98A19B]">
                  <p className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                    {copy.modelDatasetVersions}
                  </p>
                  <p className="font-mono-tabular">
                    {copy.modelPrefix}: {result.modelMetadata.modelId}@
                    {result.modelMetadata.version}
                  </p>
                  <p className="font-mono-tabular">
                    {copy.datasetPrefix}: {result.datasetMetadata.datasetId}@
                    {result.datasetMetadata.datasetVersion} (
                    {result.datasetMetadata.sourceOrganization})
                  </p>
                  {result.datasetMetadata.sourceUrl && (
                    <p>
                      {copy.officialSource}:{' '}
                      <a
                        href={result.datasetMetadata.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1B4D3E] underline hover:text-[#143B2F] dark:text-[#58B894] dark:hover:text-[#6EC7A5]"
                      >
                        {result.datasetMetadata.sourceUrl}
                      </a>
                    </p>
                  )}
                  <ul className="list-disc pl-5 space-y-1 pt-1">
                    {result.modelMetadata.limitations.map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Surface>
          </div>

          {/* What-If Simulator */}
          <WhatIfSimulatorPanel
            originalPayload={normalizedPayload}
            executionMode={inspectionMode}
            modelId={result.modelMetadata?.modelId}
          />
        </>
      )}

      {/* Optional Account, Saved History, Lifetime Premium ($1.99), Roadmap & AI Assistant */}
      <PremiumExperiencePanel
        normalizedPayload={normalizedPayload}
        calculationResult={result}
      />
    </Container>
  );
}
