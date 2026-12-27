'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getAdminEmail } from '@/lib/supabase/config';
import type { ProfileSettingsLinksInput, ProjectInput } from '@/types/portfolio';

async function requireAdminSession() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase no está configurado en este entorno.');
  }
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email || user.email.toLowerCase() !== getAdminEmail()) {
    throw new Error('No autorizado. Inicia sesión con la cuenta de administrador.');
  }
  return { supabase, user };
}

function revalidatePortfolioPaths() {
  revalidatePath('/es');
  revalidatePath('/en');
  revalidatePath('/admin');
  revalidatePath('/', 'layout');
}

export async function saveProjectAction(
  input: ProjectInput
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdminSession();

    const cleanSlug = input.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!cleanSlug) {
      return { ok: false, error: 'El slug es obligatorio.' };
    }

    const row = {
      slug: cleanSlug,
      title_es: input.title_es.trim(),
      title_en: input.title_en.trim(),
      summary_es: input.summary_es.trim(),
      summary_en: input.summary_en.trim(),
      description_es: input.description_es.trim(),
      description_en: input.description_en.trim(),
      architecture_highlights_es: input.architecture_highlights_es.filter(Boolean),
      architecture_highlights_en: input.architecture_highlights_en.filter(Boolean),
      tech_stack: input.tech_stack.filter(Boolean),
      category: input.category.trim() || 'Full Stack',
      visibility_type: input.visibility_type,
      demo_url:
        input.visibility_type === 'public_demo' && input.demo_url?.trim()
          ? input.demo_url.trim()
          : null,
      repo_url: input.repo_url?.trim() || null,
      cover_image_url: input.cover_image_url?.trim() || null,
      gallery_urls: input.gallery_urls.filter(Boolean),
      featured: Boolean(input.featured),
      display_order: Number(input.display_order) || 0,
      published: Boolean(input.published),
    };

    if (input.id) {
      const { error } = await supabase.from('projects').update(row).eq('id', input.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase.from('projects').insert(row);
      if (error) return { ok: false, error: error.message };
    }

    revalidatePortfolioPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error al guardar el proyecto.',
    };
  }
}

export async function deleteProjectAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdminSession();
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidatePortfolioPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error al eliminar el proyecto.',
    };
  }
}

export async function toggleProjectFlagAction(
  id: string,
  field: 'published' | 'featured',
  value: boolean
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdminSession();
    const { error } = await supabase
      .from('projects')
      .update({ [field]: value })
      .eq('id', id);
    if (error) return { ok: false, error: error.message };
    revalidatePortfolioPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error al actualizar el estado.',
    };
  }
}

export async function saveProfileLinksAction(
  input: ProfileSettingsLinksInput
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { supabase } = await requireAdminSession();

    const sanitizeUrl = (value: string | null): string | null => {
      const trimmed = value?.trim() || '';
      if (!trimmed) return null;
      if (!/^https?:\/\//i.test(trimmed)) {
        throw new Error(`URL inválida: ${trimmed}. Usa https://...`);
      }
      return trimmed;
    };

    const payload = {
      github_url: sanitizeUrl(input.github_url),
      linkedin_url: sanitizeUrl(input.linkedin_url),
      cv_url: sanitizeUrl(input.cv_url),
    };

    const { error } = await supabase
      .from('profile_settings')
      .update(payload)
      .eq('key', 'main');

    if (error) return { ok: false, error: error.message };

    revalidatePortfolioPaths();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error al actualizar el perfil.',
    };
  }
}

export async function signOutAdminAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}
