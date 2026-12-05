import { ExternalLink, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import {
  Container,
  DisclosureNotice,
  Divider,
  Eyebrow,
  Section,
  Surface,
} from '../design-system/primitives';
import { TRANSLATIONS } from '../i18n/translations';
import { listMortalityDatasets } from '../lib/longevity/datasets/registry';
import {
  checkModelDatasetCompatibility,
  listStatisticalModels,
} from '../lib/longevity/models/registry';

export function MethodologyPage() {
  const { preferences } = usePreferences();
  const t = TRANSLATIONS[preferences.language].methodology;

  const productionDatasets = useMemo(
    () => listMortalityDatasets({ includeSynthetic: false }),
    []
  );
  const allDatasets = useMemo(
    () => listMortalityDatasets({ includeSynthetic: true }),
    []
  );
  const productionModels = useMemo(
    () => listStatisticalModels({ includeSynthetic: false }),
    []
  );
  const allModels = useMemo(
    () => listStatisticalModels({ includeSynthetic: true }),
    []
  );

  const [selectedDatasetId, setSelectedDatasetId] = useState(
    productionDatasets[0]?.datasetId ?? allDatasets[0]?.datasetId ?? ''
  );
  const [selectedModelId, setSelectedModelId] = useState(
    productionModels[0]?.modelId ?? allModels[0]?.modelId ?? ''
  );

  const inspectedDataset =
    allDatasets.find((d) => d.datasetId === selectedDatasetId) ?? null;
  const inspectedModel =
    allModels.find((m) => m.modelId === selectedModelId) ?? null;

  const compatibility = useMemo(() => {
    if (!inspectedDataset || !inspectedModel) return null;
    return checkModelDatasetCompatibility(inspectedModel, inspectedDataset);
  }, [inspectedDataset, inspectedModel]);

  return (
    <Section>
      <Container className="space-y-10">
        <div className="max-w-3xl space-y-3">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {t.title}
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {t.subtitle}
          </p>
        </div>

        <DisclosureNotice
          tone="caution"
          title={t.disclosureTitle}
          body={t.disclosureBody}
        />

        {/* Core Methodology Pillars */}
        <div className="grid gap-6 md:grid-cols-2">
          {t.sections.map((sec) => (
            <Surface key={sec.title} className="p-6 space-y-2">
              <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                {sec.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {sec.body}
              </p>
            </Surface>
          ))}
        </div>

        <Divider />

        {/* Scientific Transparency Explorer: Mortality Datasets & Statistical Model Registry */}
        <div className="space-y-6">
          <div className="space-y-1">
            <Eyebrow>Scientific Transparency Registry</Eyebrow>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
              Mortality Dataset & Statistical Model Inspector
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Production datasets registered: <span className="font-mono-tabular font-semibold">{productionDatasets.length}</span> · Production models registered: <span className="font-mono-tabular font-semibold">{productionModels.length}</span>. Development-only synthetic fixtures are isolated below and strictly blocked from production estimates.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Mortality Dataset Inspector */}
            <Surface className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="dataset-inspector-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Inspect Registered Mortality Dataset
                </label>
                <select
                  id="dataset-inspector-select"
                  value={selectedDatasetId}
                  onChange={(e) => setSelectedDatasetId(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#161C28]"
                >
                  {allDatasets.map((d) => (
                    <option key={d.datasetId} value={d.datasetId}>
                      {d.isSynthetic ? '[SYNTHETIC DEV ONLY] ' : ''}
                      {d.countryName} ({d.sexClassification}) · v{d.datasetVersion}
                    </option>
                  ))}
                </select>
              </div>

              {inspectedDataset && (
                <div className="space-y-3 text-xs sm:text-sm">
                  {inspectedDataset.isSynthetic && (
                    <p className="font-semibold text-amber-800 dark:text-amber-300">
                      SYNTHETIC — DEVELOPMENT ONLY ({inspectedDataset.environmentRestriction})
                    </p>
                  )}

                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Source Organization</dt>
                      <dd className="font-medium">{inspectedDataset.sourceOrganization}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Publication Year</dt>
                      <dd className="font-mono-tabular font-medium">
                        {inspectedDataset.publicationYear} (Effective {inspectedDataset.effectiveDate})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Population & Age Range</dt>
                      <dd className="font-mono-tabular font-medium">
                        {inspectedDataset.countryCode} / {inspectedDataset.region ?? 'National'} · {inspectedDataset.sexClassification} · {inspectedDataset.ageRange.minAge}–{inspectedDataset.ageRange.maxAge}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Dataset Version</dt>
                      <dd className="font-mono-tabular font-medium">
                        {inspectedDataset.datasetId}@{inspectedDataset.datasetVersion}
                      </dd>
                    </div>
                  </dl>

                  {inspectedDataset.openEndedIntervalYears !== undefined && (
                    <p className="text-xs font-mono-tabular text-slate-600 dark:text-slate-400">
                      Open-ended {inspectedDataset.ageRange.maxAge}+ life expectancy (<span className="italic">e</span>_{inspectedDataset.ageRange.maxAge}):{' '}
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {inspectedDataset.openEndedIntervalYears.toFixed(2)} yrs
                      </span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={inspectedDataset.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-blue-700 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      <span>Source Record / DOI</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    {inspectedDataset.datasetId.startsWith('us-cdc-nchs-2024-') && (
                      <a
                        href="/assets/aistudio/nvsr75-05_43e24a1f.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-blue-700 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Official CDC PDF (NVSR Vol. 75, No. 5)</span>
                      </a>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Data Limitations
                    </p>
                    <ul className="mt-1 list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {inspectedDataset.dataLimitations.map((lim) => (
                        <li key={lim}>{lim}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Sample Annual Conditional Mortality Probabilities (q_x)
                    </p>
                    <div className="grid grid-cols-4 gap-2 text-xs font-mono-tabular">
                      {[25, 45, 65, 85].map((age) => (
                        <div
                          key={age}
                          className="rounded border border-slate-200 p-2 dark:border-slate-800"
                        >
                          <div className="text-slate-500">Age {age}</div>
                          <div className="font-semibold">
                            {inspectedDataset.annualMortalityProbabilities[age]?.toFixed(5) ?? 'N/A'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Surface>

            {/* Statistical Model Inspector */}
            <Surface className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="model-inspector-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Inspect Registered Statistical Model
                </label>
                <select
                  id="model-inspector-select"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#161C28]"
                >
                  {allModels.map((m) => (
                    <option key={m.modelId} value={m.modelId}>
                      {m.isSyntheticOnly ? '[SYNTHETIC DEV ONLY] ' : ''}
                      {m.modelId}@{m.version}
                    </option>
                  ))}
                </select>
              </div>

              {inspectedModel && (
                <div className="space-y-3 text-xs">
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Development Population</dt>
                      <dd className="font-medium">{inspectedModel.developmentPopulation}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Validation Population</dt>
                      <dd className="font-medium">{inspectedModel.validationPopulation}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Calibration & Validation</dt>
                      <dd className="font-medium">
                        {inspectedModel.calibrationInfo} — {inspectedModel.validationResults.notes}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                      Model Limitations
                    </p>
                    <ul className="mt-1 list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
                      {inspectedModel.modelLimitations.map((lim) => (
                        <li key={lim}>{lim}</li>
                      ))}
                    </ul>
                  </div>

                  {compatibility && (
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                      <p className="font-semibold">
                        Model-to-Dataset Compatibility Check:{' '}
                        {compatibility.compatible ? 'Compatible' : 'Incompatible'}
                      </p>
                      {!compatibility.compatible && (
                        <ul className="mt-1 list-disc pl-5 text-rose-700 dark:text-rose-400">
                          {compatibility.reasons.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Surface>
          </div>
        </div>
      </Container>
    </Section>
  );
}
