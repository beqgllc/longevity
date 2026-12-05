import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PreferencesProvider } from '../src/context/PreferencesContext';
import { ResultsPage } from '../src/pages/ResultsPage';
import { AssessmentEngine } from '../src/services/AssessmentEngine';
import { runAssessmentWhatIfSimulation } from '../src/services/assessmentSubmissionService';
import {
  buildAssessmentCsv,
  buildAssessmentPdfBytes,
} from '../src/services/reportExportService';

function createCompleteEngine(executionMode: 'production' | 'development-synthetic' = 'production') {
  const engine = new AssessmentEngine({
    persistDraft: false,
    executionMode,
    initialDraft: {
      currentStepIndex: 24,
      answers: {
        q01_age: 45,
        q02_sex_assigned_at_birth: 'female',
        q03_country_residence: { countryCode: 'US', countryName: 'United States' },
        q05_overall_health: 'very_good',
        q06_chronic_conditions: ['none_of_the_above'],
        q07_cardiovascular_event: ['none_of_the_above'],
        q08_cancer_diagnosis: 'never_diagnosed',
        q09_diabetes: 'no',
        q12_smoking_status: 'daily_smoker',
        q13_vaping_nicotine: ['never_used'],
        q14_alcohol_consumption: '1_2_weekly',
        q15_physical_activity: 'none',
        q16_strength_training: 'never',
        q17_sitting_time: '8_10_hours',
        q18_eating_habits: 'mixed_diet',
        q20_sleep_duration: '7_9_hours',
        q21_sleep_difficulties: ['no_known_difficulties'],
        q25_environmental_hazards: 'minimal',
      },
      skippedQuestions: { q04_postal_code: true },
    },
  });
  engine.calculateInitialEstimate();
  return engine;
}

describe('ResultsPage & Survival Curve Uncertainty Integration', () => {
  it('computes coherent per-age 90% survival and mortality uncertainty intervals', () => {
    const engine = createCompleteEngine('production');
    const result = engine.getState().lastSubmission!.calculationResult;
    const est = result.estimates!;

    const ci = est.uncertainty.survivalCurveInterval90;
    expect(ci).toBeDefined();
    expect(ci!.length).toBe(est.survivalCurve.length);

    for (let i = 0; i < ci!.length; i++) {
      expect(ci![i].age).toBe(est.survivalCurve[i].age);
      expect(ci![i].lowerSurvival).toBeLessThanOrEqual(ci![i].upperSurvival);
      expect(ci![i].lowerQx).toBeLessThanOrEqual(ci![i].upperQx);
    }
  });

  it('renders incomplete assessment state when AssessmentEngine has no calculated submission', () => {
    const emptyEngine = new AssessmentEngine({ persistDraft: false });
    const html = renderToStaticMarkup(
      <PreferencesProvider>
        <ResultsPage engine={emptyEngine} onNavigate={() => {}} />
      </PreferencesProvider>
    );

    expect(html).toContain('Complete the 25-Question Assessment to View Results');
    expect(html).toContain('0 of 25 questions');
  });

  it('renders remaining life expectancy, 90% uncertainty intervals, download controls, and multi-scenario What-If comparison controls', () => {
    const engine = createCompleteEngine('production');
    const est = engine.getState().lastSubmission!.calculationResult.estimates!;

    const html = renderToStaticMarkup(
      <PreferencesProvider>
        <ResultsPage engine={engine} onNavigate={() => {}} />
      </PreferencesProvider>
    );

    expect(html).toContain('Longevity Estimation Dashboard');
    expect(html).toContain(est.estimatedRemainingYears.toFixed(1));
    expect(html).toContain(est.uncertainty.remainingYearsInterval90.lower.toFixed(1));
    expect(html).toContain(est.uncertainty.remainingYearsInterval90.upper.toFixed(1));
    expect(html).toContain('90% Uncertainty Interval');
    expect(html).toContain('Survival Probability S(t)');
    expect(html).toContain('Annual Mortality Rate q(x)');
    expect(html).toContain('Recorded Modifiable Profile (Unweighted in Baseline)');
    expect(html).toContain('Download CSV');
    expect(html).toContain('Download PDF');
    expect(html).toContain('Compare Multiple What-If Scenarios on Chart');
    expect(html).toContain('Never smoked');
    expect(html).toContain('Combined low-risk habits');
  });

  it('builds a structured UTF-8 CSV report with longevity estimates, risk breakdown, curve data, and formula injection protection', () => {
    const engine = createCompleteEngine('development-synthetic');
    const sub = engine.getState().lastSubmission!;
    const scenarioSim = runAssessmentWhatIfSimulation(
      sub.normalizedPayload,
      [{ questionId: 'q12_smoking_status', newValue: 'never_smoked', label: '=SUM(A1:A2)' }],
      'development-synthetic'
    );

    const csv = buildAssessmentCsv({
      result: sub.calculationResult,
      normalizedPayload: sub.normalizedPayload,
      language: 'en',
      comparisonScenarios: [
        {
          id: 'sc-1',
          label: '=HYPERLINK("http://evil.invalid","Click")',
          simulation: scenarioSim,
        },
      ],
      generatedAtIso: '2026-12-04T20:00:00.000Z',
    });

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Estimated Remaining Life Expectancy');
    expect(csv).toContain('Modeled Risk Factor Breakdown');
    expect(csv).toContain('Age');
    expect(csv).toContain('What-If Scenario Comparisons');
    // Formula strings starting with '=' must be escaped with leading apostrophe
    expect(csv).toContain("\"'=HYPERLINK");
    expect(csv).toContain("\"'=SUM");
  });

  it('generates a valid standards-compliant PDF 1.4 binary containing report sections and xref table', () => {
    const engine = createCompleteEngine('development-synthetic');
    const sub = engine.getState().lastSubmission!;

    const pdfBytes = buildAssessmentPdfBytes({
      result: sub.calculationResult,
      normalizedPayload: sub.normalizedPayload,
      language: 'en',
      generatedAtIso: '2026-12-04T20:00:00.000Z',
    });

    const pdfText = new TextDecoder('latin1').decode(pdfBytes);
    expect(pdfText.startsWith('%PDF-1.4')).toBe(true);
    expect(pdfText).toContain('xref');
    expect(pdfText).toContain('trailer');
    expect(pdfText.trim().endsWith('%%EOF')).toBe(true);
    expect(pdfText).toContain('Left to Live');
    expect(pdfText).toContain('Estimated Remaining Life Expectancy');
    expect(pdfText).toContain('Modeled Risk Factor Breakdown');
  });
});
