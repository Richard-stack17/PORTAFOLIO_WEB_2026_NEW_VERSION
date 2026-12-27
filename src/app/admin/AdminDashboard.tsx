'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Lock,
  Globe,
  LogOut,
  Upload,
  Loader2,
  ExternalLink,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Save,
} from 'lucide-react';
import type { ProfileSettings, Project, ProjectInput, ProjectVisibility } from '@/types/portfolio';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import {
  saveProjectAction,
  deleteProjectAction,
  toggleProjectFlagAction,
  saveProfileLinksAction,
  signOutAdminAction,
} from './actions';

interface AdminDashboardProps {
  initialProjects: Project[];
  initialProfile: ProfileSettings | null;
  adminEmail: string;
  initialError: string | null;
}

const EMPTY_FORM: ProjectInput = {
  slug: '',
  title_es: '',
  title_en: '',
  summary_es: '',
  summary_en: '',
  description_es: '',
  description_en: '',
  architecture_highlights_es: [],
  architecture_highlights_en: [],
  tech_stack: [],
  category: 'Full Stack',
  visibility_type: 'public_demo',
  demo_url: null,
  repo_url: null,
  cover_image_url: null,
  gallery_urls: [],
  featured: false,
  display_order: 1,
  published: true,
};

function toLines(arr: string[]): string {
  return (arr || []).join('\n');
}

function fromLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function fromCsv(text: string): string[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function AdminDashboard({
  initialProjects,
  initialProfile,
  adminEmail,
  initialError,
}: AdminDashboardProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [githubUrl, setGithubUrl] = useState(initialProfile?.github_url ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile?.linkedin_url ?? '');
  const [cvUrl, setCvUrl] = useState(initialProfile?.cv_url ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [editing, setEditing] = useState<ProjectInput | null>(null);
  const [highlightsEsText, setHighlightsEsText] = useState('');
  const [highlightsEnText, setHighlightsEnText] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [galleryText, setGalleryText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'cover' | 'gallery' | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(initialError ? { type: 'error', message: initialError } : null);

  const showMessage = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4500);
  };

  const handleUploadCv = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showMessage('error', 'Selecciona un archivo PDF válido.');
      event.target.value = '';
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      showMessage('error', 'Supabase no está configurado para subir el CV.');
      return;
    }

    setUploadingCv(true);
    try {
      const { error } = await supabase.storage
        .from('portfolio-media')
        .upload('cv.pdf', file, { upsert: true, contentType: 'application/pdf' });

      if (error) throw error;

      const { data: pubData } = supabase.storage
        .from('portfolio-media')
        .getPublicUrl('cv.pdf');

      const versionedUrl = `${pubData.publicUrl}?v=${Date.now()}`;
      setCvUrl(versionedUrl);
      const res = await saveProfileLinksAction({
        github_url: githubUrl || null,
        linkedin_url: linkedinUrl || null,
        cv_url: versionedUrl,
      });
      if (!res.ok) {
        showMessage('error', res.error || 'CV subido, pero no se pudo guardar el enlace.');
        return;
      }
      showMessage('success', 'CV actualizado en portfolio-media/cv.pdf y conectado al botón.');
      router.refresh();
    } catch (err) {
      showMessage('error', err instanceof Error ? err.message : 'Error al subir cv.pdf.');
    } finally {
      setUploadingCv(false);
      event.target.value = '';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await saveProfileLinksAction({
        github_url: githubUrl || null,
        linkedin_url: linkedinUrl || null,
        cv_url: cvUrl || null,
      });
      if (!res.ok) {
        showMessage('error', res.error || 'No se pudo actualizar el perfil.');
        return;
      }
      showMessage('success', 'Enlaces de perfil y CV guardados.');
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const openNew = () => {
    setEditing({
      ...EMPTY_FORM,
      display_order: projects.length + 1,
    });
    setHighlightsEsText('');
    setHighlightsEnText('');
    setTechStackText('');
    setGalleryText('');
  };

  const openEdit = (p: Project) => {
    setEditing({
      id: p.id,
      slug: p.slug,
      title_es: p.title_es,
      title_en: p.title_en,
      summary_es: p.summary_es,
      summary_en: p.summary_en,
      description_es: p.description_es,
      description_en: p.description_en,
      architecture_highlights_es: p.architecture_highlights_es,
      architecture_highlights_en: p.architecture_highlights_en,
      tech_stack: p.tech_stack,
      category: p.category,
      visibility_type: p.visibility_type,
      demo_url: p.demo_url,
      repo_url: p.repo_url,
      cover_image_url: p.cover_image_url,
      gallery_urls: p.gallery_urls,
      featured: p.featured,
      display_order: p.display_order,
      published: p.published,
    });
    setHighlightsEsText(toLines(p.architecture_highlights_es));
    setHighlightsEnText(toLines(p.architecture_highlights_en));
    setTechStackText((p.tech_stack || []).join(', '));
    setGalleryText(toLines(p.gallery_urls));
  };

  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    target: 'cover' | 'gallery'
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !editing) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      showMessage('error', 'Supabase no está configurado para subir imágenes.');
      return;
    }

    setUploading(target);
    try {
      const slugFolder = (editing.slug || 'general').replace(/[^a-z0-9-]/gi, '-').toLowerCase();
      const uploadedUrls: string[] = [];

      for (const file of Array.from(files)) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
        const filePath = `projects/${slugFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await supabase.storage
          .from('portfolio-media')
          .upload(filePath, file, { upsert: true });

        if (error) {
          throw error;
        }

        const { data: pubData } = supabase.storage
          .from('portfolio-media')
          .getPublicUrl(filePath);
        uploadedUrls.push(pubData.publicUrl);
      }

      if (target === 'cover' && uploadedUrls[0]) {
        setEditing({ ...editing, cover_image_url: uploadedUrls[0] });
      } else if (target === 'gallery') {
        const merged = [...fromLines(galleryText), ...uploadedUrls];
        setGalleryText(toLines(merged));
      }
      showMessage('success', `Se subieron ${uploadedUrls.length} imagen(es) a portfolio-media.`);
    } catch (err) {
      showMessage(
        'error',
        err instanceof Error ? err.message : 'Error al subir archivo a Storage.'
      );
    } finally {
      setUploading(null);
      event.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    try {
      const payload: ProjectInput = {
        ...editing,
        architecture_highlights_es: fromLines(highlightsEsText),
        architecture_highlights_en: fromLines(highlightsEnText),
        tech_stack: fromCsv(techStackText),
        gallery_urls: fromLines(galleryText),
      };

      const res = await saveProjectAction(payload);
      if (!res.ok) {
        showMessage('error', res.error || 'No se pudo guardar el proyecto.');
        return;
      }

      showMessage('success', 'Proyecto guardado y caché ES/EN revalidada.');
      setEditing(null);
      router.refresh();
      // Sync local UI snapshot
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from('projects')
          .select('*')
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: false });
        if (data) setProjects(data as Project[]);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (project: Project, field: 'published' | 'featured') => {
    const nextValue = !project[field];
    const res = await toggleProjectFlagAction(project.id, field, nextValue);
    if (!res.ok) {
      showMessage('error', res.error || 'Error al actualizar estado.');
      return;
    }
    setProjects((prev) =>
      prev.map((item) => (item.id === project.id ? { ...item, [field]: nextValue } : item))
    );
    showMessage('success', 'Estado actualizado y caché revalidada.');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteProjectAction(deleteTarget.id);
    if (!res.ok) {
      showMessage('error', res.error || 'Error al eliminar.');
      return;
    }
    setProjects((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
    showMessage('success', 'Proyecto eliminado y caché revalidada.');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Portfolio CMS — Panel Privado
            </h1>
            <p className="text-xs text-slate-400">{adminEmail}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/es"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Ver sitio
            </Link>
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo proyecto
            </button>
            <form action={signOutAdminAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-red-500/40 hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {feedback && (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-300'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Perfil público y CV */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">Perfil público y CV</h2>
              <p className="text-xs text-slate-400">
                Actualiza enlaces sociales y reemplaza <code>cv.pdf</code> en <code>portfolio-media</code>.
              </p>
            </div>
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                <FileText className="h-3.5 w-3.5" />
                Ver CV actual
              </a>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="grid gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-medium text-slate-400">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-medium text-slate-400">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 md:col-span-4 md:justify-end">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">
                {uploadingCv ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Subir cv.pdf</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={handleUploadCv}
                />
              </label>
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {savingProfile ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Guardar perfil</span>
              </button>
            </div>
          </form>
        </section>

        <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
          <span>{projects.length} proyecto(s) registrados</span>
          <span>Bucket de medios: portfolio-media</span>
        </div>

        <div className="space-y-3">
          {projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-sm text-slate-400">
              Aún no hay proyectos en Supabase. Ejecuta <code>supabase/portfolio_schema.sql</code> o crea el primero arriba.
            </div>
          ) : (
            projects.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                    {p.cover_image_url ? (
                      <img
                        src={p.cover_image_url}
                        alt={p.title_es}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-600">
                        Sin portada
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        #{p.display_order}
                      </span>
                      <h2 className="truncate font-semibold text-white">{p.title_es}</h2>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          p.visibility_type === 'private_case_study'
                            ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        }`}
                      >
                        {p.visibility_type === 'private_case_study' ? (
                          <Lock className="h-2.5 w-2.5" />
                        ) : (
                          <Globe className="h-2.5 w-2.5" />
                        )}
                        {p.visibility_type === 'private_case_study' ? 'NDA' : 'Demo Pública'}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-400">
                      {p.category} · /{p.slug}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggle(p, 'featured')}
                    title="Destacar"
                    className={`rounded-lg border p-2 transition-colors ${
                      p.featured
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                        : 'border-slate-800 text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <Star className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(p, 'published')}
                    title={p.published ? 'Ocultar' : 'Publicar'}
                    className={`rounded-lg border p-2 transition-colors ${
                      p.published
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                        : 'border-slate-800 text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    {p.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    title="Editar"
                    className="rounded-lg border border-slate-800 p-2 text-slate-300 transition-colors hover:border-indigo-500/40 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    title="Eliminar"
                    className="rounded-lg border border-slate-800 p-2 text-slate-400 transition-colors hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal de creación / edición bilingüe */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <h2 className="text-base font-bold text-white">
                {editing.id ? 'Editar Proyecto' : 'Nuevo Proyecto'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Slug</label>
                  <input
                    required
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="mi-proyecto"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Categoría</label>
                  <input
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    placeholder="ERP / FinTech"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Orden</label>
                  <input
                    type="number"
                    value={editing.display_order}
                    onChange={(e) =>
                      setEditing({ ...editing, display_order: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Título (ES)</label>
                  <input
                    required
                    value={editing.title_es}
                    onChange={(e) => setEditing({ ...editing, title_es: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Title (EN)</label>
                  <input
                    required
                    value={editing.title_en}
                    onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Resumen (ES)</label>
                  <textarea
                    required
                    rows={2}
                    value={editing.summary_es}
                    onChange={(e) => setEditing({ ...editing, summary_es: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Summary (EN)</label>
                  <textarea
                    required
                    rows={2}
                    value={editing.summary_en}
                    onChange={(e) => setEditing({ ...editing, summary_en: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Descripción completa (ES)
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editing.description_es}
                    onChange={(e) => setEditing({ ...editing, description_es: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Full Description (EN)
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editing.description_en}
                    onChange={(e) => setEditing({ ...editing, description_en: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Logros / Arquitectura (ES, uno por línea)
                  </label>
                  <textarea
                    rows={3}
                    value={highlightsEsText}
                    onChange={(e) => setHighlightsEsText(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Architecture Highlights (EN, one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={highlightsEnText}
                    onChange={(e) => setHighlightsEnText(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Tech Stack (separado por comas)
                </label>
                <input
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  placeholder="Next.js 16, Supabase, TypeScript"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Visibilidad
                  </label>
                  <div className="flex gap-2">
                    {(['public_demo', 'private_case_study'] as ProjectVisibility[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setEditing({ ...editing, visibility_type: v })}
                        className={`flex-1 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                          editing.visibility_type === v
                            ? v === 'public_demo'
                              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                              : 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                            : 'border-slate-700 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {v === 'public_demo' ? 'Demo' : 'NDA'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    URL Demo (solo pública)
                  </label>
                  <input
                    disabled={editing.visibility_type === 'private_case_study'}
                    value={editing.demo_url || ''}
                    onChange={(e) => setEditing({ ...editing, demo_url: e.target.value || null })}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white disabled:opacity-40"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    URL Repositorio
                  </label>
                  <input
                    value={editing.repo_url || ''}
                    onChange={(e) => setEditing({ ...editing, repo_url: e.target.value || null })}
                    placeholder="https://github.com/..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Imagen de portada
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={editing.cover_image_url || ''}
                      onChange={(e) =>
                        setEditing({ ...editing, cover_image_url: e.target.value || null })
                      }
                      placeholder="https://... o /img/..."
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">
                      {uploading === 'cover' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>Subir</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e, 'cover')}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-medium text-slate-400">
                    <span>Galería (URLs por línea)</span>
                    <label className="inline-flex cursor-pointer items-center gap-1 text-indigo-400 hover:text-indigo-300">
                      {uploading === 'gallery' ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Upload className="h-3 w-3" />
                      )}
                      <span>Subir varias</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handleUpload(e, 'gallery')}
                      />
                    </label>
                  </label>
                  <textarea
                    rows={2}
                    value={galleryText}
                    onChange={(e) => setGalleryText(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-950"
                  />
                  Destacado
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-950"
                  />
                  Publicado (visible en portafolio)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Guardar y revalidar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Eliminar proyecto</h3>
            <p className="mt-2 text-sm text-slate-400">
              ¿Confirmas eliminar <span className="font-semibold text-white">{deleteTarget.title_es}</span>? Esta acción es irreversible.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
