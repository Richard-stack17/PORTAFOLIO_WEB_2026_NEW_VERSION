import type { ProfileSettings, Project } from '@/types/portfolio';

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
  linkedin_url: 'https://www.linkedin.com',
  available_for_work: true,
  published: true,
};

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 'fallback-infabeman-erp',
    slug: 'infabeman-erp',
    title_es: 'INFABEMAN ERP',
    title_en: 'INFABEMAN ERP',
    summary_es:
      'ERP empresarial en producción con facturación electrónica SUNAT, notas de crédito y conciliación SIRE.',
    summary_en:
      'Production enterprise ERP featuring SUNAT e-invoicing, credit notes, and SIRE tax reconciliation.',
    description_es:
      'Sistema integral de gestión comercial y tributaria desarrollado para operación real bajo acuerdo de confidencialidad (NDA). Incluye emisión de facturas/boletas electrónicas ante SUNAT, notas de crédito vinculadas, control de inventarios multi-almacén y conciliación contable SIRE.',
    description_en:
      'Comprehensive commercial and tax management ERP built for live operations under NDA. Includes SUNAT electronic invoicing, linked credit notes, multi-warehouse inventory tracking, and automated SIRE accounting reconciliation.',
    architecture_highlights_es: [
      'Integración de facturación electrónica SUNAT con validación UBL y manejo de CDR',
      'Flujo completo de notas de crédito y anulación trazable con auditoría',
      'Conciliación tributaria SIRE automatizada y reportes contables exportables',
      'Arquitectura modular multi-tenant con Row Level Security (RLS) en Supabase',
    ],
    architecture_highlights_en: [
      'SUNAT electronic invoicing integration with UBL validation and CDR handling',
      'End-to-end credit notes and traceable voiding workflow with audit logs',
      'Automated SIRE tax reconciliation and exportable accounting ledgers',
      'Modular multi-tenant architecture secured with Supabase Row Level Security (RLS)',
    ],
    tech_stack: [
      'Next.js 16',
      'TypeScript',
      'Supabase',
      'PostgreSQL',
      'Tailwind CSS',
      'SUNAT UBL / SIRE',
    ],
    category: 'ERP / FinTech',
    visibility_type: 'private_case_study',
    demo_url: null,
    repo_url: null,
    cover_image_url: '/img/projects/bi/image.png',
    gallery_urls: ['/img/projects/bi/image.png', '/img/projects/bi/image2.png'],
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
      'POS/ERP textil multi-sucursal offline-first con impresión térmica ESC/POS en modo demo solo lectura.',
    summary_en:
      'Offline-first multi-branch textile POS/ERP with ESC/POS thermal receipt preview in read-only demo mode.',
    description_es:
      'Monorepo Turborepo + pnpm con aplicación web y Android (Capacitor) orientado al comercio textil. Permite emitir proformas desde POS táctil offline-first (Dexie / IndexedDB), cobrar en caja multimedio, administrar inventarios y previsualizar vouchers térmicos de 58mm/80mm sin exponer datos reales.',
    description_en:
      'Turborepo + pnpm monorepo powering web and Android (Capacitor) textile retail operations. Supports offline-first touch POS proformas (Dexie / IndexedDB), multi-payment checkout, inventory management, and 58mm/80mm thermal ticket previews in a safe read-only sandbox.',
    architecture_highlights_es: [
      'Monorepo Turborepo + pnpm con Design System compartido (@loomflow/ui)',
      'Operación offline-first con Dexie (IndexedDB) y simulación local segura',
      'RLS estricto de solo lectura y sanitización de filtros PostgREST',
      'Soporte Capacitor Android + vista previa fiel de tickets ESC/POS',
    ],
    architecture_highlights_en: [
      'Turborepo + pnpm monorepo with shared design system (@loomflow/ui)',
      'Offline-first workflows powered by Dexie (IndexedDB) with safe local simulation',
      'Strict read-only RLS policies and sanitized PostgREST filters',
      'Capacitor Android support + faithful ESC/POS thermal receipt preview',
    ],
    tech_stack: [
      'Turborepo',
      'pnpm',
      'Next.js 16',
      'Supabase',
      'Dexie',
      'Capacitor',
      'Tailwind CSS v4',
    ],
    category: 'ERP / POS',
    visibility_type: 'public_demo',
    demo_url: 'https://loomflow-erp-demo.vercel.app',
    repo_url: 'https://github.com/Richard-stack17/loomflow-erp-demo',
    cover_image_url: '/img/projects/web/image.png',
    gallery_urls: [
      '/img/projects/web/image.png',
      '/img/projects/web/image2.png',
      '/img/projects/web/image3.png',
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
      'Control de asistencia escolar y docente mediante códigos QR en tiempo real con Laravel 12 y PostgreSQL/Supabase.',
    summary_en:
      'Real-time school and teacher attendance tracking using QR codes built with Laravel 12 and PostgreSQL/Supabase.',
    description_es:
      'Plataforma institucional que automatiza el registro y validación de asistencia docente y escolar mediante escaneo de códigos QR. Incorpora control de acceso por roles, justificaciones, reportes automáticos PDF/Excel y dashboards analíticos operativos.',
    description_en:
      'Institutional platform automating teacher and student attendance tracking via QR code scanning. Features role-based access control, excuse workflows, automated PDF/Excel exports, and operational KPI dashboards.',
    architecture_highlights_es: [
      'Generación y escaneo rápido de códigos QR con validación en tiempo real',
      'Arquitectura MVC en Laravel 12 con persistencia PostgreSQL / Supabase',
      'Control de permisos por roles y reportes automatizados en PDF y Excel',
      'Dashboards de puntualidad, faltas y métricas institucionales',
    ],
    architecture_highlights_en: [
      'Fast QR code generation and scanning with real-time validation',
      'Laravel 12 MVC architecture backed by PostgreSQL / Supabase',
      'Role-based access control with automated PDF and Excel reporting',
      'Punctuality, absence, and institutional KPI dashboards',
    ],
    tech_stack: [
      'Laravel 12',
      'PHP',
      'PostgreSQL',
      'Supabase',
      'Tailwind CSS',
      'Vite',
    ],
    category: 'EdTech / Full Stack',
    visibility_type: 'public_demo',
    demo_url: 'https://sistemadeasistenciaiep2028.totalh.net/',
    repo_url: null,
    cover_image_url: '/img/projects/asistencia/image.png',
    gallery_urls: [
      '/img/projects/asistencia/image.png',
      '/img/projects/asistencia/image2.png',
      '/img/projects/asistencia/image3.png',
      '/img/projects/asistencia/image4.png',
      '/img/projects/asistencia/image5.png',
      '/img/projects/asistencia/image6.png',
      '/img/projects/asistencia/image7.png',
      '/img/projects/asistencia/image8.png',
      '/img/projects/asistencia/image10.png',
    ],
    featured: true,
    display_order: 3,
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
      'Consolidación de grandes volúmenes de datos operativos desde múltiples fuentes para reducir tareas manuales críticas. Capturas mostradas con datos ficticios por confidencialidad corporativa.',
    description_en:
      'Consolidated high-volume operational datasets from multiple sources to eliminate critical manual tasks. Screenshots shown with synthetic data due to corporate confidentiality.',
    architecture_highlights_es: [
      'Modelado dimensional estrella en SQL Server para consultas analíticas rápidas',
      'Automatización de procesos ETL y reporting con Python y Power Query',
      'Reducción de más de 60% en tiempos de análisis manual',
    ],
    architecture_highlights_en: [
      'Star schema dimensional modeling in SQL Server for fast analytical queries',
      'Automated ETL and reporting pipelines built with Python and Power Query',
      'Reduced manual analysis time by over 60%',
    ],
    tech_stack: [
      'Power BI',
      'DAX',
      'SQL Server',
      'Python',
      'Power Query',
      'Excel VBA',
    ],
    category: 'Business Intelligence',
    visibility_type: 'private_case_study',
    demo_url: null,
    repo_url: null,
    cover_image_url: '/img/projects/bi/image2.png',
    gallery_urls: ['/img/projects/bi/image.png', '/img/projects/bi/image2.png'],
    featured: false,
    display_order: 4,
    published: true,
  },
  {
    id: 'fallback-ecommerce-moda',
    slug: 'ecommerce-moda-panel-admin',
    title_es: 'E-Commerce de Moda y Panel Administrativo',
    title_en: 'Fashion E-Commerce & Admin Dashboard',
    summary_es:
      'Tienda online escalable con React.js, Laravel y panel administrativo de pedidos e inventario.',
    summary_en:
      'Scalable online store built with React.js, Laravel, and an order/inventory admin panel.',
    description_es:
      'Plataforma de comercio electrónico orientada a digitalizar ventas, gestión de stock, pedidos y administración de una marca de ropa mediante APIs REST y autenticación.',
    description_en:
      'E-commerce platform built to digitize sales, inventory control, orders, and store administration for a fashion brand using REST APIs and authentication.',
    architecture_highlights_es: [
      'Catálogo reactivo, carrito y flujo de pedidos conectado por API REST',
      'Panel administrativo con gestión de inventario y monitoreo de órdenes',
      'Arquitectura desacoplada frontend React.js + backend Laravel',
    ],
    architecture_highlights_en: [
      'Reactive catalog, cart, and order workflow connected via REST API',
      'Admin panel featuring inventory management and order tracking',
      'Decoupled React.js frontend + Laravel backend architecture',
    ],
    tech_stack: [
      'React.js',
      'Laravel',
      'PHP',
      'MySQL',
      'REST API',
      'Tailwind CSS',
    ],
    category: 'E-Commerce',
    visibility_type: 'public_demo',
    demo_url: null,
    repo_url: 'https://github.com/Richard-stack17/Eccomerce-Rose',
    cover_image_url: '/img/projects/web/image2.png',
    gallery_urls: [
      '/img/projects/web/image.png',
      '/img/projects/web/image2.png',
      '/img/projects/web/image3.png',
    ],
    featured: false,
    display_order: 5,
    published: true,
  },
];
