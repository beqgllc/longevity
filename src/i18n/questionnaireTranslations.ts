import type { QuestionCategoryId } from '../data/questionnaire';
import type { SupportedLanguage } from '../types/foundation';

export const CATEGORY_TRANSLATIONS: Record<
  SupportedLanguage,
  Record<QuestionCategoryId, string>
> = {
  en: {
    personal_demographic: 'Personal and demographic information',
    medical_history: 'Medical history and health background',
    lifestyle_behavioral: 'Lifestyle and behavioral habits',
    physical_sleep_psychological: 'Physical condition, sleep, and psychological well-being',
    socioeconomic_environmental: 'Socioeconomic and environmental factors',
  },
  es: {
    personal_demographic: 'Información personal y demográfica',
    medical_history: 'Historial médico y antecedentes de salud',
    lifestyle_behavioral: 'Estilo de vida y hábitos',
    physical_sleep_psychological: 'Condición física, sueño y bienestar psicológico',
    socioeconomic_environmental: 'Factores socioeconómicos y ambientales',
  },
  fr: {
    personal_demographic: 'Informations personnelles et démographiques',
    medical_history: 'Antécédents médicaux et santé',
    lifestyle_behavioral: 'Mode de vie et habitudes comportementales',
    physical_sleep_psychological: 'Condition physique, sommeil et bien-être psychologique',
    socioeconomic_environmental: 'Facteurs socio-économiques et environnementaux',
  },
  'zh-CN': {
    personal_demographic: '个人与人口统计信息',
    medical_history: '病史与健康背景',
    lifestyle_behavioral: '生活方式与行为习惯',
    physical_sleep_psychological: '身体状况、睡眠与心理健康',
    socioeconomic_environmental: '社会经济与环境因素',
  },
  ru: {
    personal_demographic: 'Личная и демографическая информация',
    medical_history: 'Медицинский анамнез и состояние здоровья',
    lifestyle_behavioral: 'Образ жизни и поведенческие привычки',
    physical_sleep_psychological: 'Физическое состояние, сон и психологическое благополучие',
    socioeconomic_environmental: 'Социально-экономические и экологические факторы',
  },
};

export const QUESTION_UI_TRANSLATIONS: Record<
  SupportedLanguage,
  {
    questionOfTotal: (current: number, total: number) => string;
    previous: string;
    next: string;
    skipOptional: string;
    whyItMatters: string;
    reviewAndSubmit: string;
    reviewAnswers: string;
    optionalLabel: string;
    requiredLabel: string;
    followUpTitle: string;
    searchCountryPlaceholder: string;
    regionOptionalLabel: string;
    preferNotToDisclose: string;
    metricLabel: string;
    imperialLabel: string;
    anonymousNotice: string;
    clearDraft: string;
  }
> = {
  en: {
    questionOfTotal: (c, t) => `Question ${c} of ${t}`,
    previous: 'Previous',
    next: 'Next',
    skipOptional: 'Skip optional question',
    whyItMatters: 'Why this question matters',
    reviewAndSubmit: 'Review & View Results',
    reviewAnswers: 'Review Answers',
    optionalLabel: 'Optional',
    requiredLabel: 'Required',
    followUpTitle: 'Optional follow-up details (not counted toward the 25 questions)',
    searchCountryPlaceholder: 'Search country name...',
    regionOptionalLabel: 'State, province, or region (optional)',
    preferNotToDisclose: 'Prefer not to disclose',
    metricLabel: 'Metric (cm / kg)',
    imperialLabel: 'Imperial (ft / in / lbs)',
    anonymousNotice: 'Anonymous session · Saved locally in this browser only',
    clearDraft: 'Reset answers',
  },
  es: {
    questionOfTotal: (c, t) => `Pregunta ${c} de ${t}`,
    previous: 'Anterior',
    next: 'Siguiente',
    skipOptional: 'Omitir pregunta opcional',
    whyItMatters: 'Por qué importa esta pregunta',
    reviewAndSubmit: 'Revisar y ver resultados',
    reviewAnswers: 'Revisar respuestas',
    optionalLabel: 'Opcional',
    requiredLabel: 'Obligatoria',
    followUpTitle: 'Detalles adicionales opcionales (no cuentan en las 25 preguntas)',
    searchCountryPlaceholder: 'Buscar país...',
    regionOptionalLabel: 'Estado, provincia o región (opcional)',
    preferNotToDisclose: 'Prefiero no revelarlo',
    metricLabel: 'Métrico (cm / kg)',
    imperialLabel: 'Imperial (pies / pulg / lb)',
    anonymousNotice: 'Sesión anónima · Guardada solo localmente en este navegador',
    clearDraft: 'Reiniciar respuestas',
  },
  fr: {
    questionOfTotal: (c, t) => `Question ${c} sur ${t}`,
    previous: 'Précédent',
    next: 'Suivant',
    skipOptional: 'Ignorer (optionnel)',
    whyItMatters: 'Pourquoi cette question est utile',
    reviewAndSubmit: 'Vérifier et voir les résultats',
    reviewAnswers: 'Revoir les réponses',
    optionalLabel: 'Optionnel',
    requiredLabel: 'Requis',
    followUpTitle: 'Précisions conditionnelles (hors total des 25 questions)',
    searchCountryPlaceholder: 'Rechercher un pays...',
    regionOptionalLabel: 'État, province ou région (optionnel)',
    preferNotToDisclose: 'Je préfère ne pas répondre',
    metricLabel: 'Métrique (cm / kg)',
    imperialLabel: 'Impérial (pi / po / lb)',
    anonymousNotice: 'Session anonyme · Enregistrée uniquement dans ce navigateur',
    clearDraft: 'Réinitialiser',
  },
  'zh-CN': {
    questionOfTotal: (c, t) => `第 ${c} 题，共 ${t} 题`,
    previous: '上一题',
    next: '下一题',
    skipOptional: '跳过此选填题',
    whyItMatters: '为什么需要这个问题',
    reviewAndSubmit: '核对并查看结果',
    reviewAnswers: '查看已填答案',
    optionalLabel: '选填',
    requiredLabel: '必填',
    followUpTitle: '条件补充问题（不计入 25 道核心题总数）',
    searchCountryPlaceholder: '搜索国家或地区...',
    regionOptionalLabel: '州、省或地区（选填）',
    preferNotToDisclose: '不愿透露',
    metricLabel: '公制 (厘米 / 公斤)',
    imperialLabel: '英制 (英尺 / 英寸 / 磅)',
    anonymousNotice: '匿名会话 · 仅保存在当前浏览器本地',
    clearDraft: '重置问卷',
  },
  ru: {
    questionOfTotal: (c, t) => `Вопрос ${c} из ${t}`,
    previous: 'Назад',
    next: 'Далее',
    skipOptional: 'Пропустить (необязательно)',
    whyItMatters: 'Почему этот вопрос важен',
    reviewAndSubmit: 'Проверить и перейти к результатам',
    reviewAnswers: 'Просмотреть ответы',
    optionalLabel: 'Необязательно',
    requiredLabel: 'Обязательно',
    followUpTitle: 'Уточняющие детали (не увеличивают счётчик из 25 вопросов)',
    searchCountryPlaceholder: 'Поиск страны...',
    regionOptionalLabel: 'Штат, область или регион (необязательно)',
    preferNotToDisclose: 'Предпочитаю не указывать',
    metricLabel: 'Метрическая (см / кг)',
    imperialLabel: 'Имперская (футы / дюймы / фунты)',
    anonymousNotice: 'Анонимная сессия · Хранится только локально в браузере',
    clearDraft: 'Сбросить ответы',
  },
};

export const QUESTION_TITLES_BY_LANG: Partial<
  Record<SupportedLanguage, Record<string, string>>
> = {
  es: {
    q01_age: '¿Cuántos años tienes?',
    q02_sex_assigned_at_birth: '¿Cuál fue el sexo que te asignaron al nacer?',
    q03_country_residence: '¿En qué país vives actualmente?',
    q04_postal_code: '¿Cuál es tu código postal o ZIP?',
    q05_overall_health: '¿Cómo describirías tu salud general en este momento?',
    q06_chronic_conditions: '¿Te han diagnosticado alguna enfermedad crónica?',
    q07_cardiovascular_event: '¿Has sufrido alguna vez un evento cardiovascular grave?',
    q08_cancer_diagnosis: '¿Te han diagnosticado cáncer alguna vez?',
    q09_diabetes: '¿Te han diagnosticado diabetes o prediabetes alguna vez?',
    q10_family_history: '¿Tu familia biológica inmediata tiene antecedentes de enfermedad grave a edad temprana?',
    q11_preventive_healthcare: '¿Con qué frecuencia recibes atención médica preventiva de rutina?',
    q12_smoking_status: '¿Cuál es tu situación actual respecto al consumo de tabaco combustible?',
    q13_vaping_nicotine: '¿Usas actualmente vapeo o productos de nicotina sin humo?',
    q14_alcohol_consumption: '¿Cuánto alcohol consumes normalmente?',
    q15_physical_activity: '¿Cuánta actividad física moderada a vigorosa realizas cada semana?',
    q16_strength_training: '¿Con qué frecuencia realizas ejercicios de fuerza?',
    q17_sitting_time: '¿Aproximadamente cuántas horas pasas sentado en un día típico?',
    q18_eating_habits: '¿Cómo describirías tus hábitos alimenticios habituales?',
    q19_height_weight: '¿Cuál es tu estatura y peso actuales?',
    q20_sleep_duration: '¿Cuántas horas duermes habitualmente cada noche?',
    q21_sleep_difficulties: '¿Presentas dificultades para dormir o algún trastorno del sueño diagnosticado?',
    q22_psychological_stress: '¿Con qué frecuencia experimentas estrés psicológico o malestar emocional significativo?',
    q23_social_support: '¿Cómo describirías tu nivel actual de apoyo social?',
    q24_financial_stability: '¿Cómo describirías tu estabilidad financiera y acceso a recursos esenciales?',
    q25_environmental_hazards: '¿Cuánta exposición tienes a riesgos ambientales u ocupacionales?',
  },
  fr: {
    q01_age: 'Quel âge avez-vous ?',
    q02_sex_assigned_at_birth: 'Quel sexe vous a été assigné à la naissance ?',
    q03_country_residence: 'Dans quel pays résidez-vous actuellement ?',
    q04_postal_code: 'Quel est votre code postal ou ZIP ?',
    q05_overall_health: 'Comment décririez-vous votre état de santé général actuellement ?',
    q06_chronic_conditions: 'Avez-vous reçu un diagnostic de maladie chronique ?',
    q07_cardiovascular_event: 'Avez-vous déjà eu un événement cardiovasculaire grave ?',
    q08_cancer_diagnosis: 'Avez-vous déjà reçu un diagnostic de cancer ?',
    q09_diabetes: 'Avez-vous déjà reçu un diagnostic de diabète ou de prédiabète ?',
    q10_family_history: 'Votre famille biologique proche a-t-elle des antécédents de maladie grave à un âge jeune ?',
    q11_preventive_healthcare: 'À quelle fréquence bénéficiez-vous de soins préventifs de routine ?',
    q12_smoking_status: 'Quel est votre statut actuel concernant le tabagisme combustible ?',
    q13_vaping_nicotine: 'Utilisez-vous actuellement des produits de vapotage ou de nicotine sans fumée ?',
    q14_alcohol_consumption: 'Quelle quantité d’alcool consommez-vous habituellement ?',
    q15_physical_activity: 'Combien d’activité physique modérée à vigoureuse pratiquez-vous chaque semaine ?',
    q16_strength_training: 'À quelle fréquence pratiquez-vous des exercices de renforcement musculaire ?',
    q17_sitting_time: 'Environ combien d’heures passez-vous assis au cours d’une journée type ?',
    q18_eating_habits: 'Comment décririez-vous vos habitudes alimentaires habituelles ?',
    q19_height_weight: 'Quels sont votre taille et votre poids actuels ?',
    q20_sleep_duration: 'Combien d’heures dormez-vous habituellement chaque nuit ?',
    q21_sleep_difficulties: 'Rencontrez-vous des difficultés de sommeil ou un trouble du sommeil diagnostiqué ?',
    q22_psychological_stress: 'À quelle fréquence ressentez-vous un stress psychologique ou une détresse émotionnelle importante ?',
    q23_social_support: 'Comment décririez-vous votre niveau actuel de soutien social ?',
    q24_financial_stability: 'Comment décririez-vous votre stabilité financière et votre accès aux ressources essentielles ?',
    q25_environmental_hazards: 'Quel est votre niveau d’exposition aux risques environnementaux ou professionnels ?',
  },
  'zh-CN': {
    q01_age: '您今年多大年龄？',
    q02_sex_assigned_at_birth: '您出生时被指定的性别是什么？',
    q03_country_residence: '您目前居住在哪个国家或地区？',
    q04_postal_code: '您的邮政编码是什么？',
    q05_overall_health: '您如何评价自己目前的总体健康状况？',
    q06_chronic_conditions: '您是否被确诊患有以下任何慢性疾病？',
    q07_cardiovascular_event: '您是否曾经历过严重的心血管事件？',
    q08_cancer_diagnosis: '您是否曾被诊断患有癌症？',
    q09_diabetes: '您是否曾被诊断患有糖尿病或糖尿病前期？',
    q10_family_history: '您的直系血亲是否有较年轻时确诊重大疾病的病史？',
    q11_preventive_healthcare: '您多久接受一次常规预防性健康检查？',
    q12_smoking_status: '您目前的卷烟或可燃烟草吸烟状况如何？',
    q13_vaping_nicotine: '您目前是否使用电子烟或无烟尼古丁产品？',
    q14_alcohol_consumption: '您通常每周饮用多少酒精饮品？',
    q15_physical_activity: '您每周通常完成多少中等至高强度的身体活动？',
    q16_strength_training: '您多久进行一次力量训练活动？',
    q17_sitting_time: '在通常的一天里，您大约有多少小时处于久坐状态？',
    q18_eating_habits: '您如何描述自己平时的饮食习惯？',
    q19_height_weight: '您目前的身高和体重是多少？',
    q20_sleep_duration: '您每晚通常睡几个小时？',
    q21_sleep_difficulties: '您是否存在睡眠困难或已确诊的睡眠障碍？',
    q22_psychological_stress: '您多久经历一次明显的心理压力或情绪困扰？',
    q23_social_support: '您如何描述自己目前的社会支持水平？',
    q24_financial_stability: '您如何描述目前的经济稳定性以及获取基本生活与医疗资源的条件？',
    q25_environmental_hazards: '您在多大程度上接触环境污染或职业危害因素？',
  },
  ru: {
    q01_age: 'Сколько вам полных лет?',
    q02_sex_assigned_at_birth: 'Какой пол был указан при вашем рождении?',
    q03_country_residence: 'В какой стране вы сейчас проживаете?',
    q04_postal_code: 'Какой у вас почтовый индекс?',
    q05_overall_health: 'Как бы вы описали своё общее состояние здоровья сейчас?',
    q06_chronic_conditions: 'Диагностировали ли вам какие-либо хронические заболевания?',
    q07_cardiovascular_event: 'Переносили ли вы когда-либо серьёзное сердечно-сосудистое событие?',
    q08_cancer_diagnosis: 'Диагностировали ли вам когда-либо онкологическое заболевание?',
    q09_diabetes: 'Диагностировали ли вам когда-либо диабет или предиабет?',
    q10_family_history: 'Есть ли у ваших ближайших биологических родственников серьёзные заболевания в относительно молодом возрасте?',
    q11_preventive_healthcare: 'Как часто вы проходите плановые профилактические обследования?',
    q12_smoking_status: 'Каков ваш текущий статус курения сигарет или горючего табака?',
    q13_vaping_nicotine: 'Используете ли вы сейчас вейпы или бездымные никотиновые продукты?',
    q14_alcohol_consumption: 'Сколько алкоголя вы обычно употребляете?',
    q15_physical_activity: 'Сколько умеренной или интенсивной физической активности вы обычно выполняете в неделю?',
    q16_strength_training: 'Как часто вы занимаетесь силовыми тренировками?',
    q17_sitting_time: 'Примерно сколько часов в обычный день вы проводите сидя?',
    q18_eating_habits: 'Как бы вы описали свои обычные пищевые привычки?',
    q19_height_weight: 'Каковы ваши текущие рост и вес?',
    q20_sleep_duration: 'Сколько часов вы обычно спите каждую ночь?',
    q21_sleep_difficulties: 'Испытываете ли вы нарушения сна или диагностированное расстройство сна?',
    q22_psychological_stress: 'Как часто вы испытываете выраженный психологический стресс или эмоциональное напряжение?',
    q23_social_support: 'Как бы вы оценили свой текущий уровень социальной поддержки?',
    q24_financial_stability: 'Как бы вы описали свою финансовую устойчивость и доступ к базовым ресурсам?',
    q25_environmental_hazards: 'Насколько вы подвержены воздействию экологических или производственных факторов риска?',
  },
};

export const PROGRESS_INDICATOR_TRANSLATIONS: Record<
  SupportedLanguage,
  {
    progressBarLabel: string;
    answeredLabel: string;
    skippedLabel: string;
    remainingLabel: string;
    domainShortLabels: Record<QuestionCategoryId, string>;
  }
> = {
  en: {
    progressBarLabel: '25-question assessment progress',
    answeredLabel: 'answered',
    skippedLabel: 'skipped',
    remainingLabel: 'remaining',
    domainShortLabels: {
      personal_demographic: 'Demographics',
      medical_history: 'Health',
      lifestyle_behavioral: 'Lifestyle',
      physical_sleep_psychological: 'Physical',
      socioeconomic_environmental: 'Context',
    },
  },
  es: {
    progressBarLabel: 'Progreso de evaluación de 25 preguntas',
    answeredLabel: 'respondidas',
    skippedLabel: 'omitidas',
    remainingLabel: 'restantes',
    domainShortLabels: {
      personal_demographic: 'Demografía',
      medical_history: 'Salud',
      lifestyle_behavioral: 'Hábitos',
      physical_sleep_psychological: 'Físico',
      socioeconomic_environmental: 'Entorno',
    },
  },
  fr: {
    progressBarLabel: 'Progression du questionnaire en 25 questions',
    answeredLabel: 'répondues',
    skippedLabel: 'ignorées',
    remainingLabel: 'restantes',
    domainShortLabels: {
      personal_demographic: 'Profil',
      medical_history: 'Santé',
      lifestyle_behavioral: 'Habitudes',
      physical_sleep_psychological: 'Physique',
      socioeconomic_environmental: 'Contexte',
    },
  },
  'zh-CN': {
    progressBarLabel: '25 题评估进度',
    answeredLabel: '已回答',
    skippedLabel: '已跳过',
    remainingLabel: '未作答',
    domainShortLabels: {
      personal_demographic: '基本信息',
      medical_history: '健康史',
      lifestyle_behavioral: '生活习惯',
      physical_sleep_psychological: '体能睡眠',
      socioeconomic_environmental: '社会环境',
    },
  },
  ru: {
    progressBarLabel: 'Прогресс оценки из 25 вопросов',
    answeredLabel: 'отвечено',
    skippedLabel: 'пропущено',
    remainingLabel: 'осталось',
    domainShortLabels: {
      personal_demographic: 'Данные',
      medical_history: 'Здоровье',
      lifestyle_behavioral: 'Привычки',
      physical_sleep_psychological: 'Сон и тело',
      socioeconomic_environmental: 'Среда',
    },
  },
};

