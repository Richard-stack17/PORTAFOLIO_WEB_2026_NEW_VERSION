-- =============================================================================
-- Portafolio Web 2026 — Esquema CMS Bilingüe (ES/EN) + RLS + Storage
-- =============================================================================
-- Proyecto Supabase: rpiekhvxzvlvkusmxalz (PORTAFOLIO)
-- Admin autorizado: richardalfaromanzano@gmail.com
--
-- Notas de seguridad Supabase:
--   - RLS habilitado en TODAS las tablas expuestas.
--   - Se usa la cláusula `TO anon, authenticated` (sin auth.role() deprecado).
--   - Se envuelve `auth.jwt()` en `(select auth.jwt())` para evaluación óptima.
--   - Asegurar verificación de correo activada en Supabase Auth para que el
--     claim `email` del JWT no pueda suplantarse.
--   - No ejecutar sobre producción sin revisar si existen tablas previas.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABLA: public.projects (bilingüe ES/EN)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id                         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                       text NOT NULL UNIQUE,
  title_es                   text NOT NULL,
  title_en                   text NOT NULL,
  summary_es                 text NOT NULL,
  summary_en                 text NOT NULL,
  description_es             text NOT NULL,
  description_en             text NOT NULL,
  architecture_highlights_es jsonb NOT NULL DEFAULT '[]'::jsonb,
  architecture_highlights_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  tech_stack                 text[] NOT NULL DEFAULT '{}'::text[],
  category                   text NOT NULL DEFAULT 'Full Stack',
  visibility_type            text NOT NULL DEFAULT 'public_demo'
                             CHECK (visibility_type IN ('public_demo', 'private_case_study')),
  demo_url                   text,
  repo_url                   text,
  cover_image_url            text,
  gallery_urls               text[] NOT NULL DEFAULT '{}'::text[],
  featured                   boolean NOT NULL DEFAULT false,
  display_order              integer NOT NULL DEFAULT 0,
  published                  boolean NOT NULL DEFAULT false,
  created_at                 timestamptz NOT NULL DEFAULT now(),
  updated_at                 timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON public.projects (published, display_order, featured DESC);

CREATE INDEX IF NOT EXISTS idx_projects_category
  ON public.projects (category);

-- -----------------------------------------------------------------------------
-- 2. TABLA: public.profile_settings (bilingüe ES/EN)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profile_settings (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key                text NOT NULL UNIQUE DEFAULT 'main',
  full_name          text NOT NULL,
  headline_es        text NOT NULL,
  headline_en        text NOT NULL,
  bio_es             text NOT NULL,
  bio_en             text NOT NULL,
  location           text,
  email              text,
  phone              text,
  github_url         text,
  linkedin_url       text,
  cv_url             text,
  available_for_work boolean NOT NULL DEFAULT true,
  published          boolean NOT NULL DEFAULT true,
  updated_at         timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profile_settings ADD COLUMN IF NOT EXISTS cv_url text;

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profile_settings_updated_at ON public.profile_settings;
CREATE TRIGGER trg_profile_settings_updated_at
  BEFORE UPDATE ON public.profile_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.projects         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.projects, public.profile_settings FROM anon, authenticated;
GRANT SELECT ON TABLE public.projects, public.profile_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.projects, public.profile_settings TO authenticated;

-- Limpiar políticas previas en re-ejecución
DROP POLICY IF EXISTS "public_read_published_projects" ON public.projects;
DROP POLICY IF EXISTS "admin_read_all_projects"        ON public.projects;
DROP POLICY IF EXISTS "admin_insert_projects"          ON public.projects;
DROP POLICY IF EXISTS "admin_update_projects"          ON public.projects;
DROP POLICY IF EXISTS "admin_delete_projects"          ON public.projects;

DROP POLICY IF EXISTS "public_read_published_profile"  ON public.profile_settings;
DROP POLICY IF EXISTS "admin_read_all_profile"         ON public.profile_settings;
DROP POLICY IF EXISTS "admin_insert_profile"           ON public.profile_settings;
DROP POLICY IF EXISTS "admin_update_profile"           ON public.profile_settings;
DROP POLICY IF EXISTS "admin_delete_profile"           ON public.profile_settings;

-- PROJECTS
CREATE POLICY "public_read_published_projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (published = true);

CREATE POLICY "admin_read_all_projects"
  ON public.projects FOR SELECT
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

CREATE POLICY "admin_insert_projects"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

CREATE POLICY "admin_update_projects"
  ON public.projects FOR UPDATE
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com')
  WITH CHECK ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

CREATE POLICY "admin_delete_projects"
  ON public.projects FOR DELETE
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

-- PROFILE_SETTINGS
CREATE POLICY "public_read_published_profile"
  ON public.profile_settings FOR SELECT
  TO anon, authenticated
  USING (published = true);

CREATE POLICY "admin_read_all_profile"
  ON public.profile_settings FOR SELECT
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

CREATE POLICY "admin_insert_profile"
  ON public.profile_settings FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

CREATE POLICY "admin_update_profile"
  ON public.profile_settings FOR UPDATE
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com')
  WITH CHECK ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

CREATE POLICY "admin_delete_profile"
  ON public.profile_settings FOR DELETE
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com');

-- -----------------------------------------------------------------------------
-- 4. STORAGE BUCKET: portfolio-media (lectura pública, escritura/borrado admin)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760, -- 10 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "portfolio_media_public_read"   ON storage.objects;
DROP POLICY IF EXISTS "portfolio_media_admin_insert"  ON storage.objects;
DROP POLICY IF EXISTS "portfolio_media_admin_update"  ON storage.objects;
DROP POLICY IF EXISTS "portfolio_media_admin_delete"  ON storage.objects;

CREATE POLICY "portfolio_media_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

CREATE POLICY "portfolio_media_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND (select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com'
  );

CREATE POLICY "portfolio_media_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND (select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com'
  )
  WITH CHECK (
    bucket_id = 'portfolio-media'
    AND (select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com'
  );

CREATE POLICY "portfolio_media_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND (select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com'
  );

-- -----------------------------------------------------------------------------
-- 5. SEED INICIAL (3 fichas destacadas + 2 proyectos actuales del portafolio)
-- -----------------------------------------------------------------------------
INSERT INTO public.profile_settings (
  key, full_name, headline_es, headline_en, bio_es, bio_en,
  location, email, phone, github_url, linkedin_url, available_for_work, published
) VALUES (
  'main',
  'Richard Alfaro Manzano',
  'Full Stack Developer | BI Analyst',
  'Full Stack Developer | BI Analyst',
  'Estudiante de Ingeniería de Sistemas y Desarrollador Full Stack con experiencia en Business Intelligence, automatización de procesos, ERP/POS e integración de sistemas.',
  'Systems Engineering student and Full Stack Developer experienced in Business Intelligence, process automation, ERP/POS, and systems integration.',
  'Lima, Perú',
  'richardalfaromanzano@gmail.com',
  '+51 907 910 829',
  'https://github.com/Richard-stack17',
  'https://www.linkedin.com/in/richard-ailton-alfaro-manzano-194446357/',
  true,
  true
)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.projects (
  slug, title_es, title_en, summary_es, summary_en, description_es, description_en,
  architecture_highlights_es, architecture_highlights_en, tech_stack, category,
  visibility_type, demo_url, repo_url, cover_image_url, gallery_urls,
  featured, display_order, published
) VALUES
  (
    'infabeman-erp',
    'INFABEMAN ERP — Cliente real en producción',
    'INFABEMAN ERP — Production Client',
    'Cliente real (Infabeman S.A. · infabeman.com): ERP de minería y flota en producción con CRM B2B, motor OCR (Gemini 2.5), SUNAT y SIRE.',
    'Real production client (Infabeman S.A. · infabeman.com): live mining & fleet ERP featuring B2B CRM, Gemini 2.5 OCR, SUNAT e-invoicing, and SIRE.',
    'Sistema integral desarrollado para un cliente real en operación (Infabeman S.A. · web pública infabeman.com) bajo acuerdo de confidencialidad (NDA). Integra Panel Principal de KPIs y flota, CRM Kanban con atribución UTM/ROI, OCR documental con IA, cotizaciones, órdenes de compra, mantenimiento vehicular, facturación electrónica SUNAT y conciliación SIRE. Por privacidad, los montos del panel real están censurados y las vistas del CRM usan empresas ficticias.',
    'End-to-end ERP built for a real live client (Infabeman S.A. · public site infabeman.com) under NDA. Integrates executive KPI & fleet operations dashboard, B2B Kanban CRM with UTM/ROI tracking, AI document OCR, quotes, purchase orders, fleet maintenance, SUNAT electronic invoicing, and SIRE reconciliation. For confidentiality, live dashboard figures are blurred and CRM screenshots use synthetic companies.',
    '["Cliente real en producción (Infabeman S.A. · infabeman.com) bajo NDA", "CRM B2B Kanban, lista filtrable y campañas UTM con cálculo de ROI", "Motor OCR integrado con Gemini 2.5 y facturación electrónica SUNAT (UBL/CDR) + SIRE", "Arquitectura modular Next.js 16 + Supabase PostgreSQL con RBAC y RLS"]'::jsonb,
    '["Real production client deployment (Infabeman S.A. · infabeman.com) under NDA", "B2B Kanban CRM, filterable table, and UTM campaign ROI tracking", "Integrated Gemini 2.5 OCR engine plus SUNAT electronic invoicing (UBL/CDR) and SIRE", "Modular Next.js 16 + Supabase PostgreSQL architecture with RBAC and RLS"]'::jsonb,
    ARRAY['Next.js 16', 'TypeScript', 'Supabase', 'PostgreSQL RLS', 'Gemini 2.5 OCR', 'SUNAT UBL / SIRE', 'Tailwind CSS'],
    'ERP / FinTech',
    'private_case_study',
    NULL,
    NULL,
    'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/crm-kanban.png',
    ARRAY[
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/crm-kanban.png',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/landing.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/login.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/panel-principal-nda.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/crm-lista.png',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/infabeman-erp/crm-campanas.png'
    ],
    true,
    1,
    true
  ),
  (
    'loomflow-erp',
    'LoomFlow ERP',
    'LoomFlow ERP',
    'SaaS ERP/POS textil multi-sucursal white-label con operación offline-first, simulador SUNAT/SIRE y preview térmico 80mm.',
    'White-label multi-branch textile SaaS ERP/POS with offline-first workflows, SUNAT/SIRE tax simulator, and 80mm thermal receipt preview.',
    'Monorepo Turborepo + pnpm (web y Android con Capacitor) enfocado en operaciones textiles. Incorpora motor de marca blanca dinámico (company_settings), inventario con Kardex y alertas de stock mínimo, facturación electrónica UBL 2.1 con simulador tributario IGV/Renta (MYPE/RER/General), vista previa fiel de tickets térmicos de 58mm/80mm y sandbox local seguro 100% solo lectura.',
    'Turborepo + pnpm monorepo (web and Capacitor Android) tailored for textile retail. Includes a dynamic white-label branding engine, Kardex inventory with low-stock alerts, UBL 2.1 e-invoicing with a monthly IGV/income tax simulator, live 58mm/80mm thermal voucher preview, and a safe client-side read-only sandbox.',
    '["Monorepo Turborepo + pnpm con Design System compartido (@loomflow/ui) y motor white-label", "Inventario textil con atributos de composición/color, Kardex cronológico y alertas de stock", "Simulador tributario SUNAT (IGV Ventas − Crédito Fiscal = IGV Neto) y comprobantes UBL 2.1", "Offline-first con Dexie (IndexedDB), vista previa térmica 80mm y soporte Capacitor Android"]'::jsonb,
    '["Turborepo + pnpm monorepo with shared design system (@loomflow/ui) and white-label engine", "Textile inventory with composition/color swatches, chronological Kardex, and low-stock alerts", "SUNAT monthly tax simulator (Sales IGV minus Tax Credit) and UBL 2.1 preview", "Offline-first Dexie (IndexedDB), 80mm thermal voucher preview, and Capacitor Android"]'::jsonb,
    ARRAY['Turborepo', 'pnpm', 'Next.js 16', 'Supabase RLS', 'Dexie', 'Capacitor', 'Tailwind CSS v4'],
    'ERP / POS',
    'public_demo',
    'https://loomflow-erp-demo.vercel.app',
    'https://github.com/Richard-stack17/loomflow-erp-demo',
    'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/dashboard.jpg',
    ARRAY[
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/dashboard.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/sire.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/facturacion.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/inventario.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/marca.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/loomflow-erp/home.jpg'
    ],
    true,
    2,
    true
  ),
  (
    'sistema-asistencia-qr-docentes',
    'Sistema de Asistencia QR (Docentes)',
    'QR Attendance System (Teachers)',
    'Control de asistencia docente por QR en tiempo real con Laravel 12, PostgreSQL (Supabase), RLS y reportes DomPDF.',
    'Real-time teacher QR attendance system built with Laravel 12, PostgreSQL (Supabase), RLS, and DomPDF reports.',
    'Plataforma institucional en modo demo solo lectura que automatiza el registro docente mediante escaneo QR en Base64. Incorpora control de acceso por roles (Director / Auxiliar), flujo de justificaciones con prioridad operativa y paginación, dashboards comparativos Pre-Test vs. Post-Test, exportación PDF/Excel sin Chromium y despliegue serverless en contenedor FrankenPHP 8.4.',
    'Read-only interactive demo automating teacher attendance via Base64 QR codes. Features role-based access (Director / Assistant), priority-ordered excuse workflows with pagination, Pre-Test vs. Post-Test KPI dashboards, Chromium-free PDF/Excel exports, and serverless FrankenPHP 8.4 container deployment.',
    '["Generación y escaneo QR en memoria (Base64) sin depender de disco local ni symlinks", "Arquitectura Laravel 12 sobre PostgreSQL Supabase con RLS activo en 21/21 tablas", "Middleware global de solo lectura, rate limiting y cookies CSRF endurecidas en Vercel", "Reportes PDF ligeros con DomPDF dentro de contenedor Docker/FrankenPHP 8.4"]'::jsonb,
    '["In-memory Base64 QR generation and scanning with zero local disk or symlink dependency", "Laravel 12 on Supabase PostgreSQL with RLS enforced across 21/21 tables", "Global read-only demo middleware, rate limiting, and hardened CSRF cookies on Vercel", "Lightweight DomPDF reporting running inside Docker/FrankenPHP 8.4"]'::jsonb,
    ARRAY['Laravel 12', 'PHP', 'PostgreSQL', 'Supabase RLS', 'DomPDF', 'FrankenPHP 8.4', 'Docker', 'Tailwind CSS v4'],
    'EdTech / Full Stack',
    'public_demo',
    'https://asistencia-docentes-qr-demo.vercel.app',
    'https://github.com/Richard-stack17/asistencia-docentes-qr-demo',
    'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/dashboard-tesis.jpg',
    ARRAY[
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/dashboard-tesis.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/resumen.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/justificaciones.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/asistencias.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/landing.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/sistema-asistencia-qr-docentes/escaner.jpg'
    ],
    true,
    3,
    true
  ),
  (
    'goldtex-web',
    'GOLDTEX — Showroom 3D & Web Editorial',
    'GOLDTEX — 3D Showroom & Editorial Web',
    'Experiencia web editorial y showroom 3D interactivo para marca textil de Gamarra con Next.js 16, Spline, Three.js y GSAP.',
    'Editorial web experience and interactive 3D showroom for a textile brand in Lima built with Next.js 16, Spline, Three.js, and GSAP.',
    'Sitio corporativo inmersivo para GOLDTEX ("La Decisión Segura", Gamarra, Lima). Combina escenas 3D interactivas en tiempo real (Spline / Three.js) con narrativa editorial scroll-driven usando GSAP, Lenis smooth scroll, Swiper y Framer Motion para presentar colecciones de telas, identidad de marca y asesoría comercial.',
    'Immersive brand experience for GOLDTEX (Gamarra, Lima). Combines real-time interactive 3D scenes (Spline / Three.js) with scroll-driven editorial storytelling using GSAP, Lenis smooth scroll, Swiper, and Framer Motion to showcase textile collections and technical advisory.',
    '["Showroom 3D interactivo 360° integrado con Spline Runtime y Three.js", "Coreografía de animaciones fluidas con GSAP, SplitType, Lenis y Framer Motion", "Arquitectura Next.js 16 + React 19 + TypeScript y Tailwind CSS v4", "Identidad visual editorial en verde esmeralda y dorado con foco en conversión"]'::jsonb,
    '["Interactive 360° 3D showroom powered by Spline Runtime and Three.js", "Smooth scroll-driven animation choreography with GSAP, SplitType, Lenis, and Framer Motion", "Next.js 16 + React 19 + TypeScript and Tailwind CSS v4 architecture", "Emerald and gold editorial art direction focused on brand storytelling"]'::jsonb,
    ARRAY['Next.js 16', 'React 19', 'TypeScript', 'Spline 3D', 'Three.js', 'GSAP', 'Lenis', 'Framer Motion', 'Tailwind CSS v4'],
    'Creative Web / 3D',
    'public_demo',
    'https://goldtex-web.vercel.app',
    'https://github.com/Richard-stack17/goldtex-web',
    'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/goldtex-web/showroom.jpg',
    ARRAY[
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/goldtex-web/showroom.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/goldtex-web/editorial.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/goldtex-web/hero-3d.jpg'
    ],
    true,
    4,
    true
  ),
  (
    'impulso-knowledge-base',
    'IMPULSO — Segunda Memoria y Aprendizaje TI',
    'IMPULSO — Personal Learning & Knowledge PWA',
    'Plataforma multiplataforma (Web PWA + Android Kotlin) de gestión del conocimiento TI, captura rápida, simulador de incidentes y calendario .ics.',
    'Cross-platform (Web PWA + Kotlin Android) IT knowledge system with quick capture, incident simulator, skill matrix, and .ics study calendar.',
    'Sistema personal de aprendizaje y crecimiento profesional disponible como Web PWA con modo demo local interactivo (Next.js 16 + Supabase) y app Android nativa (Kotlin + Jetpack Compose + Firestore). Permite capturar enlaces y notas por voz con clasificación automática, administrar una biblioteca por plataforma/estado, autoevaluar 16 competencias (niveles 0–5), practicar con un entrenador de situaciones reales de soporte/desarrollo y auto-agendar bloques exportables a Google Calendar (.ics).',
    'Personal learning and career growth system built as a Web PWA with an interactive local demo mode (Next.js 16 + Supabase) and a native Android app (Kotlin + Jetpack Compose + Firestore). Features instant link/voice capture with auto-classification, filterable knowledge library, 16-skill self-assessment matrix (levels 0–5), real-world IT incident simulator, and weekly auto-scheduled .ics study blocks.',
    '["Captura rápida de links (YouTube, GitHub, LinkedIn, docs) y dictado por voz con clasificación automática", "Entrenador interactivo de 8 situaciones reales de soporte TI y desarrollo con puntuación", "Matriz de 16 competencias y rutas A–F con calendario de estudio auto-agendable (.ics)", "Arquitectura multiplataforma: Web PWA (Next.js 16 + Supabase) y Android nativo (Kotlin + Compose)"]'::jsonb,
    '["Quick link capture (YouTube, GitHub, LinkedIn, docs) and voice notes with auto-classification", "Interactive trainer featuring 8 scored real-world IT support and development scenarios", "16-skill competency matrix and A–F learning tracks with .ics study block auto-scheduling", "Cross-platform architecture: Web PWA (Next.js 16 + Supabase) and native Android (Kotlin + Compose)"]'::jsonb,
    ARRAY['Next.js 16 PWA', 'React 19', 'TypeScript', 'Supabase', 'Kotlin', 'Jetpack Compose', 'Firebase Firestore', 'Tailwind CSS v4'],
    'Productivity / EdTech',
    'public_demo',
    'https://impulso-web-pwa.vercel.app',
    NULL,
    'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/home.jpg',
    ARRAY[
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/home.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/library.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/trainer.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/skills.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/calendar.jpg',
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/impulso-knowledge-base/capture.jpg'
    ],
    true,
    5,
    true
  ),
  (
    'banking-fraud-ai',
    'Detección de Fraude Bancario con IA',
    'Banking Fraud Detection AI',
    'Motor de riesgo fintech con Python, FastAPI y scikit-learn conectado a un dashboard en Next.js 16 y Docker.',
    'Fintech risk engine built with Python, FastAPI, and scikit-learn paired with a Next.js 16 frontend and Docker.',
    'Sistema open-source de evaluación antifraude con arquitectura tipo startup fintech. Un microservicio de Machine Learning entrena y sirve un modelo scikit-learn (fraud_model.pkl) vía FastAPI + Pydantic para calcular el risk_score y fraud_flag de cada transacción, consumido por una interfaz moderna en Next.js 16 + React 19.',
    'Open-source anti-fraud scoring platform modeled after fintech architectures. A Python ML microservice trains and serves a scikit-learn model (fraud_model.pkl) via FastAPI + Pydantic to compute a transaction risk_score and fraud_flag, consumed by a Next.js 16 + React 19 web interface.',
    '["Pipeline ML en Python (train_model.py + joblib + NumPy) con inferencia en tiempo real", "API REST tipada con FastAPI, Uvicorn y validación estricta de esquemas Pydantic", "Frontend moderno desacoplado en Next.js 16, React 19, TypeScript y Tailwind CSS v4", "Contenerización modular en Docker y suite básica de pruebas (test_api.py)"]'::jsonb,
    '["Python ML pipeline (train_model.py + joblib + NumPy) for real-time inference", "Typed REST API built with FastAPI, Uvicorn, and strict Pydantic schema validation", "Decoupled web dashboard using Next.js 16, React 19, TypeScript, and Tailwind CSS v4", "Modular Docker setup paired with API verification tests (test_api.py)"]'::jsonb,
    ARRAY['Python', 'FastAPI', 'scikit-learn', 'Pydantic', 'NumPy', 'Next.js 16', 'React 19', 'TypeScript', 'Docker'],
    'AI / FinTech',
    'public_demo',
    NULL,
    'https://github.com/Richard-stack17/BANKING_FRAUD',
    'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/banking-fraud-ai/architecture.jpg',
    ARRAY[
      'https://rpiekhvxzvlvkusmxalz.supabase.co/storage/v1/object/public/portfolio-media/projects/banking-fraud-ai/architecture.jpg'
    ],
    false,
    6,
    true
  ),
  (
    'proyecto-bi-indicadores-operativos',
    'Proyecto BI de Indicadores Operativos',
    'Operational KPIs and Reporting BI Project',
    'ETL automatizado con Python y dashboards ejecutivos en Power BI conectados a SQL Server.',
    'Automated Python ETL pipelines and executive Power BI dashboards backed by SQL Server.',
    'Consolidación de grandes volúmenes de datos operativos desde múltiples fuentes para reducir tareas manuales críticas. Capturas mostradas con datos 100% ficticios (Supervisor Demo, Analista Demo) por confidencialidad corporativa.',
    'Consolidated high-volume operational datasets from multiple sources to eliminate critical manual tasks. Screenshots display 100% synthetic labels (Demo Supervisor, Demo Analyst) due to corporate confidentiality.',
    '["Modelado dimensional estrella en SQL Server para consultas analíticas rápidas", "Automatización de procesos ETL y reporting con Python y Power Query", "Indicadores de cumplimiento, reprogramaciones y tiempos muertos por cuadrilla", "Reducción de más de 60% en tiempos de análisis manual"]'::jsonb,
    '["Star schema dimensional modeling in SQL Server for fast analytical queries", "Automated ETL and reporting pipelines built with Python and Power Query", "Compliance, rescheduling, and crew downtime KPI tracking", "Reduced manual analysis time by over 60%"]'::jsonb,
    ARRAY['Power BI', 'DAX', 'SQL Server', 'Python', 'Power Query', 'Excel VBA'],
    'Business Intelligence',
    'private_case_study',
    NULL,
    NULL,
    '/img/projects/bi/image.png',
    ARRAY['/img/projects/bi/image.png', '/img/projects/bi/image2.png'],
    false,
    7,
    true
  ),
  (
    'ecommerce-moda-panel-admin',
    'C Rose — E-Commerce de Moda & Panel Admin',
    'C Rose — Fashion E-Commerce & Admin Panel',
    'Tienda online de moda con catálogo filtrable y panel administrativo construida con PHP, CodeIgniter 4, MySQL y Tailwind CSS.',
    'Fashion online store with filterable catalog and admin dashboard built with PHP, CodeIgniter 4, MySQL, and Tailwind CSS.',
    'Plataforma de comercio electrónico orientada a digitalizar ventas, catálogo, ordenamiento por precio/marca y administración de inventario para una marca de moda femenina mediante PHP y CodeIgniter 4.',
    'E-commerce platform digitizing online sales, product catalog, price/brand sorting, and inventory administration for a women''s fashion brand powered by PHP and CodeIgniter 4.',
    '["Catálogo web responsivo con filtros de ordenamiento alfabético, marca y precio", "Arquitectura MVC en PHP con framework CodeIgniter 4 y base de datos MySQL", "Panel administrativo integrado para gestión de prendas, stock y novedades", "Interfaz estilizada con Tailwind CSS, HTML5, CSS3 y JavaScript"]'::jsonb,
    '["Responsive web catalog with alphabetical, brand, and price sorting filters", "MVC architecture powered by PHP, CodeIgniter 4, and MySQL", "Integrated admin panel for garments, inventory, and new arrivals", "Styled frontend with Tailwind CSS, HTML5, CSS3, and JavaScript"]'::jsonb,
    ARRAY['PHP', 'CodeIgniter 4', 'MySQL', 'Tailwind CSS', 'JavaScript', 'HTML5 / CSS3'],
    'E-Commerce',
    'public_demo',
    NULL,
    'https://github.com/Richard-stack17/Eccomerce-Rose',
    '/img/projects/web/image.png',
    ARRAY['/img/projects/web/image.png', '/img/projects/web/image2.png'],
    false,
    8,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  title_es = EXCLUDED.title_es,
  title_en = EXCLUDED.title_en,
  summary_es = EXCLUDED.summary_es,
  summary_en = EXCLUDED.summary_en,
  description_es = EXCLUDED.description_es,
  description_en = EXCLUDED.description_en,
  architecture_highlights_es = EXCLUDED.architecture_highlights_es,
  architecture_highlights_en = EXCLUDED.architecture_highlights_en,
  tech_stack = EXCLUDED.tech_stack,
  category = EXCLUDED.category,
  visibility_type = EXCLUDED.visibility_type,
  demo_url = EXCLUDED.demo_url,
  repo_url = EXCLUDED.repo_url,
  cover_image_url = EXCLUDED.cover_image_url,
  gallery_urls = EXCLUDED.gallery_urls,
  featured = EXCLUDED.featured,
  display_order = EXCLUDED.display_order,
  published = EXCLUDED.published;
