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
  available_for_work boolean NOT NULL DEFAULT true,
  published          boolean NOT NULL DEFAULT true,
  updated_at         timestamptz NOT NULL DEFAULT now()
);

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
  5242880, -- 5 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif']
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
  'https://www.linkedin.com',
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
    'INFABEMAN ERP',
    'INFABEMAN ERP',
    'ERP empresarial en producción con facturación electrónica SUNAT, notas de crédito y conciliación SIRE.',
    'Production enterprise ERP featuring SUNAT e-invoicing, credit notes, and SIRE tax reconciliation.',
    'Sistema integral de gestión comercial y tributaria desarrollado para operación real bajo acuerdo de confidencialidad (NDA). Incluye emisión de facturas/boletas electrónicas ante SUNAT, notas de crédito vinculadas, control de inventarios multi-almacén y conciliación contable SIRE.',
    'Comprehensive commercial and tax management ERP built for live operations under NDA. Includes SUNAT electronic invoicing, linked credit notes, multi-warehouse inventory tracking, and automated SIRE accounting reconciliation.',
    '["Integración de facturación electrónica SUNAT con validación UBL y manejo de CDR", "Flujo completo de notas de crédito y anulación trazable con auditoría", "Conciliación tributaria SIRE automatizada y reportes contables exportables", "Arquitectura modular multi-tenant con Row Level Security (RLS) en Supabase"]'::jsonb,
    '["SUNAT electronic invoicing integration with UBL validation and CDR handling", "End-to-end credit notes and traceable voiding workflow with audit logs", "Automated SIRE tax reconciliation and exportable accounting ledgers", "Modular multi-tenant architecture secured with Supabase Row Level Security (RLS)"]'::jsonb,
    ARRAY['Next.js 16', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS', 'SUNAT UBL / SIRE'],
    'ERP / FinTech',
    'private_case_study',
    NULL,
    NULL,
    '/img/projects/bi/image.png',
    ARRAY['/img/projects/bi/image.png', '/img/projects/bi/image2.png'],
    true,
    1,
    true
  ),
  (
    'loomflow-erp',
    'LoomFlow ERP',
    'LoomFlow ERP',
    'POS/ERP textil multi-sucursal offline-first con impresión térmica ESC/POS en modo demo solo lectura.',
    'Offline-first multi-branch textile POS/ERP with ESC/POS thermal receipt preview in read-only demo mode.',
    'Monorepo Turborepo + pnpm con aplicación web y Android (Capacitor) orientado al comercio textil. Permite emitir proformas desde POS táctil offline-first (Dexie / IndexedDB), cobrar en caja multimedio, administrar inventarios/familias y previsualizar vouchers térmicos de 58mm/80mm sin exponer datos reales.',
    'Turborepo + pnpm monorepo powering web and Android (Capacitor) textile retail operations. Supports offline-first touch POS proformas (Dexie / IndexedDB), multi-payment checkout, inventory/family management, and 58mm/80mm thermal ticket previews in a safe read-only sandbox.',
    '["Monorepo Turborepo + pnpm con Design System compartido (@loomflow/ui)", "Operación offline-first con Dexie (IndexedDB) y simulación local segura", "RLS estricto de solo lectura y sanitización de filtros PostgREST", "Soporte Capacitor Android + vista previa fiel de tickets ESC/POS"]'::jsonb,
    '["Turborepo + pnpm monorepo with shared design system (@loomflow/ui)", "Offline-first workflows powered by Dexie (IndexedDB) with safe local simulation", "Strict read-only RLS policies and sanitized PostgREST filters", "Capacitor Android support + faithful ESC/POS thermal receipt preview"]'::jsonb,
    ARRAY['Turborepo', 'pnpm', 'Next.js 16', 'Supabase', 'Dexie', 'Capacitor', 'Tailwind CSS v4'],
    'ERP / POS',
    'public_demo',
    'https://loomflow-erp-demo.vercel.app',
    'https://github.com/Richard-stack17/loomflow-erp-demo',
    '/img/projects/web/image.png',
    ARRAY['/img/projects/web/image.png', '/img/projects/web/image2.png', '/img/projects/web/image3.png'],
    true,
    2,
    true
  ),
  (
    'sistema-asistencia-qr-docentes',
    'Sistema de Asistencia QR (Docentes)',
    'QR Attendance System (Teachers)',
    'Control de asistencia escolar y docente mediante códigos QR en tiempo real con Laravel 12 y PostgreSQL/Supabase.',
    'Real-time school and teacher attendance tracking using QR codes built with Laravel 12 and PostgreSQL/Supabase.',
    'Plataforma institucional que automatiza el registro y validación de asistencia docente y escolar mediante escaneo de códigos QR. Incorpora control de acceso por roles, justificaciones, reportes automáticos PDF/Excel y dashboards analíticos operativos.',
    'Institutional platform automating teacher and student attendance tracking via QR code scanning. Features role-based access control, excuse workflows, automated PDF/Excel exports, and operational KPI dashboards.',
    '["Generación y escaneo rápido de códigos QR con validación en tiempo real", "Arquitectura MVC en Laravel 12 con persistencia PostgreSQL / Supabase", "Control de permisos por roles y reportes automatizados en PDF y Excel", "Dashboards de puntualidad, faltas y métricas institucionales"]'::jsonb,
    '["Fast QR code generation and scanning with real-time validation", "Laravel 12 MVC architecture backed by PostgreSQL / Supabase", "Role-based access control with automated PDF and Excel reporting", "Punctuality, absence, and institutional KPI dashboards"]'::jsonb,
    ARRAY['Laravel 12', 'PHP', 'PostgreSQL', 'Supabase', 'Tailwind CSS', 'Vite'],
    'EdTech / Full Stack',
    'public_demo',
    'https://sistemadeasistenciaiep2028.totalh.net/',
    NULL,
    '/img/projects/asistencia/image.png',
    ARRAY[
      '/img/projects/asistencia/image.png',
      '/img/projects/asistencia/image2.png',
      '/img/projects/asistencia/image3.png',
      '/img/projects/asistencia/image4.png',
      '/img/projects/asistencia/image5.png',
      '/img/projects/asistencia/image6.png',
      '/img/projects/asistencia/image7.png',
      '/img/projects/asistencia/image8.png',
      '/img/projects/asistencia/image10.png'
    ],
    true,
    3,
    true
  ),
  (
    'proyecto-bi-indicadores-operativos',
    'Proyecto BI de Indicadores Operativos',
    'Operational KPIs and Reporting BI Project',
    'ETL automatizado con Python y dashboards ejecutivos en Power BI conectados a SQL Server.',
    'Automated Python ETL pipelines and executive Power BI dashboards backed by SQL Server.',
    'Consolidación de grandes volúmenes de datos operativos desde múltiples fuentes para reducir tareas manuales críticas. Capturas mostradas con datos ficticios por confidencialidad corporativa.',
    'Consolidated high-volume operational datasets from multiple sources to eliminate critical manual tasks. Screenshots shown with synthetic data due to corporate confidentiality.',
    '["Modelado dimensional estrella en SQL Server para consultas analíticas rápidas", "Automatización de procesos ETL y reporting con Python y Power Query", "Reducción de más de 60% en tiempos de análisis manual"]'::jsonb,
    '["Star schema dimensional modeling in SQL Server for fast analytical queries", "Automated ETL and reporting pipelines built with Python and Power Query", "Reduced manual analysis time by over 60%"]'::jsonb,
    ARRAY['Power BI', 'DAX', 'SQL Server', 'Python', 'Power Query', 'Excel VBA'],
    'Business Intelligence',
    'private_case_study',
    NULL,
    NULL,
    '/img/projects/bi/image2.png',
    ARRAY['/img/projects/bi/image.png', '/img/projects/bi/image2.png'],
    false,
    4,
    true
  ),
  (
    'ecommerce-moda-panel-admin',
    'E-Commerce de Moda y Panel Administrativo',
    'Fashion E-Commerce & Admin Dashboard',
    'Tienda online escalable con React.js, Laravel y panel administrativo de pedidos e inventario.',
    'Scalable online store built with React.js, Laravel, and an order/inventory admin panel.',
    'Plataforma de comercio electrónico orientada a digitalizar ventas, gestión de stock, pedidos y administración de una marca de ropa mediante APIs REST y autenticación.',
    'E-commerce platform built to digitize sales, inventory control, orders, and store administration for a fashion brand using REST APIs and authentication.',
    '["Catálogo reactivo, carrito y flujo de pedidos conectado por API REST", "Panel administrativo con gestión de inventario y monitoreo de órdenes", "Arquitectura desacoplada frontend React.js + backend Laravel"]'::jsonb,
    '["Reactive catalog, cart, and order workflow connected via REST API", "Admin panel featuring inventory management and order tracking", "Decoupled React.js frontend + Laravel backend architecture"]'::jsonb,
    ARRAY['React.js', 'Laravel', 'PHP', 'MySQL', 'REST API', 'Tailwind CSS'],
    'E-Commerce',
    'public_demo',
    NULL,
    'https://github.com/Richard-stack17/Eccomerce-Rose',
    '/img/projects/web/image2.png',
    ARRAY['/img/projects/web/image.png', '/img/projects/web/image2.png', '/img/projects/web/image3.png'],
    false,
    5,
    true
  )
ON CONFLICT (slug) DO NOTHING;
