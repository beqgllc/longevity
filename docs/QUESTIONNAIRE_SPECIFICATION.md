# Questionnaire Specification

## 1. Structural Rules

1. **Primary Question Count**: Exactly **25 primary questions** grouped across balanced health, demographic, behavioral, and environmental domains.
2. **Single-Question Viewport**: Only one primary question (plus any active conditional follow-up triggered by that answer) is displayed at a time.
3. **Navigation & Transitions**:
   - Horizontal carousel transitions (`transform` / `opacity` only, respecting reduced-motion settings).
   - Explicit **Previous** and **Next** navigation controls.
   - Linear progress indicator showing current question index (`1 / 25` through `25 / 25`) and completion state.
4. **Optionality & Validation**:
   - Questions marked `optional: true` provide an explicit **Skip question** action.
   - Required questions validate input ranges and types before advancing.
5. **Zero-Registration Access**: Users may complete all 25 questions and view full free results without creating an account.
6. **Zero Calculation Logic in UI**: The questionnaire component tree only validates syntax/ranges and emits structured answers.

---

## 2. Planned 25-Question Domain Map

| Index | Domain | Primary Question Topic | Required | Conditional Follow-Up Trigger |
| :---: | :--- | :--- | :---: | :--- |
| 01 | Baseline Demographics | Biological sex / sex assigned at birth (for life table alignment) | Yes | None |
| 02 | Baseline Demographics | Current chronological age (years, 18–110) | Yes | None |
| 03 | Baseline Demographics | Country or region of primary residence | Yes | None |
| 04 | Anthropometrics | Height and weight (metric or imperial unit toggle) | Yes | None |
| 05 | Cardiovascular & Metabolic | Resting systolic/diastolic blood pressure range | Optional | If elevated/diagnosed -> antihypertensive treatment status |
| 06 | Cardiovascular & Metabolic | Known lipid / cholesterol profile status | Optional | If elevated -> management status |
| 07 | Cardiovascular & Metabolic | Glycemic status / diabetes history | Yes | If diagnosed -> glycemic control / A1c awareness |
| 08 | Tobacco & Nicotine | Lifetime and current combustible tobacco smoking status | Yes | If current/former -> pack-year & cessation duration |
| 09 | Tobacco & Nicotine | Non-combustible nicotine or vaping frequency | Yes | None |
| 10 | Alcohol & Substances | Weekly alcohol consumption (standard drinks) | Yes | If heavy/binge pattern -> frequency follow-up |
| 11 | Physical Activity | Moderate-to-vigorous aerobic activity (minutes/week) | Yes | None |
| 12 | Physical Activity | Resistance / muscle-strengthening frequency (days/week) | Yes | None |
| 13 | Sedentary Behavior | Average daily sitting / sedentary hours | Yes | None |
| 14 | Sleep | Average nightly sleep duration (hours) | Yes | None |
| 15 | Sleep | Sleep regularity and daytime fatigue / apnea indicators | Optional | If severe snoring/apnea symptoms -> clinical treatment check |
| 16 | Nutrition | Daily vegetable, fruit, and whole-fiber intake pattern | Yes | None |
| 17 | Nutrition | Ultra-processed food and sugar-sweetened beverage frequency | Yes | None |
| 18 | Preventive Care | Routine preventive health screenings & vaccinations | Optional | None |
| 19 | Medical History | Personal history of major chronic conditions (CVD, cancer, COPD, CKD) | Yes | Multi-select condition detail if "Yes" |
| 20 | Family History | Parental longevity / premature cardiovascular history | Optional | None |
| 21 | Mental Well-Being | Perceived chronic stress level over the past 6 months | Yes | None |
| 22 | Social Connection | Frequency of meaningful social interaction & community ties | Yes | None |
| 23 | Cognitive & Purpose | Cognitive engagement and sense of daily purpose | Optional | None |
| 24 | Environmental & Safety | Occupational hazards, air quality exposure, and seatbelt/helmet habits | Yes | None |
| 25 | Socioeconomic & Access | Access to reliable healthcare and educational/financial stability | Optional | None |

---

## 3. Input Types & Accessibility Requirements

- **Supported Controls**: Segmented single-choice radio cards, numeric inputs with unit toggles, range sliders paired with direct numeric entry, and optional multi-select checkboxes for medical history follow-ups.
- **Touch Ergonomics**: Every selectable option must have a minimum hit area of `44px` height, full-row clickability, and clear selected/focus-visible borders.
- **Screen-Reader Semantics**:
  - Each step updates an `aria-live="polite"` region announcing question number and title.
  - Fieldsets and legends wrap choice groups; inline validation errors use `aria-describedby`.
- **Unit Localization**: Height/weight and clinical units support metric (`cm`, `kg`, `mmol/L`) and imperial/US (`ft/in`, `lb`, `mg/dL`) conversions cleanly before normalization.
