import type { SupportedLanguage } from '../types/foundation';

export interface TranslationDictionary {
  brandName: string;
  nav: {
    overview: string;
    methodology: string;
    premium: string;
    faq: string;
    settings: string;
    startAssessment: string;
    openMenu: string;
    closeMenu: string;
  };
  footer: {
    tagline: string;
    scientificNotice: string;
    privacy: string;
    terms: string;
    methodology: string;
    faq: string;
    designSystem: string;
    copyright: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustLine: string;
    foundationNoticeTitle: string;
    foundationNoticeBody: string;
    overviewHeading: string;
    overviewLead: string;
    pillars: {
      number: string;
      title: string;
      description: string;
    }[];
    freeTierTitle: string;
    freeTierSubtitle: string;
    freeTierItems: string[];
    premiumTierTitle: string;
    premiumTierSubtitle: string;
    premiumTierItems: string[];
    premiumCta: string;
    integrityHeading: string;
    integrityBody: string;
    integrityAction: string;
  };
  assessment: {
    eyebrow: string;
    title: string;
    subtitle: string;
    progressLabel: string;
    anonymousBadge: string;
    statusHeading: string;
    statusBody: string;
    plannedSpecTitle: string;
    plannedSpecs: string[];
    returnHome: string;
    readMethodology: string;
  };
  methodology: {
    eyebrow: string;
    title: string;
    subtitle: string;
    disclosureTitle: string;
    disclosureBody: string;
    sections: {
      title: string;
      body: string;
    }[];
  };
  premium: {
    eyebrow: string;
    title: string;
    subtitle: string;
    priceLabel: string;
    priceNote: string;
    includedHeading: string;
    features: {
      title: string;
      description: string;
    }[];
    securityNoteTitle: string;
    securityNoteBody: string;
    freeComparisonCta: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: {
      question: string;
      answer: string;
    }[];
  };
  settings: {
    eyebrow: string;
    title: string;
    subtitle: string;
    languageTitle: string;
    languageDescription: string;
    themeTitle: string;
    themeDescription: string;
    themeOptions: {
      auto: string;
      light: string;
      dark: string;
    };
    accessibilityTitle: string;
    accessibilityDescription: string;
    textSizeLabel: string;
    textSizes: {
      standard: string;
      large: string;
      xlarge: string;
    };
    motionLabel: string;
    motionOptions: {
      auto: string;
      reduce: string;
    };
    screenReaderTitle: string;
    screenReaderBody: string;
    privacyTitle: string;
    privacyBody: string;
    resetButton: string;
    resetConfirmed: string;
  };
  privacy: {
    eyebrow: string;
    title: string;
    updatedLabel: string;
    sections: {
      heading: string;
      body: string;
    }[];
  };
  terms: {
    eyebrow: string;
    title: string;
    updatedLabel: string;
    sections: {
      heading: string;
      body: string;
    }[];
  };
}

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  'zh-CN': '简体中文',
  ru: 'Русский',
};

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    brandName: 'Left to Live',
    nav: {
      overview: 'Overview',
      methodology: 'Methodology',
      premium: 'Premium',
      faq: 'FAQ',
      settings: 'Settings',
      startAssessment: 'Start Assessment',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    footer: {
      tagline: 'Evidence-informed population longevity estimation with transparent uncertainty.',
      scientificNotice:
        'Left to Live provides statistical expectations for educational purposes only. It is not a medical diagnosis and does not predict or guarantee an individual lifespan.',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      methodology: 'Methodology',
      faq: 'FAQ',
      designSystem: 'Design System',
      copyright: 'Left to Live',
    },
    home: {
      eyebrow: 'Population-Based Longevity Estimation',
      heroTitle: 'Understand your statistical horizon with clarity and restraint.',
      heroSubtitle:
        'Complete a calm, 25-question assessment to examine population-level remaining life expectancy, statistical uncertainty intervals, and the modifiable habits that shape long-term outcomes.',
      primaryCta: 'Start Assessment',
      secondaryCta: 'Read Methodology',
      trustLine: '25 primary questions · No account required · Transparent uncertainty intervals',
      foundationNoticeTitle: 'Architectural Foundation Preview',
      foundationNoticeBody:
        'This release establishes the design system, navigation, localization, accessibility controls, and modular specification. The 25-question interactive engine and statistical calculator follow in the next development phase.',
      overviewHeading: 'How the assessment is structured',
      overviewLead:
        'Every component is separated by design—from input collection to versioned statistical modeling—so estimates remain auditable and private.',
      pillars: [
        {
          number: '01',
          title: 'Focused 25-Question Flow',
          description:
            'One question at a time with keyboard and thumb-friendly navigation, conditional follow-ups, and optional skipping for clinical fields you may not know.',
        },
        {
          number: '02',
          title: 'Versioned Statistical Engine',
          description:
            'Demographics, cardiometabolic indicators, and lifestyle inputs are evaluated by an isolated, versioned statistical model—never inside the user interface.',
        },
        {
          number: '03',
          title: 'Uncertainty & Confidence',
          description:
            'Results report an expected remaining span alongside an explicit uncertainty interval and confidence indicator reflecting input completeness.',
        },
        {
          number: '04',
          title: 'What-If Exploration',
          description:
            'Test how modifiable changes—such as activity volume, sleep regularity, or tobacco cessation—shift the modeled expectation in real time.',
        },
      ],
      freeTierTitle: 'Always Free & Anonymous',
      freeTierSubtitle: 'No registration, no email gate, no dark patterns.',
      freeTierItems: [
        'Full 25-question assessment with conditional follow-ups',
        'Statistical remaining life expectancy and expected age',
        'Explicit uncertainty interval and confidence indicator',
        'Breakdown of most influential factors and What-If simulator',
      ],
      premiumTierTitle: 'Lifetime Premium — $1.99 One-Time',
      premiumTierSubtitle: 'Optional account features with a single transparent payment.',
      premiumTierItems: [
        'Encrypted account storage for saved questionnaire snapshots',
        'Historical comparisons across multiple assessments over time',
        'Prioritized, evidence-informed longevity improvement roadmap',
        'Server-protected AI longevity assistant and progress tracking',
      ],
      premiumCta: 'Explore Premium Details',
      integrityHeading: 'Committed to scientific honesty',
      integrityBody:
        'We do not fabricate mortality multipliers, invent study citations, or claim individual predictive certainty. Every statistical model version discloses its data sources, assumptions, and validation status.',
      integrityAction: 'Inspect Methodology & Disclosures',
    },
    assessment: {
      eyebrow: 'Assessment Workspace Shell',
      title: '25-Question Longevity Assessment',
      subtitle:
        'Designed to run one question per screen with zero registration required. The interactive questionnaire engine is scheduled for Phase 2.',
      progressLabel: 'Question 0 of 25 · Foundation Shell',
      anonymousBadge: 'Anonymous session · No calculation runs in browser UI',
      statusHeading: 'Current Phase Status',
      statusBody:
        'Per the phased build plan, this shell verifies layout responsiveness, touch targets, accessibility focus order, and strict separation between the UI and the calculation engine before loading the 25-question sequence.',
      plannedSpecTitle: 'Module Contract Verified for Next Phase',
      plannedSpecs: [
        '25 primary questions across 14 health, behavioral, and demographic domains',
        'Horizontal single-question carousel with Previous / Next and optional Skip controls',
        'Conditional follow-ups for blood pressure, lipids, glycemic status, smoking, and medical history',
        'Strict Zod validation before passing normalized responses to the versioned statistical engine',
      ],
      returnHome: 'Return to Overview',
      readMethodology: 'View Questionnaire Spec & Methodology',
    },
    methodology: {
      eyebrow: 'Scientific Methodology',
      title: 'Transparent modeling without false precision.',
      subtitle:
        'Population life tables describe statistical averages across large cohorts—not individual destiny. Here is how Left to Live separates data, computation, and disclosure.',
      disclosureTitle: 'Validation Status Disclosure',
      disclosureBody:
        'Official CDC/NCHS United States Life Tables, 2024 (NVSR Vol. 75, No. 5) are registered for unadjusted U.S. age-and-sex baseline survival curves (HR = 1.00). Peer-reviewed multivariable lifestyle and clinical hazard ratios remain unattached until external validation is complete, and synthetic math fixtures are strictly isolated from production. Left to Live never fabricates mortality coefficients or accuracy claims.',
      sections: [
        {
          title: '01. Separation of Interface and Calculation',
          body: 'The questionnaire interface collects validated responses only. It contains zero mortality weights or statistical formulas. Normalized submissions are evaluated by a standalone, versioned statistical engine so models can be audited, tested, and replaced independently.',
        },
        {
          title: '02. Population Baseline and Relative Adjustments',
          body: 'Validated statistical releases begin with demographic period life-table expectations indexed by age, biological sex, and region, then apply documented hazard adjustments for modifiable factors such as tobacco use, aerobic activity, sleep, and cardiometabolic history.',
        },
        {
          title: '03. Statistical Uncertainty Intervals',
          body: 'Any single point estimate of remaining life expectancy conceals wide natural variance. Left to Live pairs every expected value with an uncertainty interval and a confidence indicator tied to how many optional clinical measurements were provided.',
        },
        {
          title: '04. Independent Recommendation Engine',
          body: 'Actionable suggestions are generated by a separate recommendation module from factor sensitivity rankings. This ensures behavioral guidance remains educational and non-diagnostic without altering underlying statistical calculations.',
        },
      ],
    },
    premium: {
      eyebrow: 'Optional Upgrade',
      title: 'One-time $1.99 lifetime access.',
      subtitle:
        'The core 25-question assessment, statistical estimate, uncertainty interval, and What-If simulator remain free without an account. Premium supports long-term tracking and sustainable development.',
      priceLabel: '$1.99',
      priceNote: 'Single payment · No recurring subscription · Server-verified entitlement',
      includedHeading: 'Included in Lifetime Premium',
      features: [
        {
          title: 'Saved Assessment History',
          description:
            'Create an optional account to store timestamped assessment snapshots alongside the exact statistical model version used.',
        },
        {
          title: 'Longitudinal Comparisons',
          description:
            'Compare past and current estimates side-by-side to observe how lifestyle and clinical changes shift your modeled trajectory.',
        },
        {
          title: 'Prioritized Improvement Roadmap',
          description:
            'Structured, evidence-informed action priorities ranked by potential impact and modifiability.',
        },
        {
          title: 'AI Longevity Assistant',
          description:
            'Ask clarifying questions about your factor breakdown and habits through a privacy-minimized, non-diagnostic assistant.',
        },
      ],
      securityNoteTitle: 'Zero-Trust Payment & Account Security',
      securityNoteBody:
        'Premium access is verified strictly on the server via signed Stripe webhook events and stored in PostgreSQL. Client-side payment indicators are never trusted, and you retain full control to delete your account and stored assessments at any time.',
      freeComparisonCta: 'View Free Assessment Shell',
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Clear answers about accuracy, privacy, and scope.',
      subtitle: 'Everything you should know before starting the 25-question assessment.',
      items: [
        {
          question: 'Is Left to Live a medical tool or diagnosis?',
          answer:
            'No. Left to Live is an educational, population-based statistical estimator. It does not diagnose medical conditions, replace clinical advice, or predict when an individual will die.',
        },
        {
          question: 'Do I have to create an account to see my results?',
          answer:
            'No. All 25 questions, your statistical estimate, uncertainty interval, factor breakdown, and the What-If simulator are accessible without creating an account or providing an email address.',
        },
        {
          question: 'What if I do not know my blood pressure or cholesterol numbers?',
          answer:
            'Clinical questions you may not have on hand are marked optional and can be skipped cleanly. Skipping optional items simply widens the uncertainty interval and lowers the confidence indicator honestly.',
        },
        {
          question: 'Why does the $1.99 premium tier cost a one-time fee instead of a subscription?',
          answer:
            'Longevity tracking is a long-term habit, not something that should pressure users with recurring monthly fees. A single $1.99 payment covers database storage and server-side AI assistant costs sustainably.',
        },
        {
          question: 'Can I delete my account and saved assessments?',
          answer:
            'Yes. Authenticated users have direct self-service controls to delete individual saved snapshots or permanently erase their account and all associated records.',
        },
      ],
    },
    settings: {
      eyebrow: 'Preferences & Accessibility',
      title: 'Tailor readability, theme, and language.',
      subtitle:
        'Settings apply immediately across the interface and are stored locally in your browser.',
      languageTitle: 'Interface Language',
      languageDescription: 'Choose your preferred language across public pages and controls.',
      themeTitle: 'Appearance Theme',
      themeDescription:
        'Follow your operating system automatically or lock light or dark surfaces.',
      themeOptions: {
        auto: 'Automatic (System)',
        light: 'Light',
        dark: 'Dark',
      },
      accessibilityTitle: 'Accessibility & Motion',
      accessibilityDescription:
        'Adjust base typography scale and transition behavior for comfortable reading.',
      textSizeLabel: 'Text Size',
      textSizes: {
        standard: 'Standard',
        large: 'Large (+12.5%)',
        xlarge: 'Extra Large (+25%)',
      },
      motionLabel: 'Interface Motion',
      motionOptions: {
        auto: 'Respect System Preference',
        reduce: 'Reduce Motion',
      },
      screenReaderTitle: 'Screen-Reader & Keyboard Support',
      screenReaderBody:
        'All primary controls include semantic landmarks, visible keyboard focus rings, skip-to-content navigation, and minimum 44px touch targets on mobile devices.',
      privacyTitle: 'Privacy & Account Data Controls',
      privacyBody:
        'No account is active during Phase 1. Your display preferences remain strictly on this device. Account deletion and assessment export controls will appear here when accounts are enabled.',
      resetButton: 'Reset Display Preferences',
      resetConfirmed: 'Preferences restored to defaults.',
    },
    privacy: {
      eyebrow: 'Legal & Data Stewardship',
      title: 'Privacy Policy',
      updatedLabel: 'Foundation Specification · December 2026',
      sections: [
        {
          heading: '1. Data Minimization',
          body: 'The free 25-question assessment is designed to operate without user registration. Anonymous assessments do not require your name, email address, or account credentials.',
        },
        {
          heading: '2. Local Display Preferences',
          body: 'Language, theme, text scale, and reduced-motion settings are stored solely in browser localStorage so your accessibility choices persist across visits without tracking cookies.',
        },
        {
          heading: '3. Optional Accounts & Saved History',
          body: 'When account features are enabled for Premium users, questionnaire snapshots are stored only when explicitly saved by the user, protected by row-level authorization and encrypted transport.',
        },
        {
          heading: '4. Deletion Rights',
          body: 'Users may delete individual saved assessments or permanently delete their account and all linked data directly from Settings.',
        },
      ],
    },
    terms: {
      eyebrow: 'Legal & Disclosures',
      title: 'Terms and Conditions',
      updatedLabel: 'Foundation Specification · December 2026',
      sections: [
        {
          heading: '1. Informational Use Only',
          body: 'Left to Live provides population-level statistical estimates for educational and informational reflection. Nothing on this platform constitutes medical advice, clinical diagnosis, or health insurance underwriting.',
        },
        {
          heading: '2. No Lifespan Guarantees',
          body: 'Individual lifespans are shaped by genetics, stochastic events, and clinical factors beyond any questionnaire. Statistical expectations describe group averages with wide uncertainty.',
        },
        {
          heading: '3. Premium Entitlements',
          body: 'The optional $1.99 one-time lifetime upgrade unlocks saved history, comparisons, prioritized roadmaps, and AI assistant access for the lifetime of the service, verified server-side via Stripe.',
        },
        {
          heading: '4. Limitation of Liability',
          body: 'Consult a qualified physician before making medical, dietary, or exercise changes based on health statistics.',
        },
      ],
    },
  },
  es: {
    brandName: 'Left to Live',
    nav: {
      overview: 'Inicio',
      methodology: 'Metodología',
      premium: 'Premium',
      faq: 'Preguntas',
      settings: 'Ajustes',
      startAssessment: 'Iniciar evaluación',
      openMenu: 'Abrir menú de navegación',
      closeMenu: 'Cerrar menú de navegación',
    },
    footer: {
      tagline: 'Estimación poblacional de longevidad basada en evidencia e incertidumbre transparente.',
      scientificNotice:
        'Left to Live ofrece expectativas estadísticas únicamente con fines educativos. No constituye un diagnóstico médico ni garantiza una esperanza de vida individual.',
      privacy: 'Privacidad',
      terms: 'Términos',
      methodology: 'Metodología',
      faq: 'Preguntas',
      designSystem: 'Sistema de diseño',
      copyright: 'Left to Live',
    },
    home: {
      eyebrow: 'Estimación Poblacional de Longevidad',
      heroTitle: 'Comprende tu horizonte estadístico con claridad y rigor.',
      heroSubtitle:
        'Completa una evaluación serena de 25 preguntas para explorar la esperanza de vida restante a nivel poblacional, sus intervalos de incertidumbre y los hábitos modificables.',
      primaryCta: 'Iniciar evaluación',
      secondaryCta: 'Leer metodología',
      trustLine: '25 preguntas principales · Sin registro obligatorio · Intervalos transparentes',
      foundationNoticeTitle: 'Vista previa de la base arquitectónica',
      foundationNoticeBody:
        'Esta etapa establece el sistema de diseño, la navegación, la localización, la accesibilidad y las especificaciones modulares. El motor interactivo de 25 preguntas seguirá en la siguiente fase.',
      overviewHeading: 'Estructura de la evaluación',
      overviewLead:
        'Cada módulo está separado por diseño—desde la captura de respuestas hasta el modelo estadístico versionado—garantizando auditoría y privacidad.',
      pillars: [
        {
          number: '01',
          title: 'Flujo enfocado de 25 preguntas',
          description:
            'Una pregunta por pantalla con navegación táctil y por teclado, seguimiento condicional y opción de omitir datos clínicos desconocidos.',
        },
        {
          number: '02',
          title: 'Motor estadístico versionado',
          description:
            'Los indicadores demográficos y de estilo de vida se evalúan en un motor estadístico aislado, nunca dentro de la interfaz visual.',
        },
        {
          number: '03',
          title: 'Incertidumbre y confianza',
          description:
            'Los resultados muestran la expectativa junto con su intervalo de incertidumbre y un indicador de confianza según los datos completados.',
        },
        {
          number: '04',
          title: 'Simulador de escenarios',
          description:
            'Explora cómo cambios modificables en actividad física, sueño o tabaco desplazan la expectativa modelada.',
        },
      ],
      freeTierTitle: 'Siempre gratuito y anónimo',
      freeTierSubtitle: 'Sin registro obligatorio ni barreras ocultas.',
      freeTierItems: [
        'Evaluación completa de 25 preguntas con ramificación condicional',
        'Esperanza estadística restante y edad esperada',
        'Intervalo de incertidumbre e indicador de confianza',
        'Desglose de factores influyentes y simulador What-If',
      ],
      premiumTierTitle: 'Premium vitalicio — $1.99 pago único',
      premiumTierSubtitle: 'Funciones de cuenta opcionales con un solo pago transparente.',
      premiumTierItems: [
        'Almacenamiento cifrado de evaluaciones guardadas',
        'Comparaciones históricas entre evaluaciones a lo largo del tiempo',
        'Hoja de ruta priorizada de mejora de longevidad',
        'Asistente de longevidad con IA protegido en servidor',
      ],
      premiumCta: 'Ver detalles de Premium',
      integrityHeading: 'Compromiso con la honestidad científica',
      integrityBody:
        'No inventamos multiplicadores de mortalidad ni referencias falsas. Cada versión del modelo declara sus fuentes, limitaciones y estado de validación.',
      integrityAction: 'Consultar metodología y avisos',
    },
    assessment: {
      eyebrow: 'Estructura de Evaluación',
      title: 'Evaluación de Longevidad de 25 Preguntas',
      subtitle:
        'Diseñada para mostrar una pregunta por pantalla sin registro previo. El motor interactivo se implementará en la Fase 2.',
      progressLabel: 'Pregunta 0 de 25 · Base estructural',
      anonymousBadge: 'Sesión anónima · Sin cálculos en el navegador',
      statusHeading: 'Estado de la fase actual',
      statusBody:
        'Según el plan por fases, esta vista verifica la adaptabilidad móvil, accesibilidad y separación modular antes de integrar la secuencia completa de 25 preguntas.',
      plannedSpecTitle: 'Contrato modular verificado para la Fase 2',
      plannedSpecs: [
        '25 preguntas principales en 14 dominios demográficos, clínicos y conductuales',
        'Carrusel horizontal con botones Anterior / Siguiente y Omitir en preguntas opcionales',
        'Seguimientos condicionales para presión arterial, lípidos, glucosa y tabaquismo',
        'Validación estricta con Zod antes de enviar datos al motor estadístico versionado',
      ],
      returnHome: 'Volver al inicio',
      readMethodology: 'Ver metodología',
    },
    methodology: {
      eyebrow: 'Metodología Científica',
      title: 'Modelado transparente sin falsa precisión.',
      subtitle:
        'Las tablas de vida poblacionales describen promedios estadísticos, no certezas individuales.',
      disclosureTitle: 'Aviso de estado de validación',
      disclosureBody:
        'Las Tablas de Vida oficiales de EE. UU. 2024 (CDC/NCHS, NVSR Vol. 75, No. 5) están registradas para calcular líneas base por edad y sexo (HR = 1.00). Los coeficientes multivariables de estilo de vida y las tablas de otros países siguen pendientes de validación externa, y los datos sintéticos están bloqueados en producción.',
      sections: [
        {
          title: '01. Separación entre interfaz y cálculo',
          body: 'La interfaz del cuestionario solo valida entradas y nunca contiene fórmulas de mortalidad.',
        },
        {
          title: '02. Base poblacional y ajustes',
          body: 'Las versiones validadas parten de tablas de vida por edad, sexo y región, aplicando ajustes documentados.',
        },
        {
          title: '03. Intervalos de incertidumbre',
          body: 'Cada estimación incluye un intervalo de incertidumbre y un nivel de confianza vinculado a la completitud de los datos.',
        },
        {
          title: '04. Motor de recomendaciones independiente',
          body: 'Las recomendaciones educativas se generan por separado del cálculo estadístico.',
        },
      ],
    },
    premium: {
      eyebrow: 'Mejora Opcional',
      title: 'Acceso vitalicio por $1.99 pago único.',
      subtitle:
        'La evaluación principal de 25 preguntas y el simulador permanecen gratuitos sin cuenta.',
      priceLabel: '$1.99',
      priceNote: 'Pago único · Sin suscripción · Verificado en servidor',
      includedHeading: 'Incluido en Premium vitalicio',
      features: [
        {
          title: 'Historial guardado',
          description: 'Guarda evaluaciones junto con la versión exacta del modelo estadístico.',
        },
        {
          title: 'Comparación histórica',
          description: 'Observa cambios entre evaluaciones pasadas y actuales.',
        },
        {
          title: 'Hoja de ruta priorizada',
          description: 'Pasos ordenados por relevancia y modificabilidad.',
        },
        {
          title: 'Asistente de longevidad IA',
          description: 'Consultas educativas protegidas en servidor y sin diagnósticos médicos.',
        },
      ],
      securityNoteTitle: 'Seguridad verificada en servidor',
      securityNoteBody:
        'Las compras se verifican únicamente mediante webhooks firmados de Stripe en el servidor.',
      freeComparisonCta: 'Ver base de evaluación gratuita',
    },
    faq: {
      eyebrow: 'Preguntas Frecuentes',
      title: 'Respuestas claras sobre alcance, privacidad y método.',
      subtitle: 'Información esencial antes de iniciar la evaluación.',
      items: [
        {
          question: '¿Left to Live realiza diagnósticos médicos?',
          answer:
            'No. Es una herramienta educativa basada en estadística poblacional y no sustituye la atención médica.',
        },
        {
          question: '¿Necesito crear una cuenta?',
          answer:
            'No. Las 25 preguntas, resultados gratuitos y el simulador funcionan sin registro.',
        },
        {
          question: '¿Qué ocurre si desconozco mis valores clínicos?',
          answer:
            'Las preguntas opcionales pueden omitirse, lo cual amplía de forma transparente el intervalo de incertidumbre.',
        },
        {
          question: '¿Puedo eliminar mi cuenta y mis datos?',
          answer:
            'Sí. Las cuentas autenticadas cuentan con controles directos de eliminación total.',
        },
      ],
    },
    settings: {
      eyebrow: 'Preferencias y Accesibilidad',
      title: 'Ajusta idioma, tema y legibilidad.',
      subtitle: 'Los cambios se aplican al instante y se guardan localmente en tu navegador.',
      languageTitle: 'Idioma de la interfaz',
      languageDescription: 'Selecciona el idioma para la navegación y contenido.',
      themeTitle: 'Tema visual',
      themeDescription: 'Sincroniza con el sistema o elige modo claro u oscuro.',
      themeOptions: {
        auto: 'Automático (Sistema)',
        light: 'Claro',
        dark: 'Oscuro',
      },
      accessibilityTitle: 'Accesibilidad y movimiento',
      accessibilityDescription: 'Configura el tamaño base del texto y reduce animaciones.',
      textSizeLabel: 'Tamaño de texto',
      textSizes: {
        standard: 'Estándar',
        large: 'Grande (+12.5%)',
        xlarge: 'Muy grande (+25%)',
      },
      motionLabel: 'Animaciones',
      motionOptions: {
        auto: 'Preferencia del sistema',
        reduce: 'Movimiento reducido',
      },
      screenReaderTitle: 'Lectores de pantalla y teclado',
      screenReaderBody:
        'Todos los controles cuentan con foco visible, navegación por teclado y áreas táctiles mínimas de 44px.',
      privacyTitle: 'Privacidad y eliminación de datos',
      privacyBody:
        'Tus preferencias se almacenan únicamente en este dispositivo. Los controles de borrado de cuenta estarán disponibles al habilitar cuentas en fases futuras.',
      resetButton: 'Restablecer preferencias',
      resetConfirmed: 'Preferencias restablecidas.',
    },
    privacy: {
      eyebrow: 'Privacidad',
      title: 'Política de Privacidad',
      updatedLabel: 'Especificación base · Diciembre 2026',
      sections: [
        {
          heading: '1. Minimización de datos',
          body: 'La evaluación gratuita funciona sin registro ni datos personales identificables.',
        },
        {
          heading: '2. Preferencias locales',
          body: 'Idioma, tema y escala tipográfica se guardan únicamente en localStorage.',
        },
        {
          heading: '3. Derecho de eliminación',
          body: 'Los usuarios con cuenta podrán eliminar evaluaciones individuales o su cuenta completa.',
        },
      ],
    },
    terms: {
      eyebrow: 'Aviso Legal',
      title: 'Términos y Condiciones',
      updatedLabel: 'Especificación base · Diciembre 2026',
      sections: [
        {
          heading: '1. Uso exclusivamente informativo',
          body: 'Las estimaciones reflejan promedios poblacionales y no constituyen asesoramiento médico.',
        },
        {
          heading: '2. Sin garantías de longevidad',
          body: 'Ningún modelo estadístico puede predecir con certeza la duración de una vida individual.',
        },
        {
          heading: '3. Acceso Premium',
          body: 'El pago único de $1.99 se verifica exclusivamente en el servidor mediante Stripe.',
        },
      ],
    },
  },
  fr: {
    brandName: 'Left to Live',
    nav: {
      overview: 'Aperçu',
      methodology: 'Méthodologie',
      premium: 'Premium',
      faq: 'FAQ',
      settings: 'Paramètres',
      startAssessment: 'Commencer',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
    },
    footer: {
      tagline: 'Estimation statistique de longévité fondée sur les données avec incertitude transparente.',
      scientificNotice:
        'Left to Live fournit des attentes statistiques à titre éducatif uniquement. Ce n’est ni un diagnostic médical ni une promesse de durée de vie.',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      methodology: 'Méthodologie',
      faq: 'FAQ',
      designSystem: 'Système de design',
      copyright: 'Left to Live',
    },
    home: {
      eyebrow: 'Estimation Statistique de Longévité',
      heroTitle: 'Comprenez votre horizon statistique avec sobriété et rigueur.',
      heroSubtitle:
        'Répondez à un questionnaire structuré de 25 questions pour explorer l’espérance de vie restante à l’échelle populationnelle et son intervalle d’incertitude.',
      primaryCta: 'Commencer',
      secondaryCta: 'Méthodologie',
      trustLine: '25 questions principales · Sans inscription · Intervalles transparents',
      foundationNoticeTitle: 'Aperçu des fondations architecturales',
      foundationNoticeBody:
        'Cette étape met en place le système de design, la navigation, la localisation, l’accessibilité et la documentation modulaire avant le déploiement du moteur interactif.',
      overviewHeading: 'Architecture de l’évaluation',
      overviewLead:
        'Chaque module est isolé par conception afin de garantir auditabilité, confidentialité et séparation stricte entre interface et calcul.',
      pillars: [
        {
          number: '01',
          title: 'Parcours en 25 questions',
          description:
            'Une question par écran, navigation fluide au clavier et au pouce, questions conditionnelles et possibilité d’ignorer les champs optionnels.',
        },
        {
          number: '02',
          title: 'Moteur statistique versionné',
          description:
            'Les réponses sont évaluées par un moteur statistique indépendant et versionné, totalement séparé de l’interface utilisateur.',
        },
        {
          number: '03',
          title: 'Incertitude et confiance',
          description:
            'Chaque estimation s’accompagne d’un intervalle statistique et d’un indicateur de confiance reflétant la complétude des réponses.',
        },
        {
          number: '04',
          title: 'Simulateur de scénarios',
          description:
            'Observez l’impact théorique de changements modifiables sur la projection populationnelle.',
        },
      ],
      freeTierTitle: 'Gratuit et anonyme',
      freeTierSubtitle: 'Sans compte requis ni barrière commerciale.',
      freeTierItems: [
        'Questionnaire complet de 25 questions avec embranchements',
        'Espérance de vie restante et âge statistique attendu',
        'Intervalle d’incertitude et indicateur de confiance',
        'Facteurs principaux et simulateur What-If',
      ],
      premiumTierTitle: 'Premium à vie — 1,99 $ paiement unique',
      premiumTierSubtitle: 'Fonctionnalités optionnelles avec compte, sans abonnement.',
      premiumTierItems: [
        'Sauvegarde chiffrée des évaluations',
        'Comparaisons historiques dans le temps',
        'Feuille de route priorisée d’amélioration',
        'Assistant IA de longévité protégé côté serveur',
      ],
      premiumCta: 'Découvrir Premium',
      integrityHeading: 'Intégrité scientifique avant tout',
      integrityBody:
        'Nous n’inventons ni coefficients de mortalité ni références scientifiques. Chaque version du modèle indique clairement ses sources et son statut de validation.',
      integrityAction: 'Consulter la méthodologie',
    },
    assessment: {
      eyebrow: 'Structure du Questionnaire',
      title: 'Évaluation de Longévité en 25 Questions',
      subtitle:
        'Conçue pour afficher une question à la fois sans inscription. Le moteur interactif arrive en Phase 2.',
      progressLabel: 'Question 0 sur 25 · Base structurelle',
      anonymousBadge: 'Session anonyme · Aucun calcul côté interface',
      statusHeading: 'Statut de la phase actuelle',
      statusBody:
        'Cette vue valide la mise en page adaptative, l’accessibilité et la séparation des modules avant l’intégration des 25 questions.',
      plannedSpecTitle: 'Contrat modulaire prêt pour la Phase 2',
      plannedSpecs: [
        '25 questions principales réparties sur 14 domaines de santé et de mode de vie',
        'Carrousel horizontal avec navigation Précédent / Suivant et option Ignorer',
        'Questions conditionnelles sur la tension, les lipides, la glycémie et le tabagisme',
        'Validation Zod avant transmission au moteur statistique versionné',
      ],
      returnHome: 'Retour à l’accueil',
      readMethodology: 'Voir la méthodologie',
    },
    methodology: {
      eyebrow: 'Méthodologie Scientifique',
      title: 'Modélisation transparente sans fausse précision.',
      subtitle: 'Les tables de mortalité décrivent des moyennes statistiques, jamais un destin individuel.',
      disclosureTitle: 'Divulgation du statut de validation',
      disclosureBody:
        'Les tables officielles américaines de mortalité 2024 (CDC/NCHS, NVSR Vol. 75, No. 5) sont intégrées pour la ligne de base par âge et sexe (HR = 1,00). Les coefficients multivariés liés au mode de vie et les autres pays restent en attente de validation externe, et les données synthétiques sont isolées hors production.',
      sections: [
        {
          title: '01. Séparation interface / calcul',
          body: 'L’interface collecte et valide les réponses sans aucune formule de calcul.',
        },
        {
          title: '02. Tables de référence et ajustements',
          body: 'Les modèles validés s’appuient sur l’âge, le sexe biologique et la région avant d’appliquer des ajustements documentés.',
        },
        {
          title: '03. Intervalles d’incertitude',
          body: 'Chaque résultat inclut une plage d’incertitude et un indice de complétude.',
        },
        {
          title: '04. Moteur de recommandations isolé',
          body: 'Les recommandations éducatives sont produites séparément du moteur statistique.',
        },
      ],
    },
    premium: {
      eyebrow: 'Option Premium',
      title: 'Accès à vie pour 1,99 $ en une seule fois.',
      subtitle: 'L’évaluation gratuite reste accessible sans compte.',
      priceLabel: '$1.99',
      priceNote: 'Paiement unique · Sans abonnement · Vérifié côté serveur',
      includedHeading: 'Inclus dans Premium à vie',
      features: [
        { title: 'Historique sauvegardé', description: 'Conservez vos bilans avec la version exacte du modèle.' },
        { title: 'Comparaisons temporelles', description: 'Comparez l’évolution de vos résultats.' },
        { title: 'Plan d’action priorisé', description: 'Pistes classées selon leur impact potentiel.' },
        { title: 'Assistant IA de longévité', description: 'Échanges éducatifs sécurisés côté serveur.' },
      ],
      securityNoteTitle: 'Sécurité vérifiée côté serveur',
      securityNoteBody: 'Les droits Premium sont vérifiés exclusivement par webhooks Stripe signés.',
      freeComparisonCta: 'Voir l’aperçu du questionnaire',
    },
    faq: {
      eyebrow: 'Questions Fréquentes',
      title: 'Réponses sur la méthode, la confidentialité et les limites.',
      subtitle: 'L’essentiel avant de commencer.',
      items: [
        {
          question: 'Est-ce un avis ou diagnostic médical ?',
          answer: 'Non. Left to Live est un outil éducatif basé sur des statistiques populationnelles.',
        },
        {
          question: 'Dois-je créer un compte ?',
          answer: 'Non. L’évaluation complète et les résultats gratuits sont accessibles sans inscription.',
        },
        {
          question: 'Que faire si je ne connais pas mes mesures cliniques ?',
          answer: 'Les questions cliniques optionnelles peuvent être ignorées en toute transparence.',
        },
        {
          question: 'Puis-je supprimer mon compte et mes données ?',
          answer: 'Oui, la suppression définitive est prévue directement dans les paramètres.',
        },
      ],
    },
    settings: {
      eyebrow: 'Préférences et Accessibilité',
      title: 'Langue, thème et lisibilité.',
      subtitle: 'Vos préférences sont appliquées immédiatement et conservées localement.',
      languageTitle: 'Langue de l’interface',
      languageDescription: 'Sélectionnez la langue affichée.',
      themeTitle: 'Thème d’apparence',
      themeDescription: 'Suivez le système ou choisissez le thème clair ou sombre.',
      themeOptions: {
        auto: 'Automatique (Système)',
        light: 'Clair',
        dark: 'Sombre',
      },
      accessibilityTitle: 'Accessibilité et animations',
      accessibilityDescription: 'Adaptez la taille du texte et réduisez les transitions.',
      textSizeLabel: 'Taille du texte',
      textSizes: {
        standard: 'Standard',
        large: 'Grand (+12,5 %)',
        xlarge: 'Très grand (+25 %)',
      },
      motionLabel: 'Mouvement',
      motionOptions: {
        auto: 'Préférence système',
        reduce: 'Mouvement réduit',
      },
      screenReaderTitle: 'Lecteurs d’écran et clavier',
      screenReaderBody: 'Navigation sémantique, anneaux de focus visibles et zones tactiles de 44px minimum.',
      privacyTitle: 'Contrôles de confidentialité',
      privacyBody: 'Vos réglages restent stockés localement sur cet appareil.',
      resetButton: 'Réinitialiser les préférences',
      resetConfirmed: 'Préférences réinitialisées.',
    },
    privacy: {
      eyebrow: 'Confidentialité',
      title: 'Politique de Confidentialité',
      updatedLabel: 'Spécification de base · Décembre 2026',
      sections: [
        { heading: '1. Minimisation', body: 'L’évaluation gratuite fonctionne sans inscription.' },
        { heading: '2. Préférences locales', body: 'Les réglages d’affichage restent dans localStorage.' },
        { heading: '3. Suppression', body: 'Les comptes futurs incluront la suppression complète en libre-service.' },
      ],
    },
    terms: {
      eyebrow: 'Mentions Légales',
      title: 'Conditions d’Utilisation',
      updatedLabel: 'Spécification de base · Décembre 2026',
      sections: [
        { heading: '1. Usage informatif', body: 'Aucune donnée fournie ne constitue un avis médical.' },
        { heading: '2. Aucune garantie', body: 'Les estimations reflètent des moyennes statistiques avec incertitude.' },
        { heading: '3. Accès Premium', body: 'Paiement unique de 1,99 $ validé côté serveur.' },
      ],
    },
  },
  'zh-CN': {
    brandName: 'Left to Live',
    nav: {
      overview: '概览',
      methodology: '科学方法',
      premium: '高级版',
      faq: '常见问题',
      settings: '设置',
      startAssessment: '开始评估',
      openMenu: '打开导航菜单',
      closeMenu: '关闭导航菜单',
    },
    footer: {
      tagline: '基于循证人口统计的透明化寿命期望评估平台。',
      scientificNotice:
        'Left to Live 仅提供用于教育参考的群体统计期望值，不构成医疗诊断，也不预测或保证个人实际寿命。',
      privacy: '隐私政策',
      terms: '使用条款',
      methodology: '科学方法',
      faq: '常见问题',
      designSystem: '设计系统',
      copyright: 'Left to Live',
    },
    home: {
      eyebrow: '基于人群统计的寿命期望评估',
      heroTitle: '以克制与透明的方式，理解您的统计生命跨度。',
      heroSubtitle:
        '通过冷静、简洁的 25 道问卷，了解基于人群统计的预期剩余寿命、统计不确定性区间以及可改变的生活习惯影响。',
      primaryCta: '开始评估',
      secondaryCta: '阅读科学方法',
      trustLine: '25 道核心问题 · 无需注册账号 · 公开不确定性区间',
      foundationNoticeTitle: '基础架构预览',
      foundationNoticeBody:
        '当前阶段已完成设计系统、响应式导航、多语言、无障碍控制与模块化文档规范。25 题交互问卷与统计计算引擎将在下一阶段接入。',
      overviewHeading: '系统结构与设计原则',
      overviewLead:
        '从问卷采集到版本化统计模型，每个核心模块严格解耦，保障科学可审计性与用户隐私。',
      pillars: [
        {
          number: '01',
          title: '聚焦的 25 题单页流程',
          description:
            '每次仅展示一个问题，支持键盘与拇指触控操作、条件追问以及对未知临床指标的可选跳过。',
        },
        {
          number: '02',
          title: '版本化独立统计引擎',
          description:
            '人口特征与生活习惯由独立且可替换的统计模型计算，界面层不包含任何寿命公式或权重。',
        },
        {
          number: '03',
          title: '不确定性与置信度',
          description:
            '每项结果均同时呈现预期值、统计不确定性区间以及基于回答完整度的置信指示。',
        },
        {
          number: '04',
          title: '假设情境模拟',
          description:
            '探索调整运动量、睡眠规律或戒烟等可改变因素对模型期望值的相对影响。',
        },
      ],
      freeTierTitle: '永久免费且匿名',
      freeTierSubtitle: '无需注册账号，无邮箱门槛。',
      freeTierItems: [
        '完整 25 道核心问题及条件追问',
        '群体统计预期剩余寿命与预期年龄',
        '明确的统计不确定性区间与置信度指示',
        '主要影响因素解析与 What-If 模拟器',
      ],
      premiumTierTitle: '终身高级版 — 一次性 $1.99',
      premiumTierSubtitle: '可选账号增值服务，单次买断，无订阅。',
      premiumTierItems: [
        '加密保存历次问卷评估快照',
        '跨时间维度的历史评估对比',
        '循证优先级寿命改善路线图',
        '服务端保护的 AI 长寿助手与进度追踪',
      ],
      premiumCta: '了解高级版详情',
      integrityHeading: '恪守科学诚实原则',
      integrityBody:
        '我们绝不杜撰死亡率系数、虚假研究引用或预测准确率。每个模型版本均明确披露数据来源、局限性与验证状态。',
      integrityAction: '查看方法论与声明',
    },
    assessment: {
      eyebrow: '评估工作区框架',
      title: '25 题寿命期望评估',
      subtitle: '支持无需注册、单题渐进式交互。完整 25 题交互引擎将在第 2 阶段上线。',
      progressLabel: '第 0 / 25 题 · 基础框架',
      anonymousBadge: '匿名会话 · 浏览器界面不执行任何统计计算',
      statusHeading: '当前阶段状态',
      statusBody:
        '按照分阶段构建计划，当前页面用于验证移动端触控热区、无障碍焦点顺序及前后端模块边界。',
      plannedSpecTitle: '已确认的下一阶段模块契约',
      plannedSpecs: [
        '覆盖 14 个健康、行为与人口领域的 25 道核心问题',
        '水平滑动单题视图，提供上一步 / 下一步与可选跳过',
        '针对血压、血脂、血糖、吸烟史与慢病史的条件追问',
        '提交至版本化统计引擎前执行严格 Zod 校验',
      ],
      returnHome: '返回概览',
      readMethodology: '查看科学方法',
    },
    methodology: {
      eyebrow: '科学方法论',
      title: '拒绝虚假精确的透明建模。',
      subtitle: '人口生命表反映的是群体统计期望，而非个人命运预测。',
      disclosureTitle: '验证状态披露',
      disclosureBody:
        '美国 2024 年官方完全生命表（CDC/NCHS，NVSR 第 75 卷第 5 期）已接入，用于计算按年龄与性别划分的未调整基准（HR = 1.00）。多变量生活方式风险系数及其他国家数据仍在等待外部同行评审验证，所有合成测试数据严格隔离于生产环境之外。',
      sections: [
        {
          title: '01. 界面与计算引擎严格分离',
          body: '问卷界面仅负责收集并校验输入，不携带任何计算权重。',
        },
        {
          title: '02. 人群基线与风险调整',
          body: '经验证的发布版本基于年龄、性别与地区生命表基线，并结合循证可改变因素进行调整。',
        },
        {
          title: '03. 统计不确定性区间',
          body: '所有结果均附带不确定性上下界与输入完整度指示。',
        },
        {
          title: '04. 独立建议引擎',
          body: '非诊断性健康改善建议由独立模块生成，不干扰统计计算核心。',
        },
      ],
    },
    premium: {
      eyebrow: '可选升级',
      title: '一次性 $1.99 终身访问。',
      subtitle: '核心 25 题评估与基础结果永久免费且无需登录。',
      priceLabel: '$1.99',
      priceNote: '单次付费 · 无自动续费 · 服务端权限校验',
      includedHeading: '终身高级版包含内容',
      features: [
        { title: '历史记录保存', description: '随模型版本一同保存历次评估快照。' },
        { title: '历史变化对比', description: '对比不同时期生活习惯调整带来的模型变化。' },
        { title: '优先级改善路线图', description: '按可改变性与潜在影响排序的行动参考。' },
        { title: 'AI 长寿助手', description: '通过隐私最小化的服务端代理获取科普解答。' },
      ],
      securityNoteTitle: '零信任支付与账号安全',
      securityNoteBody: '高级版权限仅通过服务端 Stripe Webhook 签名验证并写入 PostgreSQL。',
      freeComparisonCta: '查看免费评估框架',
    },
    faq: {
      eyebrow: '常见问题',
      title: '关于科学性、隐私与使用范围的说明。',
      subtitle: '开始评估前您需要了解的信息。',
      items: [
        {
          question: 'Left to Live 是否属于医疗诊断工具？',
          answer: '不是。本平台仅提供教育参考性质的人群统计估算，不能替代医生诊疗。',
        },
        {
          question: '必须注册账号才能查看结果吗？',
          answer: '不需要。所有 25 题评估与基础结果均无需登录即可使用。',
        },
        {
          question: '如果我不知道自己的血压或血脂数值怎么办？',
          answer: '相关临床指标问题均为选填，可直接跳过；系统会如实扩大不确定性区间。',
        },
        {
          question: '我可以删除账号和历史评估记录吗？',
          answer: '可以。账号启用后，您可在设置中随时删除单条记录或永久注销账号。',
        },
      ],
    },
    settings: {
      eyebrow: '偏好与无障碍设置',
      title: '自定义语言、主题与阅读体验。',
      subtitle: '所有设置即时生效，并仅保存在您的本地浏览器中。',
      languageTitle: '界面语言',
      languageDescription: '选择应用导航与内容显示语言。',
      themeTitle: '外观主题',
      themeDescription: '自动跟随系统或手动锁定浅色 / 深色模式。',
      themeOptions: {
        auto: '跟随系统',
        light: '浅色模式',
        dark: '深色模式',
      },
      accessibilityTitle: '无障碍与动效',
      accessibilityDescription: '调整基础字号与界面过渡动画。',
      textSizeLabel: '文字大小',
      textSizes: {
        standard: '标准',
        large: '较大 (+12.5%)',
        xlarge: '超大 (+25%)',
      },
      motionLabel: '界面动效',
      motionOptions: {
        auto: '跟随系统设置',
        reduce: '减弱动态效果',
      },
      screenReaderTitle: '读屏器与键盘支持',
      screenReaderBody: '支持语义化地标、清晰键盘焦点框以及移动端 44px 最小触控热区。',
      privacyTitle: '隐私与数据控制',
      privacyBody: '您的显示偏好仅保存在本设备本地，未连接任何远程追踪。',
      resetButton: '恢复默认设置',
      resetConfirmed: '已恢复为默认设置。',
    },
    privacy: {
      eyebrow: '隐私与数据保护',
      title: '隐私政策',
      updatedLabel: '基础规范 · 2026年12月',
      sections: [
        { heading: '1. 数据最小化', body: '免费 25 题评估无需注册或提供个人身份信息。' },
        { heading: '2. 本地存储', body: '语言、主题与字号偏好仅保存在浏览器 localStorage 中。' },
        { heading: '3. 删除权', body: '未来启用账号后，用户可随时彻底删除全部个人记录。' },
      ],
    },
    terms: {
      eyebrow: '法律声明',
      title: '使用条款',
      updatedLabel: '基础规范 · 2026年12月',
      sections: [
        { heading: '1. 仅限参考', body: '平台内容不构成任何临床医疗建议或诊断。' },
        { heading: '2. 不作寿命保证', body: '统计期望值仅反映群体趋势，存在显著个体差异。' },
        { heading: '3. 付费权益', body: '$1.99 终身高级版以服务端 Stripe 校验为准。' },
      ],
    },
  },
  ru: {
    brandName: 'Left to Live',
    nav: {
      overview: 'Обзор',
      methodology: 'Методология',
      premium: 'Премиум',
      faq: 'Вопросы',
      settings: 'Настройки',
      startAssessment: 'Начать оценку',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
    },
    footer: {
      tagline: 'Популяционная оценка продолжительности жизни с прозрачной неопределённостью.',
      scientificNotice:
        'Left to Live предоставляет статистические ожидания исключительно в образовательных целях. Сервис не ставит диагнозов и не гарантирует длительность жизни.',
      privacy: 'Конфиденциальность',
      terms: 'Условия',
      methodology: 'Методология',
      faq: 'Вопросы',
      designSystem: 'Дизайн-система',
      copyright: 'Left to Live',
    },
    home: {
      eyebrow: 'Популяционная оценка долголетия',
      heroTitle: 'Понимайте свой статистический горизонт ясно и без лишнего шума.',
      heroSubtitle:
        'Пройдите спокойную анкету из 25 вопросов, чтобы изучить популяционную ожидаемую продолжительность жизни, интервал неопределённости и влияние образа жизни.',
      primaryCta: 'Начать оценку',
      secondaryCta: 'Методология',
      trustLine: '25 основных вопросов · Без регистрации · Прозрачные интервалы',
      foundationNoticeTitle: 'Предпросмотр архитектурного фундамента',
      foundationNoticeBody:
        'На этом этапе созданы дизайн-система, навигация, локализация, настройки доступности и проектная документация. Интерактивный опросник и расчётный движок будут добавлены на следующем этапе.',
      overviewHeading: 'Архитектура платформы',
      overviewLead:
        'Каждый модуль строго изолирован — от сбора ответов до версионированной статистической модели — для прозрачности и защиты данных.',
      pillars: [
        {
          number: '01',
          title: '25 последовательных вопросов',
          description:
            'Один вопрос на экране, удобное управление с мобильных устройств и клавиатуры, условные уточнения и пропуск необязательных полей.',
        },
        {
          number: '02',
          title: 'Версионированный расчётный модуль',
          description:
            'Статистические расчёты выполняются в независимом заменяемом модуле и никогда не размещаются в коде интерфейса.',
        },
        {
          number: '03',
          title: 'Неопределённость и достоверность',
          description:
            'Помимо ожидаемого значения отображается статистический интервал неопределённости и индикатор полноты данных.',
        },
        {
          number: '04',
          title: 'Симулятор сценариев',
          description:
            'Проверьте, как изменение физической активности, сна или отказ от курения влияют на модельное ожидание.',
        },
      ],
      freeTierTitle: 'Бесплатно и анонимно',
      freeTierSubtitle: 'Без регистрации и скрытых условий.',
      freeTierItems: [
        'Полная анкета из 25 вопросов с условными уточнениями',
        'Ожидаемая оставшаяся продолжительность жизни и возраст',
        'Интервал неопределённости и индикатор уверенности',
        'Разбор ключевых факторов и симулятор «Что если»',
      ],
      premiumTierTitle: 'Пожизненный Премиум — $1.99 разово',
      premiumTierSubtitle: 'Дополнительные возможности аккаунта за один платёж.',
      premiumTierItems: [
        'Сохранение результатов в зашифрованном аккаунте',
        'Сравнение динамики между прошлыми оценками',
        'Приоритизированный план улучшения образа жизни',
        'Серверный ИИ-ассистент по долголетию и трекинг прогресса',
      ],
      premiumCta: 'Подробнее о Премиуме',
      integrityHeading: 'Принцип научной честности',
      integrityBody:
        'Мы не выдумываем коэффициенты смертности, ссылки на исследования или показатели точности. Каждая версия модели открыто раскрывает источники и статус валидации.',
      integrityAction: 'Изучить методологию',
    },
    assessment: {
      eyebrow: 'Каркас оценки',
      title: 'Анкета долголетия из 25 вопросов',
      subtitle:
        'Проектируется для прохождения по одному вопросу на экране без регистрации. Интерактивный модуль появится на Этапе 2.',
      progressLabel: 'Вопрос 0 из 25 · Базовый каркас',
      anonymousBadge: 'Анонимная сессия · Без расчётов в интерфейсе',
      statusHeading: 'Статус текущего этапа',
      statusBody:
        'На первом этапе проверяется адаптивность мобильного интерфейса, доступность и разделение модулей до подключения анкеты из 25 вопросов.',
      plannedSpecTitle: 'Контракт модуля для следующего этапа',
      plannedSpecs: [
        '25 основных вопросов по 14 демографическим, клиническим и поведенческим направлениям',
        'Горизонтальный переход между вопросами с кнопками Назад / Далее и Пропустить',
        'Условные уточнения по давлению, липидам, глюкозе, курению и анамнезу',
        'Строгая валидация Zod перед передачей данных в статистический модуль',
      ],
      returnHome: 'На главную',
      readMethodology: 'Открыть методологию',
    },
    methodology: {
      eyebrow: 'Научная методология',
      title: 'Прозрачное моделирование без ложной точности.',
      subtitle: 'Таблицы дожития отражают статистические средние, а не индивидуальный прогноз.',
      disclosureTitle: 'Раскрытие статуса валидации',
      disclosureBody:
        'Официальные таблицы дожития США за 2024 год (CDC/NCHS, NVSR Vol. 75, No. 5) подключены для расчёта базовых кривых по возрасту и полу (HR = 1.00). Многофакторные коэффициенты образа жизни и таблицы других стран ожидают внешней валидации, а синтетические данные строго изолированы от продакшена.',
      sections: [
        {
          title: '01. Разделение интерфейса и вычислений',
          body: 'Интерфейс анкеты только проверяет формат ответов и не содержит статистических формул.',
        },
        {
          title: '02. Базовые таблицы и поправки',
          body: 'Валидированные версии опираются на возраст, пол и регион с документированными поправками факторов образа жизни.',
        },
        {
          title: '03. Интервалы неопределённости',
          body: 'Каждая оценка сопровождается диапазоном неопределённости и индикатором полноты ответов.',
        },
        {
          title: '04. Независимый модуль рекомендаций',
          body: 'Образовательные рекомендации формируются отдельно от статистического расчёта.',
        },
      ],
    },
    premium: {
      eyebrow: 'Дополнительный доступ',
      title: 'Пожизненный доступ за $1.99 разово.',
      subtitle: 'Базовая оценка из 25 вопросов всегда остаётся бесплатной и анонимной.',
      priceLabel: '$1.99',
      priceNote: 'Разовый платёж · Без подписки · Серверная проверка',
      includedHeading: 'Включено в Премиум',
      features: [
        { title: 'История оценок', description: 'Сохраняйте снимки анкет вместе с версией модели.' },
        { title: 'Исторические сравнения', description: 'Отслеживайте изменения показателей со временем.' },
        { title: 'План действий', description: 'Приоритизированные шаги на основе модифицируемых факторов.' },
        { title: 'ИИ-ассистент', description: 'Серверный ассистент с защитой приватности и без диагнозов.' },
      ],
      securityNoteTitle: 'Серверная проверка платежей',
      securityNoteBody: 'Доступ подтверждается исключительно через подписанные вебхуки Stripe на сервере.',
      freeComparisonCta: 'Открыть каркас анкеты',
    },
    faq: {
      eyebrow: 'Частые вопросы',
      title: 'Ответы о научности, приватности и ограничениях.',
      subtitle: 'Основная информация перед началом оценки.',
      items: [
        {
          question: 'Является ли Left to Live медицинским сервисом?',
          answer: 'Нет. Это образовательный статистический калькулятор, не заменяющий врача.',
        },
        {
          question: 'Нужно ли регистрироваться?',
          answer: 'Нет. Все 25 вопросов и базовые результаты доступны без аккаунта.',
        },
        {
          question: 'Что если я не знаю показатели давления или холестерина?',
          answer: 'Необязательные клинические вопросы можно пропустить.',
        },
        {
          question: 'Можно ли удалить аккаунт и данные?',
          answer: 'Да, полное удаление аккаунта предусмотрено в настройках.',
        },
      ],
    },
    settings: {
      eyebrow: 'Настройки и доступность',
      title: 'Язык, тема и параметры чтения.',
      subtitle: 'Изменения применяются мгновенно и сохраняются локально в браузере.',
      languageTitle: 'Язык интерфейса',
      languageDescription: 'Выберите основной язык интерфейса.',
      themeTitle: 'Тема оформления',
      themeDescription: 'Автоматически по системе или выбор светлой / тёмной темы.',
      themeOptions: {
        auto: 'Авто (Системная)',
        light: 'Светлая',
        dark: 'Тёмная',
      },
      accessibilityTitle: 'Доступность и анимация',
      accessibilityDescription: 'Настройте размер шрифта и снижение анимаций.',
      textSizeLabel: 'Размер текста',
      textSizes: {
        standard: 'Стандартный',
        large: 'Крупный (+12.5%)',
        xlarge: 'Очень крупный (+25%)',
      },
      motionLabel: 'Анимации интерфейса',
      motionOptions: {
        auto: 'Как в системе',
        reduce: 'Уменьшить движение',
      },
      screenReaderTitle: 'Поддержка скринридеров и клавиатуры',
      screenReaderBody: 'Семантическая разметка, видимый фокус с клавиатуры и сенсорные цели от 44px.',
      privacyTitle: 'Приватность и управление данными',
      privacyBody: 'Настройки хранятся только на этом устройстве.',
      resetButton: 'Сбросить настройки',
      resetConfirmed: 'Настройки сброшены.',
    },
    privacy: {
      eyebrow: 'Конфиденциальность',
      title: 'Политика конфиденциальности',
      updatedLabel: 'Базовая спецификация · Декабрь 2026',
      sections: [
        { heading: '1. Минимизация данных', body: 'Бесплатная оценка работает без регистрации.' },
        { heading: '2. Локальные настройки', body: 'Параметры отображения сохраняются только в localStorage.' },
        { heading: '3. Право на удаление', body: 'Пользователи аккаунтов смогут полностью удалить свои данные.' },
      ],
    },
    terms: {
      eyebrow: 'Правовая информация',
      title: 'Условия использования',
      updatedLabel: 'Базовая спецификация · Декабрь 2026',
      sections: [
        { heading: '1. Информационный характер', body: 'Материалы сервиса не являются медицинской консультацией.' },
        { heading: '2. Отсутствие гарантий', body: 'Статистические ожидания отражают средние по выборке.' },
        { heading: '3. Премиум-доступ', body: 'Разовый платёж $1.99 проверяется на стороне сервера.' },
      ],
    },
  },
};
