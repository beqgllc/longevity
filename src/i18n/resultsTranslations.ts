import type { SupportedLanguage } from '../types/foundation';

export interface ResultsCopy {
  eyebrow: string;
  dashboardTitle: string;
  editAnswers: string;
  inspectDataModels: string;
  prognosisTitle: string;
  syntheticTitle: string;
  unavailableTitle: string;
  unavailableIntegrity: string;
  requestedPopulation: string;
  age: string;
  sexAtBirth: string;
  country: string;
  region: string;
  national: string;
  missing: string;
  sandboxDescription: string;
  inspectSandbox: string;
  baselineNoticeTitle: string;
  baselineNoticeBody: string;
  inspectLifeTables: string;
  returnBaseline: string;
  estimatedRemainingLifespan: string;
  yearsShort: string;
  populationBaseline: string;
  expectedAgeMean: string;
  notCalendarDate: string;
  uncertainty90: string;
  individualIqr: string;
  suitability: string;
  suitabilityLevels: { high: string; moderate: string; limited: string };
  questionsAnswered: (answered: number, total: number) => string;
  survivalCurveTitle: string;
  baselineCurveDescription: string;
  adjustedCurveDescription: string;
  populationBaselineLegend: string;
  modeledEstimateLegend: string;
  modeledRiskBreakdown: string;
  baselineModelTitle: string;
  baselineModelBody: string;
  suitabilityMethodology: string;
  missingInformation: string;
  uncertaintyDecomposition: string;
  parameterSpread: string;
  mortalityTableSpread: string;
  modelDatasetVersions: string;
  officialSource: string;
}

export const RESULTS_TRANSLATIONS: Record<SupportedLanguage, ResultsCopy> = {
  en: {
    eyebrow: 'Statistical Assessment Output',
    dashboardTitle: 'Longevity Estimation Dashboard',
    editAnswers: 'Edit Answers',
    inspectDataModels: 'Inspect Data & Models',
    prognosisTitle: 'Population-Based Statistical Estimate — Not an Individual Medical Prognosis',
    syntheticTitle: 'SYNTHETIC — DEVELOPMENT ONLY (NOT A PRODUCTION ESTIMATE)',
    unavailableTitle: 'Production Statistical Model Not Yet Attached',
    unavailableIntegrity: 'Left to Live does not invent hazard ratios or mortality rates. A production result is withheld whenever the required population data or validated statistical model is unavailable.',
    requestedPopulation: 'Requested Population Stratum (Normalized Safely)',
    age: 'Age',
    sexAtBirth: 'Sex at Birth',
    country: 'Country',
    region: 'Region',
    national: 'National',
    missing: 'Missing',
    sandboxDescription: 'Developers and auditors can inspect survival curves, uncertainty calculations, and the What-If simulator using a clearly labeled synthetic mathematical fixture. It is not a valid health estimate.',
    inspectSandbox: 'Inspect Synthetic Math Sandbox',
    baselineNoticeTitle: 'Official U.S. 2024 Period Life-Table Baseline Active (Age & Sex Only)',
    baselineNoticeBody: 'This result uses the official CDC/NCHS United States Life Tables, 2024 (NVSR Vol. 75, No. 5) with an unadjusted hazard ratio (HR = 1.00). Lifestyle, behavioral, and medical history answers do not change this baseline because an externally validated multivariable survival model has not yet been registered.',
    inspectLifeTables: 'Inspect CDC/NCHS 2024 Life Tables (NVSR 75-05)',
    returnBaseline: 'Return to Production Baseline',
    estimatedRemainingLifespan: 'Estimated Remaining Life Expectancy',
    yearsShort: 'yrs',
    populationBaseline: 'Population baseline',
    expectedAgeMean: 'Expected Age (Statistical Mean)',
    notCalendarDate: 'Not a predicted calendar date',
    uncertainty90: '90% Model Uncertainty Interval',
    individualIqr: 'Individual outcome IQR',
    suitability: 'Model-Data Suitability',
    suitabilityLevels: { high: 'High', moderate: 'Moderate', limited: 'Limited' },
    questionsAnswered: (answered, total) => `${answered} / ${total} questions answered`,
    survivalCurveTitle: 'Cumulative Survival Probability Curve S(t)',
    baselineCurveDescription: 'Shows the unadjusted U.S. 2024 CDC/NCHS period survival curve from the current age (HR = 1.00).',
    adjustedCurveDescription: 'Compares the population mortality baseline with the multivariable adjusted survival curve from the current age.',
    populationBaselineLegend: 'Population Baseline (%)',
    modeledEstimateLegend: 'Modeled Estimate (%)',
    modeledRiskBreakdown: 'Modeled Risk Factor Breakdown',
    baselineModelTitle: 'Baseline Actuarial Model (No Lifestyle Hazard Weights Applied)',
    baselineModelBody: 'All individual lifestyle and clinical predictors use a neutral multiplier (HR = 1.00). No peer-reviewed multivariable hazard model has been attached, so these answers do not alter the result.',
    suitabilityMethodology: 'Suitability, Missing Data & Methodology Details',
    missingInformation: 'Effect of Missing or Undisclosed Information',
    uncertaintyDecomposition: 'Uncertainty Decomposition',
    parameterSpread: 'Parameter spread',
    mortalityTableSpread: 'Mortality-table spread',
    modelDatasetVersions: 'Model & Dataset Versions',
    officialSource: 'Official Source',
  },
  es: {
    eyebrow: 'Resultado de la evaluación estadística',
    dashboardTitle: 'Panel de estimación de longevidad',
    editAnswers: 'Editar respuestas',
    inspectDataModels: 'Consultar datos y modelos',
    prognosisTitle: 'Estimación estadística poblacional — No es un pronóstico médico individual',
    syntheticTitle: 'SINTÉTICO — SOLO PARA DESARROLLO (NO ES UNA ESTIMACIÓN DE PRODUCCIÓN)',
    unavailableTitle: 'El modelo estadístico de producción aún no está conectado',
    unavailableIntegrity: 'Left to Live no inventa razones de riesgo ni tasas de mortalidad. No se muestra un resultado de producción cuando faltan los datos poblacionales o el modelo estadístico validado necesarios.',
    requestedPopulation: 'Grupo poblacional solicitado (normalizado de forma segura)',
    age: 'Edad',
    sexAtBirth: 'Sexo asignado al nacer',
    country: 'País',
    region: 'Región',
    national: 'Nacional',
    missing: 'No disponible',
    sandboxDescription: 'Los desarrolladores y auditores pueden inspeccionar curvas de supervivencia, cálculos de incertidumbre y el simulador hipotético con un conjunto matemático sintético claramente identificado. No es una estimación de salud válida.',
    inspectSandbox: 'Inspeccionar entorno matemático sintético',
    baselineNoticeTitle: 'Línea base oficial de tablas de vida de EE. UU. de 2024 activa (solo edad y sexo)',
    baselineNoticeBody: 'Este resultado utiliza las tablas de vida de Estados Unidos de 2024 de CDC/NCHS (NVSR, vol. 75, n.º 5), con una razón de riesgo sin ajustes (HR = 1,00). Las respuestas sobre estilo de vida, conducta y antecedentes médicos no modifican esta línea base porque todavía no se ha registrado un modelo de supervivencia multivariable validado externamente.',
    inspectLifeTables: 'Consultar las tablas de vida CDC/NCHS de 2024 (NVSR 75-05)',
    returnBaseline: 'Volver a la línea base de producción',
    estimatedRemainingLifespan: 'Esperanza de vida restante estimada',
    yearsShort: 'años',
    populationBaseline: 'Línea base poblacional',
    expectedAgeMean: 'Edad esperada (media estadística)',
    notCalendarDate: 'No es una fecha prevista del calendario',
    uncertainty90: 'Intervalo de incertidumbre del modelo del 90 %',
    individualIqr: 'Rango intercuartílico del resultado individual',
    suitability: 'Adecuación de los datos al modelo',
    suitabilityLevels: { high: 'Alta', moderate: 'Moderada', limited: 'Limitada' },
    questionsAnswered: (answered, total) => `${answered} de ${total} preguntas respondidas`,
    survivalCurveTitle: 'Curva de probabilidad de supervivencia acumulada S(t)',
    baselineCurveDescription: 'Muestra la curva de supervivencia de periodo de CDC/NCHS de EE. UU. de 2024 sin ajustes desde la edad actual (HR = 1,00).',
    adjustedCurveDescription: 'Compara la línea base de mortalidad poblacional con la curva de supervivencia ajustada por el modelo multivariable desde la edad actual.',
    populationBaselineLegend: 'Línea base poblacional (%)',
    modeledEstimateLegend: 'Estimación del modelo (%)',
    modeledRiskBreakdown: 'Desglose de factores de riesgo modelados',
    baselineModelTitle: 'Modelo actuarial de referencia (sin ponderaciones de riesgo por estilo de vida)',
    baselineModelBody: 'Todos los predictores individuales de estilo de vida y salud utilizan un multiplicador neutro (HR = 1,00). No se ha incorporado un modelo de riesgos multivariable revisado por pares, por lo que estas respuestas no modifican el resultado.',
    suitabilityMethodology: 'Adecuación, datos faltantes y metodología',
    missingInformation: 'Efecto de la información faltante o no revelada',
    uncertaintyDecomposition: 'Descomposición de la incertidumbre',
    parameterSpread: 'Variación de parámetros',
    mortalityTableSpread: 'Variación de la tabla de mortalidad',
    modelDatasetVersions: 'Versiones del modelo y del conjunto de datos',
    officialSource: 'Fuente oficial',
  },
  fr: {
    eyebrow: 'Résultat de l’évaluation statistique',
    dashboardTitle: 'Tableau de bord de l’estimation de la longévité',
    editAnswers: 'Modifier les réponses',
    inspectDataModels: 'Consulter les données et les modèles',
    prognosisTitle: 'Estimation statistique fondée sur la population — Pas un pronostic médical individuel',
    syntheticTitle: 'SYNTHÉTIQUE — DÉVELOPPEMENT UNIQUEMENT (PAS UNE ESTIMATION DE PRODUCTION)',
    unavailableTitle: 'Le modèle statistique de production n’est pas encore relié',
    unavailableIntegrity: 'Left to Live n’invente ni rapports de risque ni taux de mortalité. Aucun résultat de production n’est affiché lorsque les données de population ou le modèle statistique validé requis sont indisponibles.',
    requestedPopulation: 'Groupe de population demandé (normalisé en toute sécurité)',
    age: 'Âge',
    sexAtBirth: 'Sexe assigné à la naissance',
    country: 'Pays',
    region: 'Région',
    national: 'National',
    missing: 'Manquant',
    sandboxDescription: 'Les développeurs et les auditeurs peuvent examiner les courbes de survie, les calculs d’incertitude et le simulateur hypothétique à l’aide d’un jeu mathématique synthétique clairement identifié. Il ne s’agit pas d’une estimation de santé valide.',
    inspectSandbox: 'Examiner le bac à sable mathématique synthétique',
    baselineNoticeTitle: 'Référence officielle des tables de mortalité américaines de 2024 active (âge et sexe uniquement)',
    baselineNoticeBody: 'Ce résultat utilise les tables de mortalité des États-Unis de 2024 du CDC/NCHS (NVSR, vol. 75, no 5), avec un rapport de risque non ajusté (HR = 1,00). Les réponses sur le mode de vie, les comportements et les antécédents médicaux ne modifient pas cette référence, car aucun modèle de survie multivariable validé de manière externe n’a encore été enregistré.',
    inspectLifeTables: 'Consulter les tables de mortalité CDC/NCHS 2024 (NVSR 75-05)',
    returnBaseline: 'Revenir à la référence de production',
    estimatedRemainingLifespan: 'Espérance de vie restante estimée',
    yearsShort: 'ans',
    populationBaseline: 'Référence populationnelle',
    expectedAgeMean: 'Âge attendu (moyenne statistique)',
    notCalendarDate: 'Ne correspond pas à une date prédite',
    uncertainty90: 'Intervalle d’incertitude du modèle à 90 %',
    individualIqr: 'Intervalle interquartile du résultat individuel',
    suitability: 'Adéquation des données au modèle',
    suitabilityLevels: { high: 'Élevée', moderate: 'Modérée', limited: 'Limitée' },
    questionsAnswered: (answered, total) => `${answered} / ${total} questions traitées`,
    survivalCurveTitle: 'Courbe de probabilité de survie cumulée S(t)',
    baselineCurveDescription: 'Affiche la courbe de survie de période américaine CDC/NCHS 2024 non ajustée à partir de l’âge actuel (HR = 1,00).',
    adjustedCurveDescription: 'Compare la mortalité de référence de la population à la courbe de survie ajustée par le modèle multivariable à partir de l’âge actuel.',
    populationBaselineLegend: 'Référence populationnelle (%)',
    modeledEstimateLegend: 'Estimation modélisée (%)',
    modeledRiskBreakdown: 'Répartition des facteurs de risque modélisés',
    baselineModelTitle: 'Modèle actuariel de référence (aucune pondération des risques liés au mode de vie)',
    baselineModelBody: 'Tous les facteurs individuels liés au mode de vie et à la santé utilisent un multiplicateur neutre (HR = 1,00). Aucun modèle de risques multivariable évalué par les pairs n’étant associé, ces réponses ne modifient pas le résultat.',
    suitabilityMethodology: 'Adéquation, données manquantes et détails méthodologiques',
    missingInformation: 'Effet des informations manquantes ou non communiquées',
    uncertaintyDecomposition: 'Décomposition de l’incertitude',
    parameterSpread: 'Dispersion des paramètres',
    mortalityTableSpread: 'Dispersion de la table de mortalité',
    modelDatasetVersions: 'Versions du modèle et du jeu de données',
    officialSource: 'Source officielle',
  },
  'zh-CN': {
    eyebrow: '统计评估结果',
    dashboardTitle: '寿命估算仪表板',
    editAnswers: '修改答案',
    inspectDataModels: '查看数据与模型',
    prognosisTitle: '基于人群的统计估算 — 并非个人医疗预后',
    syntheticTitle: '合成数据 — 仅供开发使用（不是生产环境估算）',
    unavailableTitle: '尚未连接生产统计模型',
    unavailableIntegrity: 'Left to Live 不会编造风险比或死亡率。缺少必要的人群数据或经过验证的统计模型时，不会生成生产环境结果。',
    requestedPopulation: '请求的人群分层（已安全标准化）',
    age: '年龄',
    sexAtBirth: '出生时指定的性别',
    country: '国家或地区',
    region: '地区',
    national: '全国',
    missing: '缺失',
    sandboxDescription: '开发人员和审计人员可以使用明确标记的合成数学测试数据查看生存曲线、不确定性计算和假设模拟器。这不是有效的健康估算。',
    inspectSandbox: '查看合成数学测试环境',
    baselineNoticeTitle: '已启用美国 2024 年官方时期生命表基线（仅依据年龄和性别）',
    baselineNoticeBody: '此结果使用 CDC/NCHS《2024 年美国生命表》（NVSR 第 75 卷第 5 期），风险比未作调整（HR = 1.00）。由于尚未登记经过外部验证的多变量生存模型，生活方式、行为和医疗史答案不会改变此基线。',
    inspectLifeTables: '查看 CDC/NCHS 2024 年生命表（NVSR 75-05）',
    returnBaseline: '返回生产基线',
    estimatedRemainingLifespan: '估算剩余预期寿命',
    yearsShort: '年',
    populationBaseline: '人群基线',
    expectedAgeMean: '预期年龄（统计平均值）',
    notCalendarDate: '不是预测的具体日期',
    uncertainty90: '模型 90% 不确定性区间',
    individualIqr: '个体结果四分位距',
    suitability: '模型与数据适配度',
    suitabilityLevels: { high: '高', moderate: '中等', limited: '有限' },
    questionsAnswered: (answered, total) => `已回答 ${answered} / ${total} 个问题`,
    survivalCurveTitle: '累积生存概率曲线 S(t)',
    baselineCurveDescription: '显示从当前年龄开始的美国 2024 年 CDC/NCHS 未调整时期生存曲线（HR = 1.00）。',
    adjustedCurveDescription: '比较人群死亡率基线与从当前年龄开始的多变量调整生存曲线。',
    populationBaselineLegend: '人群基线（%）',
    modeledEstimateLegend: '模型估算（%）',
    modeledRiskBreakdown: '模型风险因素分解',
    baselineModelTitle: '基础精算模型（未应用生活方式风险权重）',
    baselineModelBody: '所有个人生活方式和临床预测因素均使用中性乘数（HR = 1.00）。目前尚未关联经过同行评审的多变量风险模型，因此这些答案不会改变结果。',
    suitabilityMethodology: '适配度、缺失数据与方法详情',
    missingInformation: '缺失或未披露信息的影响',
    uncertaintyDecomposition: '不确定性分解',
    parameterSpread: '参数波动范围',
    mortalityTableSpread: '死亡率表波动范围',
    modelDatasetVersions: '模型与数据集版本',
    officialSource: '官方来源',
  },
  ru: {
    eyebrow: 'Результат статистической оценки',
    dashboardTitle: 'Панель оценки продолжительности жизни',
    editAnswers: 'Изменить ответы',
    inspectDataModels: 'Просмотреть данные и модели',
    prognosisTitle: 'Статистическая оценка по данным населения — не индивидуальный медицинский прогноз',
    syntheticTitle: 'СИНТЕТИЧЕСКИЕ ДАННЫЕ — ТОЛЬКО ДЛЯ РАЗРАБОТКИ (НЕ ПРОИЗВОДСТВЕННАЯ ОЦЕНКА)',
    unavailableTitle: 'Производственная статистическая модель ещё не подключена',
    unavailableIntegrity: 'Left to Live не выдумывает отношения рисков или показатели смертности. Производственный результат не отображается, если отсутствуют необходимые данные населения или проверенная статистическая модель.',
    requestedPopulation: 'Запрошенная группа населения (безопасно нормализована)',
    age: 'Возраст',
    sexAtBirth: 'Пол при рождении',
    country: 'Страна',
    region: 'Регион',
    national: 'Национальный уровень',
    missing: 'Нет данных',
    sandboxDescription: 'Разработчики и аудиторы могут изучить кривые выживаемости, расчёты неопределённости и симулятор сценариев с помощью явно обозначенного синтетического математического набора данных. Это не является достоверной медицинской оценкой.',
    inspectSandbox: 'Открыть синтетическую математическую среду',
    baselineNoticeTitle: 'Активна официальная базовая таблица смертности США за 2024 год (только возраст и пол)',
    baselineNoticeBody: 'В этом результате используются таблицы смертности США за 2024 год CDC/NCHS (NVSR, том 75, № 5) без корректировки отношения рисков (HR = 1,00). Ответы об образе жизни, поведении и истории заболеваний не меняют базовую оценку, поскольку внешне валидированная многомерная модель выживаемости ещё не зарегистрирована.',
    inspectLifeTables: 'Просмотреть таблицы смертности CDC/NCHS за 2024 год (NVSR 75-05)',
    returnBaseline: 'Вернуться к производственной базовой оценке',
    estimatedRemainingLifespan: 'Ожидаемая оставшаяся продолжительность жизни',
    yearsShort: 'лет',
    populationBaseline: 'Популяционная базовая оценка',
    expectedAgeMean: 'Ожидаемый возраст (статистическое среднее)',
    notCalendarDate: 'Это не прогноз конкретной календарной даты',
    uncertainty90: '90%-й интервал неопределённости модели',
    individualIqr: 'Межквартильный диапазон индивидуального результата',
    suitability: 'Соответствие модели данным',
    suitabilityLevels: { high: 'Высокое', moderate: 'Умеренное', limited: 'Ограниченное' },
    questionsAnswered: (answered, total) => `Дано ответов: ${answered} из ${total}`,
    survivalCurveTitle: 'Кривая накопленной вероятности выживания S(t)',
    baselineCurveDescription: 'Показывает нескорректированную периодную кривую выживаемости США CDC/NCHS за 2024 год, начиная с текущего возраста (HR = 1,00).',
    adjustedCurveDescription: 'Сравнивает базовую смертность населения с многомерной скорректированной кривой выживаемости от текущего возраста.',
    populationBaselineLegend: 'Базовый показатель населения (%)',
    modeledEstimateLegend: 'Модельная оценка (%)',
    modeledRiskBreakdown: 'Разбивка смоделированных факторов риска',
    baselineModelTitle: 'Базовая актуарная модель (без весов рисков образа жизни)',
    baselineModelBody: 'Для всех индивидуальных факторов образа жизни и здоровья используется нейтральный множитель (HR = 1,00). Проверенная экспертами многомерная модель рисков пока не подключена, поэтому эти ответы не изменяют результат.',
    suitabilityMethodology: 'Соответствие, пропущенные данные и методология',
    missingInformation: 'Влияние отсутствующей или нераскрытой информации',
    uncertaintyDecomposition: 'Разложение неопределённости',
    parameterSpread: 'Разброс параметров',
    mortalityTableSpread: 'Разброс таблицы смертности',
    modelDatasetVersions: 'Версии модели и набора данных',
    officialSource: 'Официальный источник',
  },
};
