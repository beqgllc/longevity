# Statistical Methodology

## 1. Scientific Integrity Policy

Left to Live adheres strictly to the following non-negotiable standards:
- **No Fabricated Coefficients**: We do not invent mortality hazard ratios, disease risk multipliers, or synthetic accuracy percentages.
- **Explicit Validation Disclosure**: Until a statistical model release is backed by verified actuarial life tables (e.g., WHO, CDC, or national statistical office period/cohort tables) and peer-reviewed epidemiological hazard literature, it **must** carry `validationStatus: "unvalidated-development"` and display a prominent notice informing the user that outputs are unvalidated development demonstrations.
- **No Medical Diagnosis or Lifespan Guarantees**: Population-level life expectancy is a statistical expectation (mean/median across large cohorts sharing broad characteristics), not an individual prediction, clinical prognosis, or medical diagnosis.

---

## 2. Conceptual Estimation Architecture

Once validated actuarial and epidemiological data sources are integrated into a model version, the calculation engine follows a transparent, versioned pipeline:

### Step 1: Baseline Period Life Table Lookup
- Inputs: `age`, `sex`, `region`.
- Output: Baseline remaining life expectancy $e_x$ and baseline expected age at death ($x + e_x$) derived from official national or WHO life tables for the selected demographic stratum.

### Step 2: Modifiable & Clinical Factor Adjustments (Log-Hazard / Competing-Risk Framework)
- Inputs: Validated questionnaire responses across tobacco, physical activity, cardiometabolic history, sleep, nutrition, alcohol, and social determinants.
- Method: Apply documented, source-cited relative risk or hazard ratio adjustments to age-specific mortality rates $q_x$ rather than naive additive "years gained/lost" sums, preventing unrealistic compounding when multiple risk factors overlap.

### Step 3: Uncertainty Quantification
Every estimate reports:
1. **Point Estimate**: Expected remaining years and expected age at death.
2. **Statistical Uncertainty Interval**: Lower and upper bounds (e.g., interquartile range or modeled prediction interval reflecting both model parameter uncertainty and inherent individual stochastic variance).
3. **Longevity Confidence Indicator**: Reflects *input completeness* (how many optional clinical questions such as blood pressure, lipids, and family history were answered vs. skipped) and *model applicability* for the respondent's age/region.

### Step 4: Factor Sensitivity & What-If Simulation
- Each factor's marginal contribution is computed by comparing the full submission against a counterfactual baseline while holding non-modifiable factors constant.
- The **What-If Simulator** re-runs the exact same calculation engine contract on user-adjusted modifiable variables (e.g., smoking cessation, aerobic minutes, sleep duration).

---

## 3. Model Versioning Contract

Every statistical model implementation must register metadata conforming to `StatisticalModelMetadata`:
- `modelId`: Unique identifier (e.g. `ltl-actuarial-core`).
- `version`: Semantic version string (e.g. `0.1.0-dev`).
- `validationStatus`: `"unvalidated-development"` | `"validated-reference"`.
- `dataSources`: Explicit list of cited life-table and epidemiological references (never fabricated).
- `effectiveDate`: ISO release date.
- `limitations`: Plain-language disclosures shown directly on the results and methodology pages.
