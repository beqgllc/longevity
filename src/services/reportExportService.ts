import { RESULTS_TRANSLATIONS } from '../i18n/resultsTranslations';
import type {
  LongevityCalculationResult,
  NormalizedAssessmentPayload,
  WhatIfSimulationResult,
} from '../lib/longevity/types';
import type { SupportedLanguage } from '../types/foundation';

export interface ExportComparisonScenario {
  id: string;
  label: string;
  simulation: WhatIfSimulationResult;
}

export interface RecordedProfileEntry {
  questionId: string;
  title: string;
  valueLabel: string;
}

export interface ReportExportInput {
  result: LongevityCalculationResult;
  normalizedPayload: NormalizedAssessmentPayload;
  language: SupportedLanguage;
  recordedProfile?: RecordedProfileEntry[];
  comparisonScenarios?: ExportComparisonScenario[];
  generatedAtIso?: string;
}

const WINANSI_SPECIAL_MAP: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
};

function isWinAnsiChar(code: number): boolean {
  return (code >= 0x20 && code <= 0xff) || code in WINANSI_SPECIAL_MAP || code === 0x0a || code === 0x0d || code === 0x09;
}

function hasNonWinAnsiText(strings: string[]): boolean {
  for (const s of strings) {
    for (let i = 0; i < s.length; i++) {
      if (!isWinAnsiChar(s.charCodeAt(i))) {
        return true;
      }
    }
  }
  return false;
}

function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '""';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '""';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  const str = String(value);
  // Neutralize spreadsheet formula triggers on non-numeric strings
  const isSignedNumeric = /^[+-]?\d+(\.\d+)?$/.test(str.trim());
  const safeStr =
    !isSignedNumeric && /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safeStr.replace(/"/g, '""');
  return `"${escaped}"`;
}

function csvRow(cells: (string | number | boolean | null | undefined)[]): string {
  return cells.map(sanitizeCsvCell).join(',');
}

/**
 * Generates a structured RFC 4180 CSV document (UTF-8 with BOM) containing
 * assessment metadata, longevity estimate, 90% uncertainty intervals,
 * risk breakdown, optional comparison scenarios, and age-by-age survival curve.
 */
export function buildAssessmentCsv(input: ReportExportInput): string {
  const {
    result,
    normalizedPayload,
    language,
    recordedProfile = [],
    comparisonScenarios = [],
  } = input;
  const copy = RESULTS_TRANSLATIONS[language];
  const generatedAt = input.generatedAtIso ?? new Date().toISOString();
  const est = result.estimates;

  const lines: string[] = [];

  // Section 1: Metadata & Scientific Disclosures
  lines.push(csvRow(['Left to Live — Longevity Statistical Report']));
  lines.push(csvRow(['Generated At (UTC)', generatedAt]));
  lines.push(csvRow(['Assessment ID', normalizedPayload.assessmentId]));
  lines.push(csvRow(['Locale', language]));
  lines.push(csvRow(['Calculation Status', result.status]));
  lines.push(csvRow(['Execution Mode', result.executionMode]));
  lines.push(
    csvRow([
      copy.modelPrefix,
      result.modelMetadata
        ? `${result.modelMetadata.modelId}@${result.modelMetadata.version}`
        : 'unavailable',
    ])
  );
  lines.push(
    csvRow([
      copy.datasetPrefix,
      result.datasetMetadata
        ? `${result.datasetMetadata.datasetId}@${result.datasetMetadata.datasetVersion} (${result.datasetMetadata.sourceOrganization})`
        : 'unavailable',
    ])
  );
  lines.push(csvRow(['Official Source URL', result.datasetMetadata?.sourceUrl ?? '']));
  lines.push(csvRow(['Statistical Disclosure', copy.populationEstimateNotice]));
  if (result.isSyntheticResult) {
    lines.push(csvRow(['Synthetic Warning', result.syntheticWarningBanner ?? copy.syntheticTitle]));
  }
  lines.push('');

  // Section 2: Summary Longevity Estimate & Uncertainty Intervals
  if (est) {
    lines.push(csvRow(['Summary Metrics', 'Value', 'Unit / Notes']));
    lines.push(
      csvRow([
        copy.estimatedRemainingLifespan,
        est.estimatedRemainingYears.toFixed(2),
        copy.yearsShort,
      ])
    );
    lines.push(
      csvRow([
        copy.populationBaseline,
        est.baselineRemainingYears.toFixed(2),
        copy.yearsShort,
      ])
    );
    lines.push(
      csvRow([
        copy.expectedAgeMean,
        est.expectedAgeAtDeath.toFixed(2),
        `${copy.yearsShort} (${copy.notCalendarDate})`,
      ])
    );
    lines.push(
      csvRow([
        copy.uncertainty90,
        `${est.uncertainty.remainingYearsInterval90.lower.toFixed(1)} - ${est.uncertainty.remainingYearsInterval90.upper.toFixed(1)}`,
        copy.yearsShort,
      ])
    );
    lines.push(
      csvRow([
        copy.expectedAgeIntervalLabel,
        `${est.uncertainty.expectedAgeInterval90.lower.toFixed(1)} - ${est.uncertainty.expectedAgeInterval90.upper.toFixed(1)}`,
        copy.yearsShort,
      ])
    );
    lines.push(
      csvRow([
        copy.individualIqr,
        `${est.uncertainty.components.individualOutcomeInterquartileYears.p25RemainingYears} - ${est.uncertainty.components.individualOutcomeInterquartileYears.p75RemainingYears}`,
        `p50=${est.uncertainty.components.individualOutcomeInterquartileYears.p50RemainingYears} ${copy.yearsShort}`,
      ])
    );
    lines.push(
      csvRow([
        copy.parameterSpread,
        `±${(est.uncertainty.components.modelParameterSpreadYears / 2).toFixed(2)}`,
        copy.yearsShort,
      ])
    );
    lines.push(
      csvRow([
        copy.mortalityTableSpread,
        `±${(est.uncertainty.components.populationMortalitySpreadYears / 2).toFixed(2)}`,
        copy.yearsShort,
      ])
    );
    lines.push(
      csvRow([
        copy.suitability,
        copy.suitabilityLevels[est.suitability.suitabilityLevel],
        copy.questionsAnswered(est.suitability.answeredCount, est.suitability.totalPrimaryCount),
      ])
    );
    lines.push('');

    // Section 3: Risk Breakdown
    lines.push(csvRow([copy.modeledRiskBreakdown]));
    if (est.riskBreakdown.length > 0) {
      lines.push(
        csvRow([
          'Factor',
          'Association Direction',
          copy.appliedHazardRatio,
          'Log Hazard Contribution',
          'Modifiable',
          'Interaction Terms',
          'Explanation',
        ])
      );
      for (const item of est.riskBreakdown) {
        lines.push(
          csvRow([
            item.label,
            copy.riskDirections[item.direction],
            item.appliedHazardRatio.toFixed(3),
            item.logHazardContribution.toFixed(4),
            item.modifiable,
            item.includesInteractionTerms,
            item.explanation,
          ])
        );
      }
    } else {
      lines.push(csvRow([copy.baselineModelTitle, copy.baselineModelBody]));
      if (recordedProfile.length > 0) {
        lines.push(csvRow(['Question', 'Recorded Response', copy.appliedHazardRatio]));
        for (const entry of recordedProfile) {
          lines.push(csvRow([entry.title, entry.valueLabel, '1.00 (Unweighted Baseline)']));
        }
      }
    }
    lines.push('');

    // Section 4: Active What-If Comparison Scenarios
    if (comparisonScenarios.length > 0) {
      lines.push(csvRow(['What-If Scenario Comparisons']));
      lines.push(
        csvRow([
          'Scenario',
          'Remaining Life Expectancy (yrs)',
          'Delta vs Current (yrs)',
          'Expected Age (yrs)',
          '90% Interval (yrs)',
          'Applied Changes',
        ])
      );
      for (const sc of comparisonScenarios) {
        const scEst = sc.simulation.hypotheticalResult.estimates;
        if (!scEst) continue;
        const delta = scEst.estimatedRemainingYears - est.estimatedRemainingYears;
        lines.push(
          csvRow([
            sc.label,
            scEst.estimatedRemainingYears.toFixed(2),
            delta.toFixed(2),
            scEst.expectedAgeAtDeath.toFixed(2),
            `${scEst.uncertainty.remainingYearsInterval90.lower.toFixed(1)} - ${scEst.uncertainty.remainingYearsInterval90.upper.toFixed(1)}`,
            sc.simulation.appliedChanges.map((c) => c.label).join('; ') || 'No change from baseline',
          ])
        );
      }
      lines.push('');
    }

    // Section 5: Survival & Uncertainty Curve
    lines.push(
      csvRow([
        'Age',
        'Years From Baseline',
        'Population Baseline Survival S(t) (%)',
        'Modeled Survival S(t) (%)',
        '90% CI Survival Lower (%)',
        '90% CI Survival Upper (%)',
        'Baseline Annual Mortality q(x) (%)',
        'Adjusted Annual Mortality q(x) (%)',
        '90% CI q(x) Lower (%)',
        '90% CI q(x) Upper (%)',
      ])
    );
    const intervalMap = new Map(
      (est.uncertainty.survivalCurveInterval90 ?? []).map((pt) => [pt.age, pt])
    );
    for (const pt of est.survivalCurve) {
      const ci = intervalMap.get(pt.age);
      lines.push(
        csvRow([
          pt.age,
          pt.yearsFromBaseline,
          (pt.baselineCumulativeSurvival * 100).toFixed(2),
          (pt.cumulativeSurvival * 100).toFixed(2),
          ((ci?.lowerSurvival ?? pt.cumulativeSurvival) * 100).toFixed(2),
          ((ci?.upperSurvival ?? pt.cumulativeSurvival) * 100).toFixed(2),
          (pt.baselineQx * 100).toFixed(4),
          (pt.adjustedQx * 100).toFixed(4),
          ((ci?.lowerQx ?? pt.adjustedQx) * 100).toFixed(4),
          ((ci?.upperQx ?? pt.adjustedQx) * 100).toFixed(4),
        ])
      );
    }
  } else {
    lines.push(csvRow(['Unavailable Reason', result.statusReason]));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

// ============================================================================
// Pure TypeScript Standards-Compliant Multi-Page PDF 1.4 Generator
// ============================================================================

function encodeWinAnsiPdfLiteral(text: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    let b = 0x3f; // '?'
    if (code >= 0x20 && code <= 0xff) {
      b = code;
    } else if (code in WINANSI_SPECIAL_MAP) {
      b = WINANSI_SPECIAL_MAP[code];
    }

    if (b === 0x28 || b === 0x29 || b === 0x5c) {
      // Escape '(', ')', '\'
      bytes.push(0x5c, b);
    } else if (b < 0x20 || b > 0x7e) {
      // Emit octal escape for high-bit WinAnsi glyphs (keeps PDF source strict ASCII)
      const oct = b.toString(8).padStart(3, '0');
      bytes.push(0x5c, oct.charCodeAt(0), oct.charCodeAt(1), oct.charCodeAt(2));
    } else {
      bytes.push(b);
    }
  }
  return String.fromCharCode(...bytes);
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const out: string[] = [];
  let line = '';
  for (const word of words) {
    if (!line) {
      if (word.length <= maxChars) {
        line = word;
      } else {
        for (let i = 0; i < word.length; i += maxChars) {
          out.push(word.slice(i, i + maxChars));
        }
      }
    } else if (line.length + 1 + word.length <= maxChars) {
      line += ` ${word}`;
    } else {
      out.push(line);
      line = word;
    }
  }
  if (line) out.push(line);
  return out;
}

interface PdfLineSpec {
  text: string;
  font?: 'F1' | 'F2' | 'F3';
  size?: number;
  color?: [number, number, number];
  indent?: number;
  gapAfter?: number;
}

function buildStructuredPdfSections(input: ReportExportInput): {
  title: string;
  subtitle: string;
  lines: PdfLineSpec[];
  plainStrings: string[];
} {
  const {
    result,
    normalizedPayload,
    language,
    recordedProfile = [],
    comparisonScenarios = [],
  } = input;
  const copy = RESULTS_TRANSLATIONS[language];
  const generatedAt = input.generatedAtIso ?? new Date().toISOString();
  const est = result.estimates;

  const lines: PdfLineSpec[] = [];
  const addWrapped = (
    text: string,
    opts: Omit<PdfLineSpec, 'text'> = {},
    maxChars = 88
  ) => {
    const wrapped = wrapText(text, maxChars);
    wrapped.forEach((chunk, idx) => {
      lines.push({
        ...opts,
        text: chunk,
        gapAfter: idx === wrapped.length - 1 ? opts.gapAfter ?? 4 : 2,
      });
    });
  };

  const title = `Left to Live — ${copy.dashboardTitle}`;
  const subtitle = `${copy.eyebrow} · ${generatedAt.slice(0, 10)} · ID ${normalizedPayload.assessmentId.slice(0, 12)}`;

  // Notice block
  lines.push({
    text: copy.prognosisTitle,
    font: 'F2',
    size: 10,
    color: [0.1, 0.24, 0.56],
    gapAfter: 3,
  });
  addWrapped(copy.populationEstimateNotice, { size: 9, color: [0.28, 0.33, 0.41], gapAfter: 8 }, 94);

  if (result.isSyntheticResult) {
    lines.push({
      text: copy.syntheticTitle,
      font: 'F2',
      size: 10,
      color: [0.71, 0.33, 0.04],
      gapAfter: 3,
    });
    addWrapped(
      result.syntheticWarningBanner ?? copy.syntheticTitle,
      { size: 9, color: [0.57, 0.25, 0.05], gapAfter: 8 },
      94
    );
  }

  // Metadata
  lines.push({
    text: `${copy.modelDatasetVersions}`,
    font: 'F2',
    size: 11,
    color: [0.06, 0.09, 0.16],
    gapAfter: 4,
  });
  addWrapped(
    `${copy.modelPrefix}: ${
      result.modelMetadata ? `${result.modelMetadata.modelId}@${result.modelMetadata.version}` : 'unavailable'
    } | ${copy.datasetPrefix}: ${
      result.datasetMetadata
        ? `${result.datasetMetadata.datasetId}@${result.datasetMetadata.datasetVersion}`
        : 'unavailable'
    }`,
    { font: 'F3', size: 8.5, color: [0.28, 0.33, 0.41], gapAfter: 8 },
    88
  );

  if (est) {
    // Summary Metrics
    lines.push({
      text: 'Summary Longevity Estimate & 90% Statistical Uncertainty',
      font: 'F2',
      size: 11,
      color: [0.06, 0.09, 0.16],
      gapAfter: 5,
    });

    const summaryRows: [string, string][] = [
      [
        copy.estimatedRemainingLifespan,
        `${est.estimatedRemainingYears.toFixed(1)} ${copy.yearsShort} (${copy.populationBaseline}: ${est.baselineRemainingYears.toFixed(1)} ${copy.yearsShort})`,
      ],
      [
        copy.expectedAgeMean,
        `${est.expectedAgeAtDeath.toFixed(1)} ${copy.yearsShort} (${copy.notCalendarDate})`,
      ],
      [
        copy.uncertainty90,
        `${est.uncertainty.remainingYearsInterval90.lower.toFixed(1)} - ${est.uncertainty.remainingYearsInterval90.upper.toFixed(1)} ${copy.yearsShort}`,
      ],
      [
        copy.expectedAgeIntervalLabel,
        `${est.uncertainty.expectedAgeInterval90.lower.toFixed(1)} - ${est.uncertainty.expectedAgeInterval90.upper.toFixed(1)} ${copy.yearsShort}`,
      ],
      [
        copy.individualIqr,
        `${est.uncertainty.components.individualOutcomeInterquartileYears.p25RemainingYears} - ${est.uncertainty.components.individualOutcomeInterquartileYears.p75RemainingYears} ${copy.yearsShort}`,
      ],
      [
        copy.suitability,
        `${copy.suitabilityLevels[est.suitability.suitabilityLevel]} (${copy.questionsAnswered(est.suitability.answeredCount, est.suitability.totalPrimaryCount)})`,
      ],
    ];

    for (const [k, v] of summaryRows) {
      addWrapped(`${k}: ${v}`, { font: 'F1', size: 9.5, indent: 8, gapAfter: 3 }, 88);
    }

    lines.push({ text: ' ', size: 4, gapAfter: 4 });

    // Risk Breakdown
    lines.push({
      text: copy.modeledRiskBreakdown,
      font: 'F2',
      size: 11,
      color: [0.06, 0.09, 0.16],
      gapAfter: 4,
    });
    addWrapped(copy.causalAttributionNotice, { size: 8.5, color: [0.28, 0.33, 0.41], gapAfter: 5 }, 92);

    if (est.riskBreakdown.length > 0) {
      for (const item of est.riskBreakdown) {
        addWrapped(
          `• ${item.label} | HR ${item.appliedHazardRatio.toFixed(2)} | ${copy.riskDirections[item.direction]}`,
          { font: 'F2', size: 9, indent: 6, gapAfter: 2 },
          88
        );
        addWrapped(item.explanation, { size: 8.5, indent: 14, color: [0.35, 0.4, 0.48], gapAfter: 4 }, 86);
      }
    } else {
      addWrapped(
        `${copy.baselineModelTitle}: ${copy.baselineModelBody}`,
        { size: 9, indent: 6, gapAfter: 5 },
        90
      );
      if (recordedProfile.length > 0) {
        lines.push({
          text: copy.recordedProfileTitle,
          font: 'F2',
          size: 9.5,
          indent: 6,
          gapAfter: 3,
        });
        for (const entry of recordedProfile) {
          addWrapped(
            `• ${entry.title}: ${entry.valueLabel} (HR 1.00)`,
            { size: 8.8, indent: 10, gapAfter: 3 },
            86
          );
        }
      }
    }

    // Active Comparison Scenarios
    if (comparisonScenarios.length > 0) {
      lines.push({ text: ' ', size: 4, gapAfter: 4 });
      lines.push({
        text: copy.compareScenariosHeading,
        font: 'F2',
        size: 11,
        color: [0.06, 0.09, 0.16],
        gapAfter: 4,
      });
      for (const sc of comparisonScenarios) {
        const scEst = sc.simulation.hypotheticalResult.estimates;
        if (!scEst) continue;
        const delta = scEst.estimatedRemainingYears - est.estimatedRemainingYears;
        const sign = delta >= 0 ? '+' : '';
        addWrapped(
          `• ${sc.label}: ${scEst.estimatedRemainingYears.toFixed(1)} ${copy.yearsShort} (${sign}${delta.toFixed(1)} ${copy.yearsShort}) | ${copy.expectedAgeMean}: ${scEst.expectedAgeAtDeath.toFixed(1)} | 90% CI: ${scEst.uncertainty.remainingYearsInterval90.lower.toFixed(1)}-${scEst.uncertainty.remainingYearsInterval90.upper.toFixed(1)}`,
          { font: 'F1', size: 9, indent: 6, gapAfter: 3 },
          88
        );
      }
    }

    // Age-Decile Survival & Uncertainty Summary Table
    lines.push({ text: ' ', size: 4, gapAfter: 4 });
    lines.push({
      text: copy.survivalCurveTitle,
      font: 'F2',
      size: 11,
      color: [0.06, 0.09, 0.16],
      gapAfter: 4,
    });
    lines.push({
      text: 'Age   Baseline S(t)   Modeled S(t)   90% Interval        Annual q(x)',
      font: 'F3',
      size: 8.5,
      color: [0.2, 0.25, 0.33],
      indent: 6,
      gapAfter: 3,
    });

    const intervalMap = new Map(
      (est.uncertainty.survivalCurveInterval90 ?? []).map((pt) => [pt.age, pt])
    );
    const keyPoints = est.survivalCurve.filter(
      (pt, idx) => idx === 0 || pt.age % 5 === 0 || idx === est.survivalCurve.length - 1
    );

    for (const pt of keyPoints) {
      const ci = intervalMap.get(pt.age);
      const ageCol = String(pt.age).padEnd(6, ' ');
      const baseCol = `${(pt.baselineCumulativeSurvival * 100).toFixed(1)}%`.padEnd(16, ' ');
      const modCol = `${(pt.cumulativeSurvival * 100).toFixed(1)}%`.padEnd(15, ' ');
      const lo = ((ci?.lowerSurvival ?? pt.cumulativeSurvival) * 100).toFixed(1);
      const hi = ((ci?.upperSurvival ?? pt.cumulativeSurvival) * 100).toFixed(1);
      const ciCol = `${lo}%-${hi}%`.padEnd(20, ' ');
      const qxCol = `${(pt.adjustedQx * 100).toFixed(2)}%`;

      lines.push({
        text: `${ageCol}${baseCol}${modCol}${ciCol}${qxCol}`,
        font: 'F3',
        size: 8.5,
        indent: 6,
        gapAfter: 2,
      });
    }
  } else {
    addWrapped(`${copy.unavailableTitle}: ${result.statusReason}`, { size: 10, gapAfter: 6 }, 88);
  }

  const plainStrings = [title, subtitle, ...lines.map((l) => l.text)];
  return { title, subtitle, lines, plainStrings };
}

function asciiBytes(str: string): Uint8Array {
  const arr = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    arr[i] = str.charCodeAt(i) & 0xff;
  }
  return arr;
}

function assemblePdfFromObjects(objects: Uint8Array[]): Uint8Array {
  const header = asciiBytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const chunks: Uint8Array[] = [header];
  const offsets: number[] = [0];
  let byteOffset = header.length;

  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteOffset);
    const prefix = asciiBytes(`${i + 1} 0 obj\n`);
    const suffix = asciiBytes('\nendobj\n');
    chunks.push(prefix, objects[i], suffix);
    byteOffset += prefix.length + objects[i].length + suffix.length;
  }

  const xrefStart = byteOffset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objects.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  xrefLines.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );
  chunks.push(asciiBytes(xrefLines.join('')));

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

function buildVectorTextPdfBytes(input: ReportExportInput): Uint8Array {
  const { title, subtitle, lines } = buildStructuredPdfSections(input);

  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 48;
  const bottomLimit = 56;

  const pagesContent: string[] = [];
  let currentCmds: string[] = [];
  let cursorY = 740;

  const drawPageHeader = () => {
    currentCmds.push('0.06 0.09 0.16 rg');
    currentCmds.push(`BT /F2 15 Tf ${marginX} 748 Td (${encodeWinAnsiPdfLiteral(title)}) Tj ET`);
    currentCmds.push('0.39 0.45 0.55 rg');
    currentCmds.push(`BT /F1 9 Tf ${marginX} 732 Td (${encodeWinAnsiPdfLiteral(subtitle)}) Tj ET`);
    currentCmds.push('0.88 0.91 0.94 RG 0.8 w');
    currentCmds.push(`${marginX} 722 m ${pageWidth - marginX} 722 l S`);
    cursorY = 702;
  };

  drawPageHeader();

  for (const item of lines) {
    const fontSize = item.size ?? 9.5;
    const step = fontSize + (item.gapAfter ?? 4);
    if (cursorY - step < bottomLimit) {
      pagesContent.push(currentCmds.join('\n'));
      currentCmds = [];
      drawPageHeader();
    }

    const color = item.color ?? [0.12, 0.16, 0.23];
    const font = item.font ?? 'F1';
    const x = marginX + (item.indent ?? 0);
    currentCmds.push(`${color[0]} ${color[1]} ${color[2]} rg`);
    currentCmds.push(
      `BT /${font} ${fontSize} Tf ${x} ${cursorY.toFixed(1)} Td (${encodeWinAnsiPdfLiteral(item.text)}) Tj ET`
    );
    cursorY -= step;
  }

  if (currentCmds.length > 0) {
    pagesContent.push(currentCmds.join('\n'));
  }

  // Stamp page footers
  const finalPages = pagesContent.map((content, idx) => {
    const footer = `\n0.45 0.50 0.58 rg\nBT /F1 8 Tf ${marginX} 30 Td (${encodeWinAnsiPdfLiteral(
      `Left to Live · Statistical Expectation Report · Page ${idx + 1} of ${pagesContent.length}`
    )}) Tj ET`;
    return `${content}${footer}`;
  });

  // Object layout:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Courier
  // Then for each page i: Page obj (6 + 2*i), Content stream obj (7 + 2*i)
  const pageObjNums = finalPages.map((_, i) => 6 + i * 2);
  const objects: Uint8Array[] = [
    asciiBytes('<< /Type /Catalog /Pages 2 0 R >>'),
    asciiBytes(
      `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${finalPages.length} >>`
    ),
    asciiBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),
    asciiBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'),
    asciiBytes('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>'),
  ];

  for (let i = 0; i < finalPages.length; i++) {
    const streamStr = finalPages[i];
    const contentNum = 7 + i * 2;
    objects.push(
      asciiBytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentNum} 0 R >>`
      )
    );
    objects.push(
      asciiBytes(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream`)
    );
  }

  return assemblePdfFromObjects(objects);
}

function buildCanvasUnicodePdfBytes(input: ReportExportInput): Uint8Array | null {
  if (typeof document === 'undefined') return null;
  const testCanvas = document.createElement('canvas');
  const ctx = testCanvas.getContext('2d');
  if (!ctx) return null;

  const { title, subtitle, lines } = buildStructuredPdfSections(input);
  const scale = 2;
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 48;
  const maxWidth = pageWidth - marginX * 2;

  const pageJpegs: Uint8Array[] = [];

  const startCanvasPage = () => {
    const c = document.createElement('canvas');
    c.width = pageWidth * scale;
    c.height = pageHeight * scale;
    const context = c.getContext('2d')!;
    context.scale(scale, scale);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, pageWidth, pageHeight);

    context.fillStyle = '#0f172a';
    context.font = 'bold 16px sans-serif';
    context.fillText(title, marginX, 46, maxWidth);

    context.fillStyle = '#64748b';
    context.font = '10px sans-serif';
    context.fillText(subtitle, marginX, 64, maxWidth);

    context.strokeStyle = '#cbd5e1';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(marginX, 74);
    context.lineTo(pageWidth - marginX, 74);
    context.stroke();

    return { canvas: c, context, cursorY: 96 };
  };

  let current = startCanvasPage();
  const bottomLimit = pageHeight - 48;

  for (const item of lines) {
    const fontSize = item.size ?? 10;
    const step = fontSize + (item.gapAfter ?? 5);
    if (current.cursorY + step > bottomLimit) {
      const dataUrl = current.canvas.toDataURL('image/jpeg', 0.92);
      pageJpegs.push(decodeDataUrlBytes(dataUrl));
      current = startCanvasPage();
    }

    const [r, g, b] = item.color ?? [0.12, 0.16, 0.23];
    current.context.fillStyle = `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
    const family = item.font === 'F3' ? 'monospace' : 'sans-serif';
    const weight = item.font === 'F2' ? 'bold ' : '';
    current.context.font = `${weight}${fontSize}px ${family}`;
    current.context.fillText(item.text, marginX + (item.indent ?? 0), current.cursorY, maxWidth - (item.indent ?? 0));
    current.cursorY += step;
  }

  pageJpegs.push(decodeDataUrlBytes(current.canvas.toDataURL('image/jpeg', 0.92)));

  // Assemble multi-page JPEG XObject PDF
  const pageObjNums = pageJpegs.map((_, i) => 3 + i * 3);
  const objects: Uint8Array[] = [
    asciiBytes('<< /Type /Catalog /Pages 2 0 R >>'),
    asciiBytes(
      `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageJpegs.length} >>`
    ),
  ];

  for (let i = 0; i < pageJpegs.length; i++) {
    const imgObjNum = 4 + i * 3;
    const contentObjNum = 5 + i * 3;
    const jpeg = pageJpegs[i];
    const drawStream = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`;

    objects.push(
      asciiBytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 ${imgObjNum} 0 R >> >> /Contents ${contentObjNum} 0 R >>`
      )
    );

    const imgHeader = asciiBytes(
      `<< /Type /XObject /Subtype /Image /Width ${pageWidth * scale} /Height ${pageHeight * scale} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`
    );
    const imgFooter = asciiBytes('\nendstream');
    const imgObj = new Uint8Array(imgHeader.length + jpeg.length + imgFooter.length);
    imgObj.set(imgHeader, 0);
    imgObj.set(jpeg, imgHeader.length);
    imgObj.set(imgFooter, imgHeader.length + jpeg.length);
    objects.push(imgObj);

    objects.push(
      asciiBytes(`<< /Length ${drawStream.length} >>\nstream\n${drawStream}\nendstream`)
    );
  }

  return assemblePdfFromObjects(objects);
}

function decodeDataUrlBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generates a structured PDF 1.4 binary document (`%PDF-1.4`).
 * Uses native vector PDF typography for Latin-1 scripts (English, Spanish, French)
 * and renders crisp high-DPI Unicode canvas pages inside PDF 1.4 for CJK/Cyrillic in browsers.
 */
export function buildAssessmentPdfBytes(input: ReportExportInput): Uint8Array {
  const { plainStrings } = buildStructuredPdfSections(input);
  if (hasNonWinAnsiText(plainStrings)) {
    const unicodePdf = buildCanvasUnicodePdfBytes(input);
    if (unicodePdf) return unicodePdf;
  }
  return buildVectorTextPdfBytes(input);
}

export function triggerReportDownload(
  input: ReportExportInput,
  format: 'csv' | 'pdf'
): { filename: string; bytes: number } {
  const dateStamp = (input.generatedAtIso ?? new Date().toISOString()).slice(0, 10);
  const filename = `left-to-live-assessment-${dateStamp}.${format}`;

  let blob: Blob;
  let bytes: number;

  if (format === 'csv') {
    const csvText = buildAssessmentCsv(input);
    blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    bytes = blob.size;
  } else {
    const pdfBytes = buildAssessmentPdfBytes(input);
    const copyBytes = new Uint8Array(pdfBytes.byteLength);
    copyBytes.set(pdfBytes);
    blob = new Blob([copyBytes.buffer], { type: 'application/pdf' });
    bytes = pdfBytes.byteLength;
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { filename, bytes };
}
