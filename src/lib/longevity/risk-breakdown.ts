import type {
  FeatureExtractionOutput,
  RiskFactorContribution,
  StatisticalModelDefinition,
} from './types.ts';

export function buildRiskBreakdown(params: {
  extracted: FeatureExtractionOutput;
  model: StatisticalModelDefinition;
}): RiskFactorContribution[] {
  const { extracted, model } = params;
  const presentMap = new Map<string, string>();

  for (const feat of extracted.features) {
    if (feat.status === 'present' && feat.resolvedCategory) {
      presentMap.set(feat.featureKey, feat.resolvedCategory);
    }
  }

  const contributions: RiskFactorContribution[] = extracted.features.map((feat) => {
    const def = model.featureDefinitions.find((d) => d.featureKey === feat.featureKey);

    if (feat.status !== 'present' || !feat.resolvedCategory) {
      return {
        factorKey: feat.featureKey,
        label: def?.description ?? feat.featureKey,
        appliedHazardRatio: 1,
        logHazardContribution: 0,
        direction: 'undisclosed',
        includesInteractionTerms: false,
        modifiable: feat.modifiable,
        explanation:
          'Response was omitted, marked "Not sure", or "Prefer not to disclose". Treated neutrally as unknown rather than absence of risk.',
      };
    }

    const refCat = model.referenceCategories[feat.featureKey];
    if (feat.resolvedCategory === refCat) {
      return {
        factorKey: feat.featureKey,
        label: `${def?.description ?? feat.featureKey}: ${feat.resolvedCategory}`,
        appliedHazardRatio: 1,
        logHazardContribution: 0,
        direction: 'reference',
        includesInteractionTerms: false,
        modifiable: feat.modifiable,
        explanation: 'Matches the model reference category (hazard ratio = 1.00).',
      };
    }

    const mainCoeff = model.coefficients.find(
      (c) =>
        c.featureKey === feat.featureKey &&
        c.categoryOrLevel === feat.resolvedCategory
    );

    let logHr = mainCoeff?.logHazardRatio ?? 0;
    let includesInteractionTerms = false;

    // Attribute half of any active interaction delta to each participating factor so overlaps are represented transparently
    for (const inter of model.interactions) {
      const activeA = presentMap.get(inter.featureA.key) === inter.featureA.level;
      const activeB = presentMap.get(inter.featureB.key) === inter.featureB.level;
      if (
        activeA &&
        activeB &&
        (inter.featureA.key === feat.featureKey || inter.featureB.key === feat.featureKey)
      ) {
        logHr += inter.logHazardRatioDelta * 0.5;
        includesInteractionTerms = true;
      }
    }

    const hr = Number(Math.exp(logHr).toFixed(3));
    const direction: RiskFactorContribution['direction'] =
      logHr > 0.001 ? 'elevated-risk' : logHr < -0.001 ? 'protective' : 'reference';

    return {
      factorKey: feat.featureKey,
      label: mainCoeff?.label ?? `${def?.description ?? feat.featureKey}: ${feat.resolvedCategory}`,
      appliedHazardRatio: hr,
      logHazardContribution: Number(logHr.toFixed(4)),
      direction,
      includesInteractionTerms,
      modifiable: feat.modifiable,
      explanation: includesInteractionTerms
        ? 'Statistical association within the multivariable model, including overlapping factor interaction terms (not an independent causal effect).'
        : 'Statistical association within the multivariable model relative to the reference category (not an independent causal effect).',
    };
  });

  // Sort strongest deviations from reference (|logHazardContribution|) first
  return contributions.sort(
    (a, b) => Math.abs(b.logHazardContribution) - Math.abs(a.logHazardContribution)
  );
}
