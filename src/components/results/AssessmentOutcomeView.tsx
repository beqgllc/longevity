import { ArrowLeft, ExternalLink, FileText, FlaskConical, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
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
import { RESULTS_TRANSLATIONS } from '../../i18n/resultsTranslations';
import { translateAnswerOption } from '../../i18n/answerOptionTranslations';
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
  const { preferences, resolvedTheme } = usePreferences();
  const copy = RESULTS_TRANSLATIONS[preferences.language];
  const isDark = resolvedTheme === 'dark';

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

  const gridStroke = isDark ? '#28332E' : '#E4DDD0';
  const tickColor = isDark ? '#98A19B' : '#626964';
  const baselineStroke = isDark ? '#98A19B' : '#737A75';
  const modeledStroke = isDark ? '#58B894' : '#1B4D3E';

  return (
    <Container className="py-10 sm:py-14 space-y-8">
      {/* Header Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {copy.dashboardTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={onEditAssessment}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.editAnswers}</span>
          </Button>
          <Button variant="ghost" onClick={() => onNavigate('methodology')}>
            {copy.inspectDataModels}
          </Button>
        </div>
      </div>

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
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">{copy.age}</dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {result.requestedPopulation.ageYears ?? copy.missing}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">{copy.sexAtBirth}</dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {translateAnswerOption(preferences.language, result.requestedPopulation.sexAssignedAtBirth ?? '', result.requestedPopulation.sexAssignedAtBirth ?? copy.missing)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">{copy.country}</dt>
                <dd className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                  {result.requestedPopulation.countryCode ?? copy.missing}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#626964] dark:text-[#98A19B]">{copy.region}</dt>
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
                <FileText className="h-4 w-4 text-[#1B4D3E] dark:text-[#58B894]" aria-hidden="true" />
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

          {/* Primary KPI Summary Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Surface muted className="p-5 space-y-1">
              <p className="text-xs font-medium text-[#1B4D3E] dark:text-[#58B894]">
                {copy.estimatedRemainingLifespan}
              </p>
              <p className="font-display text-3xl font-semibold tabular-nums text-[#1A1D1B] dark:text-[#F3F1EB]">
                {est.estimatedRemainingYears.toFixed(1)}{' '}
                <span className="font-sans text-sm font-normal text-[#626964] dark:text-[#98A19B]">
                  {copy.yearsShort}
                </span>
              </p>
              <p className="text-xs text-[#464C48] dark:text-[#C9CEC8]">
                {copy.populationBaseline}: {est.baselineRemainingYears.toFixed(1)} {copy.yearsShort}
              </p>
            </Surface>

            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-[#626964] dark:text-[#98A19B]">
                {copy.expectedAgeMean}
              </p>
              <p className="font-display text-3xl font-semibold tabular-nums text-[#1A1D1B] dark:text-[#F3F1EB]">
                {est.expectedAgeAtDeath.toFixed(1)}{' '}
                <span className="font-sans text-sm font-normal text-[#626964] dark:text-[#98A19B]">
                  {copy.yearsShort}
                </span>
              </p>
              <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                {copy.notCalendarDate}
              </p>
            </Surface>

            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-[#626964] dark:text-[#98A19B]">
                {copy.uncertainty90}
              </p>
              <p className="font-display text-2xl font-semibold tabular-nums text-[#1A1D1B] dark:text-[#F3F1EB]">
                {est.uncertainty.remainingYearsInterval90.lower}–
                {est.uncertainty.remainingYearsInterval90.upper}{' '}
                <span className="font-sans text-sm font-normal text-[#626964] dark:text-[#98A19B]">
                  {copy.yearsShort}
                </span>
              </p>
              <p className="text-xs text-[#626964] dark:text-[#98A19B]">
                {copy.individualIqr}: {est.uncertainty.components.individualOutcomeInterquartileYears.p25RemainingYears}–
                {est.uncertainty.components.individualOutcomeInterquartileYears.p75RemainingYears} {copy.yearsShort}
              </p>
            </Surface>

            <Surface className="p-5 space-y-1">
              <p className="text-xs font-medium text-[#626964] dark:text-[#98A19B]">
                {copy.suitability}
              </p>
              <p className="font-display text-2xl font-semibold capitalize text-[#1A1D1B] dark:text-[#F3F1EB]">
                {copy.suitabilityLevels[est.suitability.suitabilityLevel]}
              </p>
              <p className="text-xs font-mono-tabular text-[#464C48] dark:text-[#C9CEC8]">
                {copy.questionsAnswered(est.suitability.answeredCount, est.suitability.totalPrimaryCount)}
              </p>
            </Surface>
          </div>

          {/* Interactive Survival Curve Chart */}
          <Surface className="p-5 sm:p-7 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {copy.survivalCurveTitle}
              </h2>
              <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">
                {isPeriodBaselineOnly
                  ? copy.baselineCurveDescription
                  : copy.adjustedCurveDescription}
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={survivalChartData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={0.5} />
                  <XAxis dataKey="age" tick={{ fontSize: 12, fill: tickColor }} stroke={gridStroke} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: tickColor }} stroke={gridStroke} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="baselinePct"
                    name={copy.populationBaselineLegend}
                    stroke={baselineStroke}
                    fill={baselineStroke}
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="modeledPct"
                    name={copy.modeledEstimateLegend}
                    stroke={modeledStroke}
                    fill={modeledStroke}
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
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {copy.modeledRiskBreakdown}
              </h2>
              <p className="text-xs sm:text-sm text-[#464C48] dark:text-[#C9CEC8]">
                {copy.causalAttributionNotice}
              </p>

              {riskChartData.length === 0 ? (
                <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF7F2] p-4 text-xs sm:text-sm text-[#464C48] dark:border-[#28332E] dark:bg-[#1B221F] dark:text-[#C9CEC8] space-y-2">
                  <p className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                    {copy.baselineModelTitle}
                  </p>
                  <p className="leading-relaxed">
                    {copy.baselineModelBody}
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
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={0.5} />
                        <XAxis type="number" domain={[0.5, 'auto']} tick={{ fontSize: 11, fill: tickColor }} stroke={gridStroke} />
                        <YAxis dataKey="factor" type="category" width={120} tick={{ fontSize: 11, fill: tickColor }} stroke={gridStroke} />
                        <Tooltip />
                        <Bar dataKey="hazardRatio" name={copy.appliedHazardRatio} fill={modeledStroke} radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="divide-y divide-[#E4DDD0] dark:divide-[#28332E]">
                    {est.riskBreakdown.map((item) => (
                      <div key={item.factorKey} className="py-3 space-y-1">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                            {item.label}
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8]">
                            HR {item.appliedHazardRatio.toFixed(2)}
                          </span>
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
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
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
                  {copy.parameterSpread}: ±{(est.uncertainty.components.modelParameterSpreadYears / 2).toFixed(2)} {copy.yearsShort} · {copy.mortalityTableSpread}: ±{(est.uncertainty.components.populationMortalitySpreadYears / 2).toFixed(2)} {copy.yearsShort}
                </p>
              </div>

              {result.modelMetadata && result.datasetMetadata && (
                <div className="space-y-2 text-xs border-t border-[#E4DDD0] pt-4 dark:border-[#28332E] text-[#626964] dark:text-[#98A19B]">
                  <p className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                    {copy.modelDatasetVersions}
                  </p>
                  <p className="font-mono-tabular">
                    {copy.modelPrefix}: {result.modelMetadata.modelId}@{result.modelMetadata.version}
                  </p>
                  <p className="font-mono-tabular">
                    {copy.datasetPrefix}: {result.datasetMetadata.datasetId}@{result.datasetMetadata.datasetVersion} ({result.datasetMetadata.sourceOrganization})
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
