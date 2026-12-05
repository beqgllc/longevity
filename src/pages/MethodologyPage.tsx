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
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB] text-balance">
            {t.title}
          </h1>
          <p className="text-base leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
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
              <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                {sec.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#464C48] dark:text-[#C9CEC8]">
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
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              Mortality Dataset & Statistical Model Inspector
            </h2>
            <p className="text-sm text-[#464C48] dark:text-[#C9CEC8]">
              Production datasets registered:{' '}
              <span className="font-mono-tabular font-semibold text-[#1B4D3E] dark:text-[#58B894]">
                {productionDatasets.length}
              </span>{' '}
              · Production models registered:{' '}
              <span className="font-mono-tabular font-semibold text-[#1B4D3E] dark:text-[#58B894]">
                {productionModels.length}
              </span>
              . Development-only synthetic fixtures are isolated below and strictly blocked from production estimates.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Mortality Dataset Inspector */}
            <Surface className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="dataset-inspector-select"
                  className="block text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8]"
                >
                  Inspect Registered Mortality Dataset
                </label>
                <select
                  id="dataset-inspector-select"
                  value={selectedDatasetId}
                  onChange={(e) => setSelectedDatasetId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 text-sm text-[#1A1D1B] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB] dark:focus-visible:outline-[#58B894]"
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
                    <p className="font-semibold text-[#9A6324] dark:text-[#E0A96D]">
                      SYNTHETIC — DEVELOPMENT ONLY ({inspectedDataset.environmentRestriction})
                    </p>
                  )}

                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-[#626964] dark:text-[#98A19B]">Source Organization</dt>
                      <dd className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedDataset.sourceOrganization}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#626964] dark:text-[#98A19B]">Publication Year</dt>
                      <dd className="font-mono-tabular font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedDataset.publicationYear} (Effective {inspectedDataset.effectiveDate})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#626964] dark:text-[#98A19B]">Population & Age Range</dt>
                      <dd className="font-mono-tabular font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedDataset.countryCode} / {inspectedDataset.region ?? 'National'} ·{' '}
                        {inspectedDataset.sexClassification} · {inspectedDataset.ageRange.minAge}–
                        {inspectedDataset.ageRange.maxAge}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#626964] dark:text-[#98A19B]">Dataset Version</dt>
                      <dd className="font-mono-tabular font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedDataset.datasetId}@{inspectedDataset.datasetVersion}
                      </dd>
                    </div>
                  </dl>

                  {inspectedDataset.openEndedIntervalYears !== undefined && (
                    <p className="text-xs font-mono-tabular text-[#464C48] dark:text-[#C9CEC8]">
                      Open-ended {inspectedDataset.ageRange.maxAge}+ life expectancy (
                      <span className="italic">e</span>_{inspectedDataset.ageRange.maxAge}):{' '}
                      <span className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedDataset.openEndedIntervalYears.toFixed(2)} yrs
                      </span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <a
                      href={inspectedDataset.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#1B4D3E] underline hover:text-[#143B2F] dark:text-[#58B894] dark:hover:text-[#6EC7A5]"
                    >
                      <span>Source Record / DOI</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    {inspectedDataset.datasetId.startsWith('us-cdc-nchs-2024-') && (
                      <a
                        href="/assets/aistudio/nvsr75-05_43e24a1f.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-[#1B4D3E] underline hover:text-[#143B2F] dark:text-[#58B894] dark:hover:text-[#6EC7A5]"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Official CDC PDF (NVSR Vol. 75, No. 5)</span>
                      </a>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8]">
                      Data Limitations
                    </p>
                    <ul className="mt-1 list-disc pl-5 space-y-1 text-xs text-[#626964] dark:text-[#98A19B]">
                      {inspectedDataset.dataLimitations.map((lim) => (
                        <li key={lim}>{lim}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8] mb-1.5">
                      Sample Annual Conditional Mortality Probabilities (q_x)
                    </p>
                    <div className="grid grid-cols-4 gap-2 text-xs font-mono-tabular">
                      {[25, 45, 65, 85].map((age) => (
                        <div
                          key={age}
                          className="rounded-xl border border-[#E4DDD0] bg-[#FAF7F2] p-2.5 dark:border-[#28332E] dark:bg-[#1B221F]"
                        >
                          <div className="text-[#626964] dark:text-[#98A19B]">Age {age}</div>
                          <div className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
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
                  className="block text-xs font-semibold text-[#464C48] dark:text-[#C9CEC8]"
                >
                  Inspect Registered Statistical Model
                </label>
                <select
                  id="model-inspector-select"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D5CCBC] bg-white px-3 text-sm text-[#1A1D1B] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] dark:border-[#394840] dark:bg-[#1B221F] dark:text-[#F3F1EB] dark:focus-visible:outline-[#58B894]"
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
                      <dt className="text-[#626964] dark:text-[#98A19B]">Development Population</dt>
                      <dd className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedModel.developmentPopulation}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#626964] dark:text-[#98A19B]">Validation Population</dt>
                      <dd className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedModel.validationPopulation}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#626964] dark:text-[#98A19B]">Calibration & Validation</dt>
                      <dd className="font-medium text-[#1A1D1B] dark:text-[#F3F1EB]">
                        {inspectedModel.calibrationInfo} — {inspectedModel.validationResults.notes}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p className="font-semibold text-[#464C48] dark:text-[#C9CEC8]">
                      Model Limitations
                    </p>
                    <ul className="mt-1 list-disc pl-5 space-y-1 text-[#626964] dark:text-[#98A19B]">
                      {inspectedModel.modelLimitations.map((lim) => (
                        <li key={lim}>{lim}</li>
                      ))}
                    </ul>
                  </div>

                  {compatibility && (
                    <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF7F2] p-3 dark:border-[#28332E] dark:bg-[#1B221F]">
                      <p className="font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
                        Model-to-Dataset Compatibility Check:{' '}
                        <span
                          className={
                            compatibility.compatible
                              ? 'text-[#1B4D3E] dark:text-[#58B894]'
                              : 'text-[#9F2D2D] dark:text-[#F28B82]'
                          }
                        >
                          {compatibility.compatible ? 'Compatible' : 'Incompatible'}
                        </span>
                      </p>
                      {!compatibility.compatible && (
                        <ul className="mt-1 list-disc pl-5 text-[#9F2D2D] dark:text-[#F28B82]">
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
