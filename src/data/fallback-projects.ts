import type { ProfileSettings, Project } from '@/types/portfolio';

const MEDIA_BASE =
  'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects';

/**
 * Datos de respaldo estáticos para garantizar resiliencia total del portafolio
 * cuando Supabase esté pausado, sin variables de entorno o fuera de línea.
 */
export const FALLBACK_PROFILE: ProfileSettings = {
  key: 'main',
  full_name: 'Richard Alfaro Manzano',
  headline_es: 'Full Stack Developer | BI Analyst',
  headline_en: 'Full Stack Developer | BI Analyst',
  bio_es:
    'Estudiante de Ingeniería de Sistemas y Desarrollador Full Stack con experiencia en Business Intelligence, automatización de procesos, ERP/POS e integración de sistemas.',
  bio_en:
    'Systems Engineering student and Full Stack Developer experienced in Business Intelligence, process automation, ERP/POS, and systems integration.',
  location: 'Lima, Perú',
  email: 'richardalfaromanzano@gmail.com',
  phone: '+51 907 910 829',
  github_url: 'https://github.com/Richard-stack17',
  linkedin_url: 'https://www.linkedin.com/in/richard-ailton-alfaro-manzano-194446357/',
  cv_url: null,
  available_for_work: true,
  published: true,
};

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 'fallback-infabeman-erp',
    slug: 'infabeman-erp',
    title_es: 'INFABEMAN ERP — Cliente real en producción',
    title_en: 'INFABEMAN ERP — Production Client',
    summary_es:
      'Cliente real (Infabeman S.A. · infabeman.com): ERP de minería y flota en producción con CRM B2B, motor OCR (Gemini 2.5), SUNAT y SIRE.',
    summary_en:
      'Real production client (Infabeman S.A. · infabeman.com): live mining & fleet ERP featuring B2B CRM, Gemini 2.5 OCR, SUNAT e-invoicing, and SIRE.',
    description_es:
      'Sistema integral desarrollado para un cliente real en operación (Infabeman S.A. · web pública infabeman.com) bajo acuerdo de confidencialidad (NDA). Integra Panel Principal de KPIs y flota, CRM Kanban con atribución UTM/ROI, OCR documental con IA, cotizaciones, órdenes de compra, mantenimiento vehicular, facturación electrónica SUNAT y conciliación SIRE. Por privacidad, los montos del panel real están censurados y las vistas del CRM usan empresas ficticias.',
    description_en:
      'End-to-end ERP built for a real live client (Infabeman S.A. · public site infabeman.com) under NDA. Integrates executive KPI & fleet operations dashboard, B2B Kanban CRM with UTM/ROI tracking, AI document OCR, quotes, purchase orders, fleet maintenance, SUNAT electronic invoicing, and SIRE reconciliation. For confidentiality, live dashboard figures are blurred and CRM screenshots use synthetic companies.',
    architecture_highlights_es: [
      'Cliente real en producción (Infabeman S.A. · infabeman.com) bajo NDA',
      'CRM B2B Kanban, lista filtrable y campañas UTM con cálculo de ROI',
      'Motor OCR integrado con Gemini 2.5 y facturación electrónica SUNAT (UBL/CDR) + SIRE',
      'Arquitectura modular Next.js 16 + Supabase PostgreSQL con RBAC y RLS',
    ],
    architecture_highlights_en: [
      'Real production client deployment (Infabeman S.A. · infabeman.com) under NDA',
      'B2B Kanban CRM, filterable table, and UTM campaign ROI tracking',
      'Integrated Gemini 2.5 OCR engine plus SUNAT electronic invoicing (UBL/CDR) and SIRE',
      'Modular Next.js 16 + Supabase PostgreSQL architecture with RBAC and RLS',
    ],
    tech_stack: [
      'Next.js 16',
      'TypeScript',
      'Supabase',
      'PostgreSQL RLS',
      'Gemini 2.5 OCR',
      'SUNAT UBL / SIRE',
      'Tailwind CSS',
    ],
    category: 'ERP / FinTech',
    visibility_type: 'private_case_study',
    demo_url: null,
    repo_url: null,
    cover_image_url: `${MEDIA_BASE}/infabeman-erp/crm-kanban.png`,
    gallery_urls: [
      `${MEDIA_BASE}/infabeman-erp/crm-kanban.png`,
      `${MEDIA_BASE}/infabeman-erp/landing.jpg`,
      `${MEDIA_BASE}/infabeman-erp/login.jpg`,
      `${MEDIA_BASE}/infabeman-erp/panel-principal-nda.jpg`,
      `${MEDIA_BASE}/infabeman-erp/crm-lista.png`,
      `${MEDIA_BASE}/infabeman-erp/crm-campanas.png`,
    ],
    featured: true,
    display_order: 1,
    published: true,
  },
  {
    id: 'fallback-loomflow-erp',
    slug: 'loomflow-erp',
    title_es: 'LoomFlow ERP',
    title_en: 'LoomFlow ERP',
    summary_es:
      'SaaS ERP/POS textil multi-sucursal white-label con operación offline-first, simulador SUNAT/SIRE y preview térmico 80mm.',
    summary_en:
      'White-label multi-branch textile SaaS ERP/POS with offline-first workflows, SUNAT/SIRE tax simulator, and 80mm thermal receipt preview.',
    description_es:
      'Monorepo Turborepo + pnpm (web y Android con Capacitor) enfocado en operaciones textiles. Incorpora motor de marca blanca dinámico (company_settings), inventario con Kardex y alertas de stock mínimo, facturación electrónica UBL 2.1 con simulador tributario IGV/Renta (MYPE/RER/General), vista previa fiel de tickets térmicos de 58mm/80mm y sandbox local seguro 100% solo lectura.',
    description_en:
      'Turborepo + pnpm monorepo (web and Capacitor Android) tailored for textile retail. Includes a dynamic white-label branding engine, Kardex inventory with low-stock alerts, UBL 2.1 e-invoicing with a monthly IGV/income tax simulator, live 58mm/80mm thermal voucher preview, and a safe client-side read-only sandbox.',
    architecture_highlights_es: [
      'Monorepo Turborepo + pnpm con Design System compartido (@loomflow/ui) y motor white-label',
      'Inventario textil con atributos de composición/color, Kardex cronológico y alertas de stock',
      'Simulador tributario SUNAT (IGV Ventas − Crédito Fiscal = IGV Neto) y comprobantes UBL 2.1',
      'Offline-first con Dexie (IndexedDB), vista previa térmica 80mm y soporte Capacitor Android',
    ],
    architecture_highlights_en: [
      'Turborepo + pnpm monorepo with shared design system (@loomflow/ui) and white-label engine',
      'Textile inventory with composition/color swatches, chronological Kardex, and low-stock alerts',
      'SUNAT monthly tax simulator (Sales IGV minus Tax Credit) and UBL 2.1 preview',
      'Offline-first Dexie (IndexedDB), 80mm thermal voucher preview, and Capacitor Android',
    ],
    tech_stack: [
      'Turborepo',
      'pnpm',
      'Next.js 16',
      'Supabase RLS',
      'Dexie',
      'Capacitor',
      'Tailwind CSS v4',
    ],
    category: 'ERP / POS',
    visibility_type: 'public_demo',
    demo_url: 'https://loomflow-erp-demo.vercel.app',
    repo_url: 'https://github.com/Richard-stack17/loomflow-erp-demo',
    cover_image_url: `${MEDIA_BASE}/loomflow-erp/dashboard.jpg`,
    gallery_urls: [
      `${MEDIA_BASE}/loomflow-erp/dashboard.jpg`,
      `${MEDIA_BASE}/loomflow-erp/sire.jpg`,
      `${MEDIA_BASE}/loomflow-erp/facturacion.jpg`,
      `${MEDIA_BASE}/loomflow-erp/inventario.jpg`,
      `${MEDIA_BASE}/loomflow-erp/marca.jpg`,
      `${MEDIA_BASE}/loomflow-erp/home.jpg`,
    ],
    featured: true,
    display_order: 2,
    published: true,
  },
  {
    id: 'fallback-asistencia-qr',
    slug: 'sistema-asistencia-qr-docentes',
    title_es: 'Sistema de Asistencia QR (Docentes)',
    title_en: 'QR Attendance System (Teachers)',
    summary_es:
      'Control de asistencia docente por QR en tiempo real con Laravel 12, PostgreSQL (Supabase), RLS y reportes DomPDF.',
    summary_en:
      'Real-time teacher QR attendance system built with Laravel 12, PostgreSQL (Supabase), RLS, and DomPDF reports.',
    description_es:
      'Plataforma institucional en modo demo solo lectura que automatiza el registro docente mediante escaneo QR en Base64. Incorpora control de acceso por roles (Director / Auxiliar), flujo de justificaciones con prioridad operativa y paginación, dashboards comparativos Pre-Test vs. Post-Test, exportación PDF/Excel sin Chromium y despliegue serverless en contenedor FrankenPHP 8.4.',
    description_en:
      'Read-only interactive demo automating teacher attendance via Base64 QR codes. Features role-based access (Director / Assistant), priority-ordered excuse workflows with pagination, Pre-Test vs. Post-Test KPI dashboards, Chromium-free PDF/Excel exports, and serverless FrankenPHP 8.4 container deployment.',
    architecture_highlights_es: [
      'Generación y escaneo QR en memoria (Base64) sin depender de disco local ni symlinks',
      'Arquitectura Laravel 12 sobre PostgreSQL Supabase con RLS activo en 21/21 tablas',
      'Middleware global de solo lectura, rate limiting y cookies CSRF endurecidas en Vercel',
      'Reportes PDF ligeros con DomPDF dentro de contenedor Docker/FrankenPHP 8.4',
    ],
    architecture_highlights_en: [
      'In-memory Base64 QR generation and scanning with zero local disk or symlink dependency',
      'Laravel 12 on Supabase PostgreSQL with RLS enforced across 21/21 tables',
      'Global read-only demo middleware, rate limiting, and hardened CSRF cookies on Vercel',
      'Lightweight DomPDF reporting running inside Docker/FrankenPHP 8.4',
    ],
    tech_stack: [
      'Laravel 12',
      'PHP',
      'PostgreSQL',
      'Supabase RLS',
      'DomPDF',
      'FrankenPHP 8.4',
      'Docker',
      'Tailwind CSS v4',
    ],
    category: 'EdTech / Full Stack',
    visibility_type: 'public_demo',
    demo_url: 'https://asistencia-docentes-qr-demo.vercel.app',
    repo_url: 'https://github.com/Richard-stack17/asistencia-docentes-qr-demo',
    cover_image_url: `${MEDIA_BASE}/sistema-asistencia-qr-docentes/dashboard-tesis.jpg`,
    gallery_urls: [
      `${MEDIA_BASE}/sistema-asistencia-qr-docentes/dashboard-tesis.jpg`,
      `${MEDIA_BASE}/sistema-asistencia-qr-docentes/resumen.jpg`,
      `${MEDIA_BASE}/sistema-asistencia-qr-docentes/justificaciones.jpg`,
      `${MEDIA_BASE}/sistema-asistencia-qr-docentes/asistencias.jpg`,
      `${MEDIA_BASE}/sistema-asistencia-qr-docentes/landing.jpg`,
      `${MEDIA_BASE}/sistema-asistencia-qr-docentes/escaner.jpg`,
    ],
    featured: true,
    display_order: 3,
    published: true,
  },
  {
    id: 'fallback-goldtex-web',
    slug: 'goldtex-web',
    title_es: 'GOLDTEX — Showroom 3D & Web Editorial',
    title_en: 'GOLDTEX — 3D Showroom & Editorial Web',
    summary_es:
      'Experiencia web editorial y showroom 3D interactivo para marca textil de Gamarra con Next.js 16, Spline, Three.js y GSAP.',
    summary_en:
      'Editorial web experience and interactive 3D showroom for a textile brand in Lima built with Next.js 16, Spline, Three.js, and GSAP.',
    description_es:
      'Sitio corporativo inmersivo para GOLDTEX ("La Decisión Segura", Gamarra, Lima). Combina escenas 3D interactivas en tiempo real (Spline / Three.js) con narrativa editorial scroll-driven usando GSAP, Lenis smooth scroll, Swiper y Framer Motion para presentar colecciones de telas, identidad de marca y asesoría comercial.',
    description_en:
      'Immersive brand experience for GOLDTEX (Gamarra, Lima). Combines real-time interactive 3D scenes (Spline / Three.js) with scroll-driven editorial storytelling using GSAP, Lenis smooth scroll, Swiper, and Framer Motion to showcase textile collections and technical advisory.',
    architecture_highlights_es: [
      'Showroom 3D interactivo 360° integrado con Spline Runtime y Three.js',
      'Coreografía de animaciones fluidas con GSAP, SplitType, Lenis y Framer Motion',
      'Arquitectura Next.js 16 + React 19 + TypeScript y Tailwind CSS v4',
      'Identidad visual editorial en verde esmeralda y dorado con foco en conversión',
    ],
    architecture_highlights_en: [
      'Interactive 360° 3D showroom powered by Spline Runtime and Three.js',
      'Smooth scroll-driven animation choreography with GSAP, SplitType, Lenis, and Framer Motion',
      'Next.js 16 + React 19 + TypeScript and Tailwind CSS v4 architecture',
      'Emerald and gold editorial art direction focused on brand storytelling',
    ],
    tech_stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Spline 3D',
      'Three.js',
      'GSAP',
      'Lenis',
      'Framer Motion',
      'Tailwind CSS v4',
    ],
    category: 'Creative Web / 3D',
    visibility_type: 'public_demo',
    demo_url: 'https://goldtex-web.vercel.app',
    repo_url: 'https://github.com/Richard-stack17/goldtex-web',
    cover_image_url: `${MEDIA_BASE}/goldtex-web/showroom.jpg`,
    gallery_urls: [
      `${MEDIA_BASE}/goldtex-web/showroom.jpg`,
      `${MEDIA_BASE}/goldtex-web/editorial.jpg`,
      `${MEDIA_BASE}/goldtex-web/hero-3d.jpg`,
    ],
    featured: true,
    display_order: 4,
    published: true,
  },
  {
    id: 'fallback-impulso-knowledge-base',
    slug: 'impulso-knowledge-base',
    title_es: 'IMPULSO — Segunda Memoria y Aprendizaje TI',
    title_en: 'IMPULSO — Personal Learning & Knowledge PWA',
    summary_es:
      'Plataforma multiplataforma (Web PWA + Android Kotlin) de gestión del conocimiento TI, captura rápida, simulador de incidentes y calendario .ics.',
    summary_en:
      'Cross-platform (Web PWA + Kotlin Android) IT knowledge system with quick capture, incident simulator, skill matrix, and .ics study calendar.',
    description_es:
      'Sistema personal de aprendizaje y crecimiento profesional disponible como Web PWA con modo demo local interactivo (Next.js 16 + Supabase) y app Android nativa (Kotlin + Jetpack Compose + Firestore). Permite capturar enlaces y notas por voz con clasificación automática, administrar una biblioteca por plataforma/estado, autoevaluar 16 competencias (niveles 0–5), practicar con un entrenador de situaciones reales de soporte/desarrollo y auto-agendar bloques exportables a Google Calendar (.ics).',
    description_en:
      'Personal learning and career growth system built as a Web PWA with an interactive local demo mode (Next.js 16 + Supabase) and a native Android app (Kotlin + Jetpack Compose + Firestore). Features instant link/voice capture with auto-classification, filterable knowledge library, 16-skill self-assessment matrix (levels 0–5), real-world IT incident simulator, and weekly auto-scheduled .ics study blocks.',
    architecture_highlights_es: [
      'Captura rápida de links (YouTube, GitHub, LinkedIn, docs) y dictado por voz con clasificación automática',
      'Entrenador interactivo de 8 situaciones reales de soporte TI y desarrollo con puntuación',
      'Matriz de 16 competencias y rutas A–F con calendario de estudio auto-agendable (.ics)',
      'Arquitectura multiplataforma: Web PWA (Next.js 16 + Supabase) y Android nativo (Kotlin + Compose)',
    ],
    architecture_highlights_en: [
      'Quick link capture (YouTube, GitHub, LinkedIn, docs) and voice notes with auto-classification',
      'Interactive trainer featuring 8 scored real-world IT support and development scenarios',
      '16-skill competency matrix and A–F learning tracks with .ics study block auto-scheduling',
      'Cross-platform architecture: Web PWA (Next.js 16 + Supabase) and native Android (Kotlin + Compose)',
    ],
    tech_stack: [
      'Next.js 16 PWA',
      'React 19',
      'TypeScript',
      'Supabase',
      'Kotlin',
      'Jetpack Compose',
      'Firebase Firestore',
      'Tailwind CSS v4',
    ],
    category: 'Productivity / EdTech',
    visibility_type: 'public_demo',
    demo_url: 'https://impulso-web-pwa.vercel.app',
    repo_url: null,
    cover_image_url: `${MEDIA_BASE}/impulso-knowledge-base/home.jpg`,
    gallery_urls: [
      `${MEDIA_BASE}/impulso-knowledge-base/home.jpg`,
      `${MEDIA_BASE}/impulso-knowledge-base/library.jpg`,
      `${MEDIA_BASE}/impulso-knowledge-base/trainer.jpg`,
      `${MEDIA_BASE}/impulso-knowledge-base/skills.jpg`,
      `${MEDIA_BASE}/impulso-knowledge-base/calendar.jpg`,
      `${MEDIA_BASE}/impulso-knowledge-base/capture.jpg`,
    ],
    featured: true,
    display_order: 5,
    published: true,
  },
  {
    id: 'fallback-banking-fraud-ai',
    slug: 'banking-fraud-ai',
    title_es: 'Detección de Fraude Bancario con IA',
    title_en: 'Banking Fraud Detection AI',
    summary_es:
      'Motor de riesgo fintech con Python, FastAPI y scikit-learn conectado a un dashboard en Next.js 16 y Docker.',
    summary_en:
      'Fintech risk engine built with Python, FastAPI, and scikit-learn paired with a Next.js 16 frontend and Docker.',
    description_es:
      'Sistema open-source de evaluación antifraude con arquitectura tipo startup fintech. Un microservicio de Machine Learning entrena y sirve un modelo scikit-learn (fraud_model.pkl) vía FastAPI + Pydantic para calcular el risk_score y fraud_flag de cada transacción, consumido por una interfaz moderna en Next.js 16 + React 19.',
    description_en:
      'Open-source anti-fraud scoring platform modeled after fintech architectures. A Python ML microservice trains and serves a scikit-learn model (fraud_model.pkl) via FastAPI + Pydantic to compute a transaction risk_score and fraud_flag, consumed by a Next.js 16 + React 19 web interface.',
    architecture_highlights_es: [
      'Pipeline ML en Python (train_model.py + joblib + NumPy) con inferencia en tiempo real',
      'API REST tipada con FastAPI, Uvicorn y validación estricta de esquemas Pydantic',
      'Frontend moderno desacoplado en Next.js 16, React 19, TypeScript y Tailwind CSS v4',
      'Contenerización modular en Docker y suite básica de pruebas (test_api.py)',
    ],
    architecture_highlights_en: [
      'Python ML pipeline (train_model.py + joblib + NumPy) for real-time inference',
      'Typed REST API built with FastAPI, Uvicorn, and strict Pydantic schema validation',
      'Decoupled web dashboard using Next.js 16, React 19, TypeScript, and Tailwind CSS v4',
      'Modular Docker setup paired with API verification tests (test_api.py)',
    ],
    tech_stack: [
      'Python',
      'FastAPI',
      'scikit-learn',
      'Pydantic',
      'NumPy',
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Docker',
    ],
    category: 'AI / FinTech',
    visibility_type: 'public_demo',
    demo_url: null,
    repo_url: 'https://github.com/Richard-stack17/BANKING_FRAUD',
    cover_image_url: `${MEDIA_BASE}/banking-fraud-ai/architecture.jpg`,
    gallery_urls: [`${MEDIA_BASE}/banking-fraud-ai/architecture.jpg`],
    featured: false,
    display_order: 6,
    published: true,
  },
  {
    id: 'fallback-bi-operativos',
    slug: 'proyecto-bi-indicadores-operativos',
    title_es: 'Proyecto BI de Indicadores Operativos',
    title_en: 'Operational KPIs and Reporting BI Project',
    summary_es:
      'ETL automatizado con Python y dashboards ejecutivos en Power BI conectados a SQL Server.',
    summary_en:
      'Automated Python ETL pipelines and executive Power BI dashboards backed by SQL Server.',
    description_es:
      'Consolidación de grandes volúmenes de datos operativos desde múltiples fuentes para reducir tareas manuales críticas. Capturas mostradas con datos 100% ficticios (Supervisor Demo, Analista Demo) por confidencialidad corporativa.',
    description_en:
      'Consolidated high-volume operational datasets from multiple sources to eliminate critical manual tasks. Screenshots display 100% synthetic labels (Demo Supervisor, Demo Analyst) due to corporate confidentiality.',
    architecture_highlights_es: [
      'Modelado dimensional estrella en SQL Server para consultas analíticas rápidas',
      'Automatización de procesos ETL y reporting con Python y Power Query',
      'Indicadores de cumplimiento, reprogramaciones y tiempos muertos por cuadrilla',
      'Reducción de más de 60% en tiempos de análisis manual',
    ],
    architecture_highlights_en: [
      'Star schema dimensional modeling in SQL Server for fast analytical queries',
      'Automated ETL and reporting pipelines built with Python and Power Query',
      'Compliance, rescheduling, and crew downtime KPI tracking',
      'Reduced manual analysis time by over 60%',
    ],
    tech_stack: ['Power BI', 'DAX', 'SQL Server', 'Python', 'Power Query', 'Excel VBA'],
    category: 'Business Intelligence',
    visibility_type: 'private_case_study',
    demo_url: null,
    repo_url: null,
    cover_image_url: '/img/projects/bi/image.png',
    gallery_urls: ['/img/projects/bi/image.png', '/img/projects/bi/image2.png'],
    featured: false,
    display_order: 7,
    published: true,
  },
  {
    id: 'fallback-ecommerce-moda',
    slug: 'ecommerce-moda-panel-admin',
    title_es: 'C Rose — E-Commerce de Moda & Panel Admin',
    title_en: 'C Rose — Fashion E-Commerce & Admin Panel',
    summary_es:
      'Tienda online de moda con catálogo filtrable y panel administrativo construida con PHP, CodeIgniter 4, MySQL y Tailwind CSS.',
    summary_en:
      'Fashion online store with filterable catalog and admin dashboard built with PHP, CodeIgniter 4, MySQL, and Tailwind CSS.',
    description_es:
      'Plataforma de comercio electrónico orientada a digitalizar ventas, catálogo, ordenamiento por precio/marca y administración de inventario para una marca de moda femenina mediante PHP y CodeIgniter 4.',
    description_en:
      "E-commerce platform digitizing online sales, product catalog, price/brand sorting, and inventory administration for a women's fashion brand powered by PHP and CodeIgniter 4.",
    architecture_highlights_es: [
      'Catálogo web responsivo con filtros de ordenamiento alfabético, marca y precio',
      'Arquitectura MVC en PHP con framework CodeIgniter 4 y base de datos MySQL',
      'Panel administrativo integrado para gestión de prendas, stock y novedades',
      'Interfaz estilizada con Tailwind CSS, HTML5, CSS3 y JavaScript',
    ],
    architecture_highlights_en: [
      'Responsive web catalog with alphabetical, brand, and price sorting filters',
      'MVC architecture powered by PHP, CodeIgniter 4, and MySQL',
      'Integrated admin panel for garments, inventory, and new arrivals',
      'Styled frontend with Tailwind CSS, HTML5, CSS3, and JavaScript',
    ],
    tech_stack: [
      'PHP',
      'CodeIgniter 4',
      'MySQL',
      'Tailwind CSS',
      'JavaScript',
      'HTML5 / CSS3',
    ],
    category: 'E-Commerce',
    visibility_type: 'public_demo',
    demo_url: null,
    repo_url: 'https://github.com/Richard-stack17/Eccomerce-Rose',
    cover_image_url: '/img/projects/web/image.png',
    gallery_urls: ['/img/projects/web/image.png', '/img/projects/web/image2.png'],
    featured: false,
    display_order: 8,
    published: true,
  },
];
