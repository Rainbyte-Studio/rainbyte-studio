export type ProjectCategoryKey = 'web' | 'branding' | 'applications' | 'interactive';

export type ProjectCategory = 'all' | ProjectCategoryKey;

export type ImportStatus = 'verified' | 'pending' | 'manual_asset_needed';

export type ProjectVisibility = 'published' | 'draft';

export type Language = 'en' | 'el';

export interface LocalizedProjectContent {
  subtitle: string;
  categoryLabel: string;
  overview: string;
  clientContext: string;
  creativeObjective?: string;
  designApproach?: string;
  deliverables: string[];
  servicesProvided: string[];
  role?: string;
  timeline?: string;
  highlights?: string[];
  studioUse?: string;
}

/** Public product stage. Leave undefined when not confirmed by the owner. */
export type ProjectStatus = 'live' | 'beta' | 'in-development';

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProjectCategoryKey;
  categories?: ProjectCategoryKey[];
  categoryLabel: string;
  year?: string;
  client: string;
  location: string;
  behanceUrl: string;
  projectUrl?: string;
  featured: boolean;
  visibility: ProjectVisibility;
  published: boolean;
  importStatus: ImportStatus;
  sourceAttribution: string;
  coverImage?: string;
  galleryImages: string[];
  overview: string;
  clientContext: string;
  challenge?: string;
  solution?: string;
  deliverables: string[];
  technologies: string[];
  themeColor: string;
  artKey?: string;
  /**
   * 'live-demo' marks in-house products whose public visual is a code-driven
   * animated preview (keyed by artKey) instead of uploaded images.
   */
  mediaKind?: 'image' | 'live-demo';
  /** Product stage badge (e.g. Beta). Shown only when set. */
  status?: ProjectStatus;
  /**
   * Where "Join the waitlist" sends visitors: the product's own sign-up or
   * waitlist page. Beta sign-ups never go through the studio inquiry/CRM.
   * The button is hidden until this is set.
   */
  betaSignupUrl?: string;
  /** Optional case-study facts; each renders only when provided. */
  role?: string;
  timeline?: string;
  /** Key decisions / highlights for the case study. */
  highlights?: string[];
  /**
   * How Rainbyte Studio itself uses this product. Only set when the owner has
   * confirmed real, current use; never aspirational.
   */
  studioUse?: string;
  el?: LocalizedProjectContent;
}

export interface RelatedProjectLink {
  id: string;
  title: string;
  categoryLabel: string;
}

export interface ServiceDetail {
  id: string;
  number: string;
  title: string;
  headline: string;
  description: string;
  capabilities: string[];
  clientValue: string;
  deliverables: string[];
  technologies: string[];
  idealFor: string;
  ctaLabel: string;
  relatedProjects: RelatedProjectLink[];
  capabilityNote?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  website?: string; // honeypot
  mathAnswer: string;
}
