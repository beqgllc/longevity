import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button, DisclosureNotice, Surface } from '../../design-system/primitives';
import type {
  EngineExecutionMode,
  NormalizedAssessmentPayload,
  WhatIfScenarioChange,
} from '../../lib/longevity/types';
import { runAssessmentWhatIfSimulation } from '../../services/assessmentSubmissionService';

interface WhatIfSimulatorPanelProps {
  originalPayload: NormalizedAssessmentPayload;
  executionMode: EngineExecutionMode;
  modelId?: string;
}

const SCENARIO_CONTROLS: {
  questionId: WhatIfScenarioChange['questionId'];
  label: string;
  options: { value: string; label: string }[];
}[] = [
  {
    questionId: 'q12_smoking_status',
    label: 'Combustible Tobacco Smoking',
    options: [
      { value: 'never_smoked', label: 'Never smoked' },
      { value: 'former_smoker', label: 'Former smoker (quit)' },
      { value: 'occasional_smoker', label: 'Smoke occasionally' },
      { value: 'daily_smoker', label: 'Smoke daily' },
    ],
  },
  {
    questionId: 'q15_physical_activity',
    label: 'Weekly Moderate-to-Vigorous Activity',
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
    label: 'Typical Eating Pattern',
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
    label: 'Nightly Sleep Duration',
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
    label: 'Daily Sitting Time',
    options: [
      { value: 'lt_4_hours', label: 'Less than 4 hours' },
      { value: '4_6_hours', label: '4–6 hours' },
      { value: '6_8_hours', label: 'More than 6–8 hours' },
      { value: '8_10_hours', label: 'More than 8–10 hours' },
      { value: 'gt_10_hours', label: 'More than 10 hours' },
    ],
  },
];

export function WhatIfSimulatorPanel({
  originalPayload,
  executionMode,
  modelId,
}: WhatIfSimulatorPanelProps) {
  const initialSelections = useMemo(() => {
    const map: Record<string, string> = {};
    for (const ctrl of SCENARIO_CONTROLS) {
      const val = originalPayload.answersByQuestionId[ctrl.questionId]?.normalizedValue;
      if (typeof val === 'string') {
        map[ctrl.questionId] = val;
      }
    }
    return map;
  }, [originalPayload]);

  const [scenarioSelections, setScenarioSelections] =
    useState<Record<string, string>>(initialSelections);

  const requestedChanges: WhatIfScenarioChange[] = useMemo(() => {
    const changes: WhatIfScenarioChange[] = [];
    for (const ctrl of SCENARIO_CONTROLS) {
      const nextVal = scenarioSelections[ctrl.questionId];
      const origVal = initialSelections[ctrl.questionId];
      if (nextVal && nextVal !== origVal) {
        const optLabel =
          ctrl.options.find((o) => o.value === nextVal)?.label ?? nextVal;
        changes.push({
          questionId: ctrl.questionId,
          newValue: nextVal,
          label: `${ctrl.label}: ${optLabel}`,
        });
      }
    }
    return changes;
  }, [initialSelections, scenarioSelections]);

  const simulation = useMemo(
    () =>
      runAssessmentWhatIfSimulation(
        originalPayload,
        requestedChanges,
        executionMode
      ),
    [executionMode, originalPayload, requestedChanges]
  );

  const chartData = useMemo(() => {
    const baseCurve = simulation.baselineResult.estimates?.survivalCurve ?? [];
    const hypoCurve = simulation.hypotheticalResult.estimates?.survivalCurve ?? [];
    return baseCurve
      .filter((_, idx) => idx % 2 === 0 || idx === baseCurve.length - 1)
      .map((pt) => {
        const hypoPt = hypoCurve.find((h) => h.age === pt.age);
        return {
          age: pt.age,
          baselineSurvivalPct: Number((pt.cumulativeSurvival * 100).toFixed(1)),
          hypotheticalSurvivalPct: Number(
            ((hypoPt?.cumulativeSurvival ?? pt.cumulativeSurvival) * 100).toFixed(1)
          ),
        };
      });
  }, [simulation]);

  const handleReset = () => {
    setScenarioSelections(initialSelections);
  };

  const baseEst = simulation.baselineResult.estimates;
  const hypoEst = simulation.hypotheticalResult.estimates;
  const isPeriodBaselineOnly =
    modelId === 'us-cdc-2024-period-baseline' ||
    simulation.baselineResult.modelMetadata?.modelId === 'us-cdc-2024-period-baseline';

  return (
    <Surface className="p-5 sm:p-7 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50">
            What-If Longevity Simulator
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Explore counterfactual lifestyle adjustments using the exact same statistical engine while preserving your original assessment.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={handleReset}
          disabled={requestedChanges.length === 0}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset to Original</span>
        </Button>
      </div>

      {isPeriodBaselineOnly && (
        <DisclosureNotice
          tone="caution"
          title="Unadjusted Period Baseline Active — Lifestyle Shifts Do Not Alter Output"
          body="The active U.S. 2024 CDC/NCHS baseline model reflects age-and-sex period life tables only (HR = 1.00) and does not yet include validated multivariable lifestyle coefficients. Recalculating hypothetical scenarios preserves exact baseline numbers rather than inventing arbitrary year gains; use Inspect Synthetic Math Sandbox above if you wish to audit multivariable What-If sensitivity."
        />
      )}

      {/* Modifiable Scenario Controls */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SCENARIO_CONTROLS.map((ctrl) => (
          <div key={ctrl.questionId} className="space-y-1.5">
            <label
              htmlFor={`whatif-${ctrl.questionId}`}
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {ctrl.label}
            </label>
            <select
              id={`whatif-${ctrl.questionId}`}
              value={scenarioSelections[ctrl.questionId] ?? ''}
              onChange={(e) =>
                setScenarioSelections((prev) => ({
                  ...prev,
                  [ctrl.questionId]: e.target.value,
                }))
              }
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100"
            >
              <option value="">Keep original ({initialSelections[ctrl.questionId] ?? 'unspecified'})</option>
              {ctrl.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Comparison Summary */}
      {baseEst && hypoEst && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#161C28]">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Original Baseline Assessment
            </p>
            <p className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-50">
              {baseEst.estimatedRemainingYears.toFixed(1)} yrs remaining
            </p>
            <p className="mt-1 text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
              90% interval: {baseEst.uncertainty.remainingYearsInterval90.lower}–
              {baseEst.uncertainty.remainingYearsInterval90.upper} yrs · Expected age:{' '}
              {baseEst.expectedAgeAtDeath.toFixed(1)}
            </p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
            <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
              Hypothetical Scenario
            </p>
            <p className="mt-1 text-2xl font-semibold font-mono-tabular text-slate-900 dark:text-slate-50">
              {hypoEst.estimatedRemainingYears.toFixed(1)} yrs remaining
            </p>
            <p className="mt-1 text-xs font-mono-tabular text-slate-700 dark:text-slate-200">
              90% interval: {hypoEst.uncertainty.remainingYearsInterval90.lower}–
              {hypoEst.uncertainty.remainingYearsInterval90.upper} yrs · Expected age:{' '}
              {hypoEst.expectedAgeAtDeath.toFixed(1)}
            </p>
          </div>
        </div>
      )}

      {simulation.appliedChanges.length > 0 && (
        <div className="rounded-xl border border-slate-200 p-4 text-xs sm:text-sm dark:border-slate-800">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            Variables changed in hypothetical scenario:
          </p>
          <ul className="mt-2 space-y-1 text-slate-600 dark:text-slate-300">
            {simulation.appliedChanges.map((c) => (
              <li key={c.questionId} className="font-mono-tabular text-xs">
                {c.label}: {c.fromValue} → {c.toValue}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Baseline vs Hypothetical Survival Curve */}
      {chartData.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Baseline vs. Hypothetical Conditional Survival Probability S(t) (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                <XAxis dataKey="age" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="baselineSurvivalPct"
                  name="Original Assessment"
                  stroke="#64748b"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="hypotheticalSurvivalPct"
                  name="Hypothetical Scenario"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <DisclosureNotice
        tone="neutral"
        title="Model Assumptions & Non-Guarantee Disclosure"
        body={`${simulation.modelAssumptionsNotice} ${simulation.noGuaranteeNotice} Unsupported medical-treatment scenarios are never simulated.`}
      />
    </Surface>
  );
}
