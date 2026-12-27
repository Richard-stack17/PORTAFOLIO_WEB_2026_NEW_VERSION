import { createClient } from '@supabase/supabase-js';
import { FALLBACK_PROFILE, FALLBACK_PROJECTS } from '@/data/fallback-projects';
import { getSupabaseEnv, isSupabaseConfigured } from './supabase/config';
import type { ProfileSettings, Project } from '@/types/portfolio';

const QUERY_TIMEOUT_MS = 4000;

function createPublicReadClient() {
  if (!isSupabaseConfigured()) return null;
  const { url, anonKey } = getSupabaseEnv();
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function normalizeProject(raw: Record<string, unknown>): Project {
  const toStringArray = (val: unknown): string[] => {
    if (Array.isArray(val)) return val.filter((v): v is string => typeof v === 'string');
    return [];
  };

  return {
    id: String(raw.id ?? ''),
    slug: String(raw.slug ?? ''),
    title_es: String(raw.title_es ?? ''),
    title_en: String(raw.title_en ?? ''),
    summary_es: String(raw.summary_es ?? ''),
    summary_en: String(raw.summary_en ?? ''),
    description_es: String(raw.description_es ?? ''),
    description_en: String(raw.description_en ?? ''),
    architecture_highlights_es: toStringArray(raw.architecture_highlights_es),
    architecture_highlights_en: toStringArray(raw.architecture_highlights_en),
    tech_stack: toStringArray(raw.tech_stack),
    category: String(raw.category ?? 'Full Stack'),
    visibility_type:
      raw.visibility_type === 'private_case_study' ? 'private_case_study' : 'public_demo',
    demo_url: typeof raw.demo_url === 'string' && raw.demo_url ? raw.demo_url : null,
    repo_url: typeof raw.repo_url === 'string' && raw.repo_url ? raw.repo_url : null,
    cover_image_url:
      typeof raw.cover_image_url === 'string' && raw.cover_image_url
        ? raw.cover_image_url
        : null,
    gallery_urls: toStringArray(raw.gallery_urls),
    featured: Boolean(raw.featured),
    display_order: Number(raw.display_order ?? 0),
    published: Boolean(raw.published),
    created_at: typeof raw.created_at === 'string' ? raw.created_at : undefined,
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : undefined,
  };
}

/**
 * Obtiene los proyectos publicados desde Supabase con fallback automático
 * si el proyecto está pausado, sin env vars o responde con error/timeout.
 */
export async function getPublishedProjects(): Promise<{
  projects: Project[];
  source: 'supabase' | 'fallback';
}> {
  const client = createPublicReadClient();
  if (!client) {
    return { projects: FALLBACK_PROJECTS, source: 'fallback' };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), QUERY_TIMEOUT_MS);

    const { data, error } = await client
      .from('projects')
      .select('*')
      .eq('published', true)
      .order('display_order', { ascending: true })
      .order('featured', { ascending: false })
      .abortSignal(controller.signal);

    clearTimeout(timer);

    if (error || !data || data.length === 0) {
      return { projects: FALLBACK_PROJECTS, source: 'fallback' };
    }

    return {
      projects: data.map((row) => normalizeProject(row as Record<string, unknown>)),
      source: 'supabase',
    };
  } catch {
    return { projects: FALLBACK_PROJECTS, source: 'fallback' };
  }
}

export async function getProfileSettings(): Promise<{
  profile: ProfileSettings;
  source: 'supabase' | 'fallback';
}> {
  const client = createPublicReadClient();
  if (!client) {
    return { profile: FALLBACK_PROFILE, source: 'fallback' };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), QUERY_TIMEOUT_MS);

    const { data, error } = await client
      .from('profile_settings')
      .select('*')
      .eq('key', 'main')
      .eq('published', true)
      .abortSignal(controller.signal)
      .maybeSingle();

    clearTimeout(timer);

    if (error || !data) {
      return { profile: FALLBACK_PROFILE, source: 'fallback' };
    }

    return { profile: data as ProfileSettings, source: 'supabase' };
  } catch {
    return { profile: FALLBACK_PROFILE, source: 'fallback' };
  }
}
