import { ArrowLeft, ExternalLink, FileText, FlaskConical, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Button,
  Container,
  DisclosureNotice,
  Eyebrow,
  Surface,
} from '../../design-system/primitives';
import type {
  EngineExecutionMode,
  LongevityCalculationResult,
  NormalizedAssessmentPayload,
} from '../../lib/longevity/types';
import { submitNormalizedAssessment } from '../../services/assessmentSubmissionService';
import type { AppRoute } from '../../types/foundation';
import { PremiumExperiencePanel } from '../premium/PremiumExperiencePanel';
import { WhatIfSimulatorPanel } from './WhatIfSimulatorPanel';

interface AssessmentOutcomeViewProps {
  normalizedPayload: NormalizedAssessmentPayload;
  initialResult: LongevityCalculationResult;
  onEditAssessment: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function AssessmentOutcomeView({
  normalizedPayload,
  initialResult,
  onEditAssessment,
  onNavigate,
}: AssessmentOutcomeViewProps) {
  // Production mode is strictly default. Synthetic mode is isolated for explicit developer inspection only.
  const [inspectionMode, setInspectionMode] =
    useState<EngineExecutionMode>(initialResult.executionMode);

  const activeSubmission = useMemo(() => {
    if (inspectionMode === initialResult.executionMode) {
      return { normalizedPayload, calculationResult: initialResult };
    }
    return submitNormalizedAssessment(normalizedPayload, inspectionMode);
  }, [initialResult, inspectionMode, normalizedPayload]);

  const result = activeSubmission.calculationResult;
  const est = result.estimates;
  const isPeriodBaselineOnly =
    result.modelMetadata?.modelId === 'us-cdc-2024-period-baseline';
  const isCdcNvsrDataset =
    result.datasetMetadata?.datasetId.startsWith('us-cdc-nchs-2024-') ?? false;

  const survivalChartData = useMemo(() => {
    if (!est) return [];
    return est.survivalCurve
      .filter((_, idx) => idx % 2 === 0 || idx === est.survivalCurve.length - 1)
      .map((pt) => ({
        age: pt.age,
        modeledPct: Number((pt.cumulativeSurvival * 100).toFixed(1)),
        baselinePct: Number((pt.baselineCumulativeSurvival * 100).toFixed(1)),
      }));
  }, [est]);

  const riskChartData = useMemo(() => {
    if (!est) return [];
    return est.riskBreakdown.slice(0, 6).map((r) => ({
      factor: r.factorKey.replace(/_/g, ' '),
      hazardRatio: r.appliedHazardRatio,
      logHr: r.logHazardContribution,
    }));
  }, [est]);

  return (
    <Container className="py-10 sm:py-14 space-y-8">
      {/* Header Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Eyebrow>Statistical Assessment Output</Eyebrow>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Longevity Estimation Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={onEditAssessment}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Edit Answers</span>
          </Button>
          <Button variant="ghost" onClick={() => onNavigate('methodology')}>
            Inspect Data & Models
          </Button>
        </div>
      </div>

      {/* Prominent non-prognosis scientific disclosure */}
      <DisclosureNotice
        tone="neutral"
        title="Population-Based Statistical Estimate — Not an Individual Medical Prognosis"
        body={result.disclosures.populationEstimateNotice}
      />

      {/* Explicit SYNTHETIC banner if user toggled developer synthetic sandbox */}
      {result.isSyntheticResult && (
        <DisclosureNotice
          tone="caution"
          title="SYNTHETIC — DEVELOPMENT ONLY (NOT A PRODUCTION ESTIMATE)"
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
              className="mt-0.5 h-6 w-6 shrink-0 text-amber-700 dark:text-amber-400"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                Production Statistical Model Not Yet Attached ({result.status})
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {result.statusReason}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Left to Live refuses to invent hazard ratios or fabricate mortality rates. Until externally validated national life tables and multivariable survival coefficients are registered for production, no production lifespan number is generated.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#161C28] space-y-3">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Requested Population Stratum (Normalized Safely)
            </p>
            <dl className="grid gap-3 sm:grid-cols-4 text-sm font-mono-tabular">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Age</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">
                  {result.requestedPopulation.ageYears ?? 'Missing'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Sex at Birth</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">
                  {result.requestedPopulation.sexAssignedAtBirth ?? 'Missing'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Country</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">
                  {result.requestedPopulation.countryCode ?? 'Missing'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Region</dt>
                <dd className="font-semibold text-slate-900 dark:text-slate-100">
                  {result.requestedPopulation.region ?? 'National'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Isolated Development-Only Synthetic Sandbox Trigger */}
          <div className="border-t border-slate-200 pt-5 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
              Developers and auditors can inspect the survival curve visualizations, bootstrap uncertainty calculations, and What-If simulator using the explicitly marked synthetic mathematical fixture (supported for US Male/Female ages 18–95).
            </p>
            <Button
              variant="secondary"
              onClick={() => setInspectionMode('development-synthetic')}
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>Inspect Synthetic Math Sandbox</span>
            </Button>
          </div>
        </Surface>
      ) : (
        <>
          {isPeriodBaselineOnly && !result.isSyntheticResult && (
            <DisclosureNotice
              tone="neutral"
              title="Official U.S. 2024 Period Life-Table Baseline Active (Age & Sex Only)"
              body="This production estimate uses the official CDC/NCHS United States Life Tables, 2024 (NVSR Vol. 75, No. 5) with an unadjusted hazard ratio (HR = 1.00). Individual lifestyle, behavioral, and medical history responses are collected cleanly but do not adjust this baseline until an externally validated multivariable survival model is registered."
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {isCdcNvsrDataset && (
              <a
                href="/assets/aistudio/nvsr75-05_43e24a1f.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Inspect CDC/NCHS 2024 Life Tables PDF (NVSR 75-05)</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              </a>
            )}

            <div className="ml-auto flex flex-wrap items-center gap-2">
              {inspectionMode === 'development-synthetic' ? (
                <Button
                  variant="secondary"
                  onClick={() => setInspectionMode('production')}
                >
                  Return to Production Baseline
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setInspectionMode('development-synthetic')}
                >
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  <span>Inspect Synthetic Math Sandbox</span>
                </Button>
              )}
            </div>
          </div>

          {/* Primary KPI Summary Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Estimated Remaining Lifespan
              </p>
              <p className="text-3xl font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
                {est.estimatedRemainingYears.toFixed(1)}{' '}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  yrs
                </span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Population baseline: {est.baselineRemainingYears.toFixed(1)} yrs
              </p>
            </Surface>

            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Expected Age (Statistical Mean)
              </p>
              <p className="text-3xl font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
                {est.expectedAgeAtDeath.toFixed(1)}{' '}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  yrs
                </span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Not a predicted calendar date
              </p>
            </Surface>

            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                90% Model Uncertainty Interval
              </p>
              <p className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-slate-50">
                {est.uncertainty.remainingYearsInterval90.lower}–
                {est.uncertainty.remainingYearsInterval90.upper}{' '}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  yrs
                </span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Individual IQR: {est.uncertainty.components.individualOutcomeInterquartileYears.p25RemainingYears}–
                {est.uncertainty.components.individualOutcomeInterquartileYears.p75RemainingYears} yrs
              </p>
            </Surface>

            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Model-Data Suitability
              </p>
              <p className="text-2xl font-bold capitalize text-slate-900 dark:text-slate-50">
                {est.suitability.suitabilityLevel}
              </p>
              <p className="text-xs font-mono-tabular text-slate-600 dark:text-slate-400">
                {est.suitability.answeredCount} / {est.suitability.totalPrimaryCount} questions answered
              </p>
            </Surface>
          </div>

          {/* Interactive Survival Curve Chart */}
          <Surface className="p-5 sm:p-7 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50">
                Cumulative Survival Probability Curve S(t)
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {isPeriodBaselineOnly
                  ? 'Displays the unadjusted U.S. 2024 CDC/NCHS period survival curve S(t) from your current age (HR = 1.00).'
                  : 'Compares your population mortality baseline against the multivariable adjusted survival curve from your current age.'}
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={survivalChartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                  <XAxis dataKey="age" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="baselinePct"
                    name="Population Baseline (%)"
                    stroke="#64748b"
                    fill="#94a3b8"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="modeledPct"
                    name="Modeled Estimate (%)"
                    stroke="#2563eb"
                    fill="#3b82f6"
                    fillOpacity={0.18}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Surface>

          {/* Risk Breakdown & Missing Data / Model Explanations */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Surface className="p-5 sm:p-7 space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                Modeled Risk Factor Breakdown
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {result.disclosures.causalAttributionNotice}
              </p>

              {riskChartData.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:text-sm text-slate-600 dark:border-slate-800 dark:bg-[#161C28] dark:text-slate-300 space-y-2">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Baseline Actuarial Model (Zero Lifestyle Hazard Weights Applied)
                  </p>
                  <p className="leading-relaxed">
                    Under <span className="font-mono-tabular">{result.modelMetadata?.modelId}</span>, every lifestyle and clinical predictor carries a neutral multiplier (<span className="font-mono-tabular">HR = 1.00</span>) because no peer-reviewed multivariable hazard model has been attached yet. Left to Live never fabricates mortality multipliers.
                  </p>
                </div>
              ) : (
                <>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={riskChartData}
                        layout="vertical"
                        margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                        <XAxis type="number" domain={[0.5, 'auto']} tick={{ fontSize: 11 }} />
                        <YAxis dataKey="factor" type="category" width={120} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="hazardRatio" name="Applied Hazard Ratio" fill="#2563eb" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {est.riskBreakdown.map((item) => (
                      <div key={item.factorKey} className="py-3 space-y-1">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {item.label}
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-300">
                            HR {item.appliedHazardRatio.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Surface>

            <Surface className="p-5 sm:p-7 space-y-5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                Suitability, Missing Data & Methodology Details
              </h2>

              <div className="space-y-2 text-sm">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Effect of Missing or Undisclosed Information
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {est.suitability.explanation}
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {est.suitability.missingDataEffects.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 text-sm border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Uncertainty Decomposition
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {est.uncertainty.explanation}
                </p>
                <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                  Parameter spread: ±{(est.uncertainty.components.modelParameterSpreadYears / 2).toFixed(2)} yrs · Mortality table spread: ±{(est.uncertainty.components.populationMortalitySpreadYears / 2).toFixed(2)} yrs
                </p>
              </div>

              {result.modelMetadata && result.datasetMetadata && (
                <div className="space-y-2 text-xs border-t border-slate-200 pt-4 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Model & Dataset Versions
                  </p>
                  <p className="font-mono-tabular">
                    Model: {result.modelMetadata.modelId}@{result.modelMetadata.version}
                  </p>
                  <p className="font-mono-tabular">
                    Dataset: {result.datasetMetadata.datasetId}@{result.datasetMetadata.datasetVersion} ({result.datasetMetadata.sourceOrganization})
                  </p>
                  {result.datasetMetadata.sourceUrl && (
                    <p>
                      Official Source:{' '}
                      <a
                        href={result.datasetMetadata.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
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
