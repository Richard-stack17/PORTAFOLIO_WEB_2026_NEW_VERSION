'use client';

import { useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Lock,
  Globe,
  ExternalLink,
  Code2,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import type { Project } from '@/types/portfolio';

interface ProjectsProps {
  projects: Project[];
  locale: string;
}

export default function Projects({ projects, locale }: ProjectsProps) {
  const isEn = locale === 'en';
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const getGallery = (p: Project): string[] => {
    if (p.gallery_urls && p.gallery_urls.length > 0) return p.gallery_urls;
    if (p.cover_image_url) return [p.cover_image_url];
    return [];
  };

  const openGallery = (project: Project) => {
    const imgs = getGallery(project);
    if (imgs.length === 0) return;
    setSelectedProject(project);
    setCurrentImageIndex(0);
    document.body.style.overflow = 'hidden';
  };

  const closeGallery = () => {
    setSelectedProject(null);
    document.body.style.overflow = 'auto';
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedProject) return;
    const imgs = getGallery(selectedProject);
    setCurrentImageIndex((prev) => (prev + 1) % imgs.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedProject) return;
    const imgs = getGallery(selectedProject);
    setCurrentImageIndex((prev) => (prev - 1 + imgs.length) % imgs.length);
  };

  const selectedImages = selectedProject ? getGallery(selectedProject) : [];

  return (
    <section id="projects" className="py-24 bg-muted/30">
      <div className="container mx-auto px-6 max-w-6xl" data-aos="fade-up">
        <div className="mb-16 text-center lg:text-left">
          <h2 className="text-sm font-bold tracking-widest text-primary uppercase mb-3">
            {isEn ? 'Featured Projects' : 'Proyectos Destacados'}
          </h2>
          <div className="h-px bg-border w-full max-w-md mx-auto lg:mx-0" />
        </div>

        <div className="space-y-24">
          {projects.map((project, i) => {
            const isPrivate = project.visibility_type === 'private_case_study';
            const title = isEn ? project.title_en : project.title_es;
            const summary = isEn ? project.summary_en : project.summary_es;
            const description = isEn ? project.description_en : project.description_es;
            const highlights = isEn
              ? project.architecture_highlights_en
              : project.architecture_highlights_es;
            const images = getGallery(project);
            const cover = project.cover_image_url || images[0];

            return (
              <article
                key={project.id || project.slug}
                className="group grid lg:grid-cols-12 gap-10 items-start"
              >
                {/* Media / Gallery Area */}
                <div
                  className={`lg:col-span-7 bg-muted border border-border rounded-xl aspect-video relative overflow-hidden cursor-zoom-in ${
                    i % 2 !== 0 ? 'lg:order-2' : ''
                  }`}
                  onClick={() => openGallery(project)}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                      {isEn ? 'Architecture Preview' : 'Vista previa de arquitectura'}
                    </div>
                  )}

                  {/* Visibility overlay badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur-md border shadow-sm ${
                        isPrivate
                          ? 'bg-slate-950/80 border-amber-400/40 text-amber-300'
                          : 'bg-slate-950/80 border-emerald-400/40 text-emerald-300'
                      }`}
                    >
                      {isPrivate ? <Lock size={12} /> : <Globe size={12} />}
                      {isPrivate
                        ? isEn
                          ? 'Private Case Study (NDA)'
                          : 'Caso de Estudio Privado (NDA)'
                        : isEn
                          ? 'Public Interactive Demo'
                          : 'Demo Interactiva Pública'}
                    </span>
                  </div>

                  <div className="absolute inset-0 bg-black/5 group-hover:bg-black/25 transition-colors duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="bg-white/90 dark:bg-black/80 p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <Maximize2 size={22} className="text-primary" />
                    </div>
                  </div>

                  {images.length > 1 && (
                    <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-xs backdrop-blur-sm">
                      +{images.length - 1} {isEn ? 'images' : 'imágenes'}
                    </div>
                  )}
                </div>

                {/* Details Area */}
                <div className={`lg:col-span-5 space-y-5 ${i % 2 !== 0 ? 'lg:order-1' : ''}`}>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold tracking-widest text-primary uppercase">
                        {project.category}
                      </p>
                      {project.featured && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                          {isEn ? 'Featured' : 'Destacado'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-3xl font-bold tracking-tight text-foreground">{title}</h3>
                    <p className="text-sm font-medium text-foreground/85 leading-relaxed">
                      {summary}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                  </div>

                  {/* Architecture highlights */}
                  {highlights.length > 0 && (
                    <div
                      className={`p-4 rounded-xl border shadow-sm space-y-2.5 ${
                        isPrivate
                          ? 'bg-amber-500/5 border-amber-500/20'
                          : 'bg-primary/5 border-primary/20'
                      }`}
                    >
                      <p
                        className={`flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] ${
                          isPrivate ? 'text-amber-500' : 'text-primary'
                        }`}
                      >
                        <Layers size={13} />
                        {isEn ? 'Architecture & Highlights' : 'Arquitectura y Logros'}
                      </p>
                      <ul className="space-y-1.5">
                        {highlights.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs text-foreground/90 leading-relaxed"
                          >
                            <CheckCircle2
                              size={13}
                              className={`mt-0.5 shrink-0 ${
                                isPrivate ? 'text-amber-500' : 'text-primary'
                              }`}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tech stack */}
                  {project.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-background border border-border text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action buttons: differentiated strictly for public_demo vs private_case_study */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {!isPrivate && project.demo_url && (
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90"
                      >
                        <ExternalLink size={14} />
                        {isEn ? 'Try Interactive Demo' : 'Probar Demo'}
                      </a>
                    )}

                    {project.repo_url && (
                      <a
                        href={project.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                      >
                        <Code2 size={14} />
                        {isEn ? 'View Code' : 'Ver Código'}
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => openGallery(project)}
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-bold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      <Maximize2 size={14} />
                      {isPrivate
                        ? isEn
                          ? 'View Architecture & Gallery'
                          : 'Ver Arquitectura y Galería'
                        : isEn
                          ? 'Open Gallery'
                          : 'Ver Galería'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Gallery Lightbox Modal */}
      {selectedProject !== null && selectedImages.length > 0 && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 animate-in fade-in duration-300"
          onClick={closeGallery}
        >
          <button
            type="button"
            className="absolute top-6 right-6 p-2 text-white/70 hover:text-white transition-colors"
            onClick={closeGallery}
            aria-label={isEn ? 'Close gallery' : 'Cerrar galería'}
          >
            <X size={32} />
          </button>

          <div className="relative w-full max-w-5xl px-4 flex items-center justify-center gap-4">
            {selectedImages.length > 1 && (
              <button
                type="button"
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all flex-shrink-0"
                onClick={prevImage}
              >
                <ChevronLeft size={32} />
              </button>
            )}

            <div className="relative w-full aspect-video md:aspect-[16/10] overflow-hidden rounded-lg shadow-2xl bg-slate-900 flex items-center justify-center">
              <img
                src={selectedImages[currentImageIndex]}
                alt={isEn ? selectedProject.title_en : selectedProject.title_es}
                className="max-w-full max-h-full object-contain select-none"
                onClick={(e) => e.stopPropagation()}
              />

              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/60 text-white/90 px-4 py-2 rounded-full text-sm backdrop-blur-md border border-white/10">
                {currentImageIndex + 1} / {selectedImages.length}
              </div>
            </div>

            {selectedImages.length > 1 && (
              <button
                type="button"
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all flex-shrink-0"
                onClick={nextImage}
              >
                <ChevronRight size={32} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
