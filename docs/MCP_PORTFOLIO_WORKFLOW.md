# Flujo de Actualización del Portafolio vía IA / MCP (Supabase)

Guía rápida para consultar, crear o editar proyectos y el perfil del portafolio (`rpiekhvxzvlvkusmxalz`) usando **Supabase MCP**, **Supabase CLI** o el panel privado `/admin`.

## 1. Esquema de Tablas

Archivo fuente: [`supabase/portfolio_schema.sql`](../supabase/portfolio_schema.sql)

### `public.projects` (bilingüe ES/EN)
| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `uuid` | PK generada con `gen_random_uuid()` |
| `slug` | `text` (UNIQUE) | Identificador URL (ej. `infabeman-erp`) |
| `title_es` / `title_en` | `text` | Título en español / inglés |
| `summary_es` / `summary_en` | `text` | Resumen corto (1–2 líneas) |
| `description_es` / `description_en` | `text` | Descripción completa del problema y solución |
| `architecture_highlights_es` / `architecture_highlights_en` | `jsonb` | Arreglo JSON de strings (`["Punto 1", "Punto 2"]`) |
| `tech_stack` | `text[]` | Array de tecnologías (ej. `ARRAY['Next.js 16','Supabase']`) |
| `category` | `text` | Categoría (ej. `ERP / FinTech`, `ERP / POS`, `EdTech / Full Stack`) |
| `visibility_type` | `text` | `'public_demo'` (muestra botón demo) o `'private_case_study'` (badge NDA sin link roto) |
| `demo_url` | `text` (nullable) | URL pública de demo (solo para `public_demo`) |
| `repo_url` | `text` (nullable) | URL de GitHub (opcional) |
| `cover_image_url` | `text` (nullable) | Portada (`/img/...` o URL pública de `portfolio-media`) |
| `gallery_urls` | `text[]` | Galería de capturas para el lightbox |
| `featured` | `boolean` | Marca el proyecto como destacado |
| `display_order` | `integer` | Orden ascendente en la página pública |
| `published` | `boolean` | Solo filas con `published = true` son visibles públicamente por RLS |

### `public.profile_settings`
| Columna | Tipo | Descripción |
| --- | --- | --- |
| `key` | `text` (UNIQUE) | `'main'` para el perfil principal |
| `full_name` | `text` | Nombre completo |
| `headline_es` / `headline_en` | `text` | Rol / titular |
| `bio_es` / `bio_en` | `text` | Biografía corta |
| `location`, `email`, `phone` | `text` | Datos de contacto |
| `github_url`, `linkedin_url`, `cv_url` | `text` | Perfiles sociales y URL pública del CV (`cv.pdf` en `portfolio-media`) |
| `available_for_work` | `boolean` | Estado de disponibilidad |
| `published` | `boolean` | Controla visibilidad pública vía RLS |

### Storage Bucket: `portfolio-media`
- **Lectura pública** (`SELECT` para `anon` y `authenticated`).
- **Escritura / actualización / borrado** solo para `authenticated` con `auth.jwt() ->> 'email' = 'richardalfaromanzano@gmail.com'`.
- Tipos permitidos: `png`, `jpeg`, `webp`, `avif`, `pdf` (límite 10 MB por archivo).

## 2. Reglas de Seguridad (RLS)
- `SELECT` público únicamente cuando `published = true`.
- `INSERT`, `UPDATE`, `DELETE` y lectura de borradores permitidos únicamente cuando `(select auth.jwt() ->> 'email') = 'richardalfaromanzano@gmail.com'`.
- **Resiliencia:** si Supabase está pausado o no responde, `src/lib/portfolio-data.ts` devuelve automáticamente `src/data/fallback-projects.ts`.

## 3. Pasos para actualizar el portafolio vía IA / MCP

1. **Conectar Supabase MCP** al proyecto `rpiekhvxzvlvkusmxalz` en `~/.gemini/config/mcp_config.json` (o desde **Plugins > Installed > MCP Servers > Add > + Custom**):
   ```json
   {
     "mcpServers": {
       "supabase-portfolio": {
         "url": "https://mcp.supabase.com/mcp?project_ref=rpiekhvxzvlvkusmxalz"
       }
     }
   }
   ```
   Luego pulsa **Authenticate** junto a `supabase-portfolio` para completar el flujo OAuth 2.1 con `richardalfaromanzano@gmail.com`.
2. **Revisar estado actual** antes de escribir:
   ```sql
   SELECT slug, title_es, visibility_type, featured, display_order, published
   FROM public.projects
   ORDER BY display_order ASC;
   ```
3. **Subir imágenes** desde `/admin` (o al bucket `portfolio-media/projects/<slug>/...`) y copiar la URL pública.
4. **Insertar o actualizar un proyecto** (siempre bilingüe ES/EN):
   ```sql
   INSERT INTO public.projects (
     slug, title_es, title_en, summary_es, summary_en,
     description_es, description_en,
     architecture_highlights_es, architecture_highlights_en,
     tech_stack, category, visibility_type,
     demo_url, repo_url, cover_image_url, gallery_urls,
     featured, display_order, published
   ) VALUES (
     'mi-nuevo-proyecto',
     'Mi Nuevo Proyecto',
     'My New Project',
     'Resumen breve en español.',
     'Short summary in English.',
     'Descripción completa del problema y la solución.',
     'Full description of the problem and solution.',
     '["Logro técnico 1", "Logro técnico 2"]'::jsonb,
     '["Technical highlight 1", "Technical highlight 2"]'::jsonb,
     ARRAY['Next.js', 'Supabase'],
     'Full Stack',
     'public_demo',
     'https://demo.example.com',
     'https://github.com/Richard-stack17/repo',
     'https://<project>.supabase.co/storage/v1/object/public/portfolio-media/cover.webp',
     ARRAY['https://<project>.supabase.co/storage/v1/object/public/portfolio-media/cover.webp'],
     true,
     10,
     true
   )
   ON CONFLICT (slug) DO UPDATE SET
     title_es = EXCLUDED.title_es,
     title_en = EXCLUDED.title_en,
     summary_es = EXCLUDED.summary_es,
     summary_en = EXCLUDED.summary_en,
     updated_at = now();
   ```
5. **Revalidar caché en Next.js:** al guardar desde `/admin`, las Server Actions ejecutan `revalidatePath('/es')` y `revalidatePath('/en')` automáticamente. Si actualizaste vía SQL/MCP, la caché ISR se refresca cada 5 minutos (`revalidate = 300`).
6. **Keepalive:** Vercel Cron invoca `GET /api/keepalive` cada 3 días (`0 9 */3 * *`) según `vercel.json`.
