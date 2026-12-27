export type ProjectVisibility = 'public_demo' | 'private_case_study';

export interface Project {
  id: string;
  slug: string;
  title_es: string;
  title_en: string;
  summary_es: string;
  summary_en: string;
  description_es: string;
  description_en: string;
  architecture_highlights_es: string[];
  architecture_highlights_en: string[];
  tech_stack: string[];
  category: string;
  visibility_type: ProjectVisibility;
  demo_url: string | null;
  repo_url: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  featured: boolean;
  display_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectInput {
  id?: string;
  slug: string;
  title_es: string;
  title_en: string;
  summary_es: string;
  summary_en: string;
  description_es: string;
  description_en: string;
  architecture_highlights_es: string[];
  architecture_highlights_en: string[];
  tech_stack: string[];
  category: string;
  visibility_type: ProjectVisibility;
  demo_url: string | null;
  repo_url: string | null;
  cover_image_url: string | null;
  gallery_urls: string[];
  featured: boolean;
  display_order: number;
  published: boolean;
}

export interface ProfileSettings {
  id?: string;
  key: string;
  full_name: string;
  headline_es: string;
  headline_en: string;
  bio_es: string;
  bio_en: string;
  location: string | null;
  email: string | null;
  phone: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  cv_url?: string | null;
  available_for_work: boolean;
  published: boolean;
  updated_at?: string;
}

export interface ProfileSettingsLinksInput {
  github_url: string | null;
  linkedin_url: string | null;
  cv_url: string | null;
}
