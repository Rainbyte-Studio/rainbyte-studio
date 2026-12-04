import { splitLocalePath } from '../seo/locale.ts';
import type {
  ContactFormData,
  Language,
  Project,
  ProjectCategory,
  ProjectCategoryKey,
} from '../types/portfolio.ts';
import { CONTACT_EMAILS } from '../data/projects.ts';

export const VALID_CATEGORIES: ProjectCategory[] = [
  'all',
  'web',
  'branding',
  'applications',
  'interactive',
];

const VALID_VIEWS = new Set(['home', 'work', 'services', 'studio', 'contact', 'privacy']);

const CATEGORY_URL_ALIASES: Record<string, ProjectCategory> = {
  all: 'all',
  web: 'web',
  'web-design': 'web',
  branding: 'branding',
  applications: 'applications',
  'digital-products': 'applications',
  interactive: 'interactive',
  games: 'interactive',
  'games-interactive': 'interactive',
};

const CATEGORY_SEARCH_KEYWORDS: Record<ProjectCategoryKey, string[]> = {
  web: [
    'web',
    'website',
    'web design',
    'e-commerce',
    'eshop',
    'e-shop',
    'ιστοσελίδα',
    'ιστοσελίδων',
    'σχεδιασμός ιστοσελίδων',
    'ηλεκτρονικό κατάστημα',
  ],
  branding: [
    'branding',
    'brand identity',
    'logo',
    'visual identity',
    'print',
    'εταιρική ταυτότητα',
    'οπτική ταυτότητα',
    'λογότυπο',
    'έντυπο',
  ],
  applications: [
    'applications',
    'digital products',
    'app',
    'software',
    'ui/ux',
    'dashboard',
    'interface',
    'ψηφιακά προϊόντα',
    'εφαρμογές',
    'λογισμικό',
    'διεπαφή',
  ],
  interactive: [
    'interactive',
    'games',
    'game design',
    'unity',
    'mobile game',
    'gameplay',
    'παιχνίδια',
    'διαδραστικές εμπειρίες',
  ],
};

const SQUARE_CONTAIN_GALLERY_ASSETS = new Set([
  '/assets/projects/agricare/logo_primary.png',
  '/assets/projects/microlab/symbol.png',
]);

/**
 * Determines whether a project record is published and eligible for public display.
 * Draft projects (`visibility === 'draft'` or `published === false`) are excluded from all public views.
 */
export function isProjectPublished(project: Project): boolean {
  return project.visibility === 'published' && project.published !== false;
}

/**
 * Returns only the published projects from a given list.
 */
export function getPublishedProjects(projects: Project[]): Project[] {
  return projects.filter(isProjectPublished);
}

export interface WorkMenuItem {
  id: string;
  title: string;
  subtitle: string;
}

/**
 * Items of the navbar Work menu: published projects only, in catalog order,
 * with the localized subtitle. Unpublished projects never appear.
 */
export function getWorkMenuItems(
  projects: Project[],
  language: 'en' | 'el'
): WorkMenuItem[] {
  return getPublishedProjects(projects).map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: (language === 'el' && p.el?.subtitle) || p.subtitle,
  }));
}

/**
 * Returns the verified categories a project belongs to.
 * Supports single-category and multi-category projects.
 */
export function getProjectCategories(project: Project): ProjectCategoryKey[] {
  if (project.categories && project.categories.length > 0) {
    return Array.from(new Set([project.category, ...project.categories]));
  }
  return [project.category];
}

/**
 * Returns the appropriate object-fit and object-position classes for a project's cover image.
 * All 14 verified project cover images are centered studio mockups or brand plates, so
 * `object-cover object-center` prevents laptop keyboards, tablets, phones, and emblems from being clipped.
 */
export function getProjectCoverFitClass(_project: Project): string {
  return 'object-cover object-center';
}

/**
 * Returns the appropriate object-fit and object-position classes for a gallery image.
 * - Square 1:1 logo/symbol plates use `object-contain` with padding so the mark is never clipped.
 * - Browser page screenshots (`screenshot_*.png`) use `object-cover object-top` to preserve top navigation bars.
 * - Studio hardware/print mockups use `object-cover object-center`.
 */
export function getGalleryImageFitClass(
  _project: Project,
  imageUrl: string
): string {
  if (SQUARE_CONTAIN_GALLERY_ASSETS.has(imageUrl)) {
    return 'object-contain object-center p-6 sm:p-12 bg-white dark:bg-[#141518]';
  }
  if (imageUrl.includes('/screenshot_')) {
    return 'object-cover object-top';
  }
  return 'object-cover object-center';
}

export type ProjectAssetStatus =
  | 'COMPLETE'
  | 'PARTIAL'
  | 'PLACEHOLDER ONLY'
  | 'LIVE DEMO'
  | 'BROKEN';

export type MissingAssetType =
  | 'cover image'
  | 'detail hero image'
  | 'gallery images';

export interface ProjectAssetAuditResult {
  projectId: string;
  title: string;
  hasRealCover: boolean;
  hasRealDetailHero: boolean;
  hasRealGallery: boolean;
  galleryCount: number;
  missingAssets: MissingAssetType[];
  status: ProjectAssetStatus;
  isVisuallyVerified: boolean;
}

/**
 * Strictly audits a project's visual assets according to the Rainbyte Studio QA rules:
 * - COMPLETE: real cover image, real detail hero visual, and at least one real gallery image confirmed.
 * - PARTIAL: real cover image and real detail hero visual confirmed, but gallery images are missing.
 * - PLACEHOLDER ONLY: no real visuals available (`importStatus === 'manual_asset_needed'`).
 * - LIVE DEMO: verified in-house product presented through a code-driven animated preview
 *   (`mediaKind === 'live-demo'` with an `artKey`), with no uploaded images.
 * - BROKEN: marked verified without a valid real cover image or contains invalid asset paths.
 */
export function auditProjectAssets(project: Project): ProjectAssetAuditResult {
  const expectedFolderPrefix = `/assets/projects/`;
  const hasValidCoverPath = Boolean(
    project.coverImage &&
      project.coverImage.startsWith(expectedFolderPrefix) &&
      /\.(png|jpg|jpeg|webp)$/i.test(project.coverImage)
  );
  const hasValidGalleryPaths =
    Array.isArray(project.galleryImages) &&
    project.galleryImages.every(
      (img) =>
        typeof img === 'string' &&
        img.startsWith(expectedFolderPrefix) &&
        /\.(png|jpg|jpeg|webp)$/i.test(img)
    );

  const hasRealCover =
    project.importStatus === 'verified' && hasValidCoverPath;
  const hasRealDetailHero = hasRealCover;
  const hasRealGallery =
    hasRealCover && hasValidGalleryPaths && project.galleryImages.length > 0;

  const missingAssets: MissingAssetType[] = [];
  if (!hasRealCover) {
    missingAssets.push('cover image');
  }
  if (!hasRealDetailHero) {
    missingAssets.push('detail hero image');
  }
  if (!hasRealGallery) {
    missingAssets.push('gallery images');
  }

  const isLiveDemo =
    project.mediaKind === 'live-demo' &&
    Boolean(project.artKey) &&
    project.importStatus === 'verified' &&
    !project.coverImage &&
    hasValidGalleryPaths;

  if (isLiveDemo) {
    return {
      projectId: project.id,
      title: project.title,
      hasRealCover: false,
      hasRealDetailHero: true,
      hasRealGallery: false,
      galleryCount: 0,
      missingAssets: [],
      status: 'LIVE DEMO',
      isVisuallyVerified: true,
    };
  }

  let status: ProjectAssetStatus;
  if (
    !hasValidGalleryPaths ||
    (project.importStatus === 'verified' && !hasValidCoverPath) ||
    (project.importStatus === 'manual_asset_needed' && hasValidCoverPath)
  ) {
    status = 'BROKEN';
  } else if (hasRealCover && hasRealDetailHero && hasRealGallery) {
    status = 'COMPLETE';
  } else if (hasRealCover && hasRealDetailHero && !hasRealGallery) {
    status = 'PARTIAL';
  } else {
    status = 'PLACEHOLDER ONLY';
  }

  return {
    projectId: project.id,
    title: project.title,
    hasRealCover,
    hasRealDetailHero,
    hasRealGallery,
    galleryCount: hasRealGallery ? project.galleryImages.length : 0,
    missingAssets,
    status,
    isVisuallyVerified: status === 'COMPLETE' || status === 'PARTIAL',
  };
}

/**
 * Audits all projects in the portfolio and returns per-project results.
 */
export function auditPortfolioAssets(
  projects: Project[]
): ProjectAssetAuditResult[] {
  return projects.map((project) => auditProjectAssets(project));
}


/**
 * Localized user-facing label for a single category key.
 */
export function getCategoryDisplayLabel(
  category: ProjectCategoryKey,
  language: Language
): string {
  const labels: Record<Language, Record<ProjectCategoryKey, string>> = {
    en: {
      web: 'Web Design',
      branding: 'Branding',
      applications: 'Digital Products',
      interactive: 'Games & Interactive',
    },
    el: {
      web: 'Σχεδιασμός Ιστοσελίδων',
      branding: 'Εταιρική Ταυτότητα',
      applications: 'Ψηφιακά Προϊόντα',
      interactive: 'Παιχνίδια & Διαδραστικές Εμπειρίες',
    },
  };
  return labels[language][category];
}

/**
 * Checks whether a project matches a selected portfolio filter category.
 */
export function projectMatchesCategory(
  project: Project,
  category: ProjectCategory
): boolean {
  if (category === 'all') return true;
  return getProjectCategories(project).includes(category);
}

/**
 * Returns the exact count of published projects matching a given filter category.
 */
export function getCategoryCount(
  projects: Project[],
  category: ProjectCategory
): number {
  return getPublishedProjects(projects).filter((p) =>
    projectMatchesCategory(p, category)
  ).length;
}

/**
 * Normalizes text for case-insensitive and Greek/Latin diacritic-insensitive matching.
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Filters and searches published projects across verified fields in both English and Greek.
 * Draft projects are strictly excluded.
 */
export function filterAndSearchProjects(
  projects: Project[],
  category: ProjectCategory,
  searchQuery: string
): Project[] {
  const normalizedQuery = normalizeSearchText(searchQuery);
  const publishedProjects = getPublishedProjects(projects);

  return publishedProjects.filter((project) => {
    if (!projectMatchesCategory(project, category)) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const categories = getProjectCategories(project);
    const categoryKeywords = categories.flatMap(
      (cat) => CATEGORY_SEARCH_KEYWORDS[cat] || []
    );

    const searchableFields: string[] = [
      project.title,
      project.slug,
      project.subtitle,
      project.categoryLabel,
      project.client,
      project.location,
      project.year || '',
      project.overview,
      project.clientContext,
      ...project.deliverables,
      ...project.technologies,
      ...categoryKeywords,
      ...(project.el
        ? [
            project.el.subtitle,
            project.el.categoryLabel,
            project.el.overview,
            project.el.clientContext,
            ...project.el.deliverables,
            ...project.el.servicesProvided,
          ]
        : []),
    ];

    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const normalizedCorpus = searchableFields
      .map((field) => normalizeSearchText(field))
      .join(' ');

    return tokens.every((token) => normalizedCorpus.includes(token));
  });
}

export interface RelatedProjectMatch {
  project: Project;
  score: number;
  sharedCategories: ProjectCategoryKey[];
  sharedServices: string[];
}

/**
 * Deterministic, explainable related-project recommendation engine.
 * Prioritizes shared client continuity, shared categories, and shared services/technologies.
 * Excludes the current project and prevents duplicates.
 */
export function getRelatedProjects(
  currentProject: Project,
  allProjects: Project[],
  limit = 3
): RelatedProjectMatch[] {
  const publishedProjects = getPublishedProjects(allProjects);
  const currentCategories = getProjectCategories(currentProject);
  const currentServices = new Set(
    currentProject.technologies.map((t) => normalizeSearchText(t))
  );
  const currentDeliverablesWords = new Set(
    currentProject.deliverables
      .flatMap((d) => normalizeSearchText(d).split(/\W+/))
      .filter((w) => w.length > 3)
  );

  const seenIds = new Set<string>([currentProject.id]);
  const scored: {
    match: RelatedProjectMatch;
    originalIndex: number;
  }[] = [];

  publishedProjects.forEach((candidate, index) => {
    if (seenIds.has(candidate.id)) return;
    seenIds.add(candidate.id);

    const candidateCategories = getProjectCategories(candidate);
    const sharedCategories = candidateCategories.filter((cat) =>
      currentCategories.includes(cat)
    );

    const sharedServices = candidate.technologies.filter((tech) =>
      currentServices.has(normalizeSearchText(tech))
    );

    let score = 0;

    // 1. Primary category match
    if (candidate.category === currentProject.category) {
      score += 10;
    }

    // 2. Shared multi-category overlap
    score += sharedCategories.length * 6;

    // 3. Shared services / technologies
    score += sharedServices.length * 4;

    // 4. Shared client organization (e.g., adaptiveLab or NEMEP Shipyard)
    if (
      candidate.client &&
      currentProject.client &&
      normalizeSearchText(candidate.client) ===
        normalizeSearchText(currentProject.client) &&
      normalizeSearchText(candidate.client) !== 'rainbyte studio'
    ) {
      score += 40;
    }

    // 5. Shared deliverable keywords
    const candidateDeliverablesWords = candidate.deliverables
      .flatMap((d) => normalizeSearchText(d).split(/\W+/))
      .filter((w) => w.length > 3);
    const sharedDeliverableKeywordCount = new Set(
      candidateDeliverablesWords.filter((w) => currentDeliverablesWords.has(w))
    ).size;
    score += Math.min(sharedDeliverableKeywordCount, 3);

    if (score > 0) {
      scored.push({
        match: {
          project: candidate,
          score,
          sharedCategories,
          sharedServices,
        },
        originalIndex: index,
      });
    }
  });

  scored.sort((a, b) => {
    if (b.match.score !== a.match.score) {
      return b.match.score - a.match.score;
    }
    if (a.match.project.featured !== b.match.project.featured) {
      return a.match.project.featured ? -1 : 1;
    }
    return a.originalIndex - b.originalIndex;
  });

  return scored.slice(0, limit).map((item) => item.match);
}

/**
 * Returns deterministic Previous and Next projects based on the published portfolio dataset order.
 * Draft projects are strictly excluded from navigation.
 */
export function getAdjacentProjects(
  projectId: string,
  allProjects: Project[]
): {
  previous: Project;
  next: Project;
  currentIndex: number;
  total: number;
} {
  const publishedProjects = getPublishedProjects(allProjects);
  const total = publishedProjects.length;
  const foundIndex = publishedProjects.findIndex((p) => p.id === projectId);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;
  const previousIndex = (currentIndex - 1 + total) % total;
  const nextIndex = (currentIndex + 1) % total;

  return {
    previous: publishedProjects[previousIndex],
    next: publishedProjects[nextIndex],
    currentIndex,
    total,
  };
}

/**
 * Computes balanced asymmetric editorial grid layout spans for desktop (12-col) and tablet (2-col)
 * so that every row is visually complete without orphan gaps.
 */
export function getEditorialGridItemLayout(
  index: number,
  total: number
): {
  spanClass: string;
  layout: 'hero' | 'wide' | 'compact' | 'standard';
} {
  if (total <= 1) {
    return {
      spanClass: 'md:col-span-2 lg:col-span-12',
      layout: 'hero',
    };
  }

  // Build row templates of item counts (2 or 3 items per desktop 12-col row) that sum to `total`
  const rowSizes: number[] = [];
  let remaining = total;
  let step = 0;

  while (remaining > 0) {
    if (remaining === 1) {
      if (rowSizes.length > 0 && rowSizes[rowSizes.length - 1] === 2) {
        rowSizes[rowSizes.length - 1] = 3;
      } else if (rowSizes.length > 0 && rowSizes[rowSizes.length - 1] === 3) {
        rowSizes[rowSizes.length - 1] = 2;
        rowSizes.push(2);
      } else {
        rowSizes.push(1);
      }
      remaining = 0;
    } else if (remaining === 2) {
      rowSizes.push(2);
      remaining = 0;
    } else if (remaining === 3) {
      rowSizes.push(3);
      remaining = 0;
    } else if (remaining === 4) {
      rowSizes.push(2, 2);
      remaining = 0;
    } else {
      // Alternate between 2-up asymmetric rows and 3-up editorial rows
      const size = step % 2 === 0 ? 2 : 3;
      rowSizes.push(size);
      remaining -= size;
      step++;
    }
  }

  // Locate which desktop row and column this item belongs to
  let cursor = 0;
  let desktopSpan = 'lg:col-span-4';
  let layout: 'hero' | 'wide' | 'compact' | 'standard' = 'standard';
  let twoUpRowCounter = 0;

  for (let r = 0; r < rowSizes.length; r++) {
    const size = rowSizes[r];
    if (index >= cursor && index < cursor + size) {
      const colIndex = index - cursor;
      if (size === 1) {
        desktopSpan = 'lg:col-span-12';
        layout = 'hero';
      } else if (size === 2) {
        const isWideFirst = twoUpRowCounter % 2 === 0;
        if ((isWideFirst && colIndex === 0) || (!isWideFirst && colIndex === 1)) {
          desktopSpan = 'lg:col-span-7';
          layout = 'wide';
        } else {
          desktopSpan = 'lg:col-span-5';
          layout = 'compact';
        }
      } else {
        desktopSpan = 'lg:col-span-4';
        layout = 'standard';
      }
      break;
    }
    if (size === 2) {
      twoUpRowCounter++;
    }
    cursor += size;
  }

  // On tablet (2-column grid), if total is odd and > 1, make the lead card span 2 columns
  const tabletSpan =
    total > 1 && total % 2 === 1 && index === 0 ? 'md:col-span-2' : 'md:col-span-1';

  return {
    spanClass: `${tabletSpan} ${desktopSpan}`,
    layout,
  };
}

/**
 * Validates and normalizes a category URL query parameter.
 */
export function normalizeCategoryParam(raw: string | null | undefined): ProjectCategory {
  if (!raw) return 'all';
  const cleaned = raw.toLowerCase().trim();
  return CATEGORY_URL_ALIASES[cleaned] || 'all';
}

export interface ParsedExplorerRoute {
  view: string;
  projectId?: string;
  category: ProjectCategory;
  search: string;
}

/**
 * Checks whether a path segment corresponds to a valid application route rather than an in-page anchor ID.
 */
function isValidRoutePath(pathCandidate: string): boolean {
  if (!pathCandidate) return false;
  if (VALID_VIEWS.has(pathCandidate)) return true;
  if (pathCandidate.startsWith('project/') || pathCandidate.startsWith('work/')) {
    return true;
  }
  return false;
}

/**
 * Parses both pathname/search URLs (e.g. `/work?category=branding&search=playlab`, `/project/playlab`, `/work/playlab`)
 * and hash URLs (e.g. `#work?category=branding`, `#project/playlab`) into a unified route state.
 * Strictly prevents public access to draft projects by resolving only published projects.
 * Ignores in-page anchor hashes (e.g. `#contact-form-section`, `#site-footer`) so anchor scrolling
 * never resets the active route.
 */
export function parseExplorerRoute(
  pathname: string,
  search: string,
  hash: string,
  projects: Project[]
): ParsedExplorerRoute {
  const publishedProjects = getPublishedProjects(projects);
  // The `/el` language prefix is not part of the route.
  let rawPath = splitLocalePath(pathname).path.replace(/^\/+|\/+$/g, '').trim();
  let queryString = search.startsWith('?') ? search.slice(1) : search;

  const cleanHash = hash.replace(/^#\/?/, '').trim();
  if (cleanHash) {
    const [hashPathRaw, hashQuery] = cleanHash.split('?');
    const hashPath = (hashPathRaw || '').replace(/^\/+|\/+$/g, '').trim();
    if (isValidRoutePath(hashPath)) {
      rawPath = hashPath;
      if (hashQuery !== undefined) {
        queryString = hashQuery;
      }
    }
  }

  const params = new URLSearchParams(queryString);
  const category = normalizeCategoryParam(params.get('category'));
  const searchParam = (params.get('search') || '').trim().slice(0, 100);

  if (!rawPath || rawPath === 'home') {
    return { view: 'home', category, search: searchParam };
  }

  if (rawPath.startsWith('project/') || rawPath.startsWith('work/')) {
    const prefix = rawPath.startsWith('project/') ? 'project/' : 'work/';
    let idOrSlug: string;
    try {
      idOrSlug = decodeURIComponent(rawPath.slice(prefix.length).trim());
    } catch {
      // Malformed percent-encoding (e.g. "%E0%A4%A"): treat as an unknown
      // project so the router falls back to Work instead of crashing.
      idOrSlug = '';
    }
    const matched = publishedProjects.find(
      (p) => p.id === idOrSlug || p.slug === idOrSlug
    );
    if (matched) {
      return {
        view: 'project',
        projectId: matched.id,
        category,
        search: searchParam,
      };
    }
    return { view: 'work', category, search: searchParam };
  }

  if (VALID_VIEWS.has(rawPath)) {
    return { view: rawPath, category, search: searchParam };
  }

  // Unknown path: a real "not found" page (the server answers 404).
  return { view: 'notfound', category: 'all', search: '' };
}

/**
 * Builds a clean, shareable URL for the current view and Project Explorer state.
 */
export function buildExplorerUrl(
  view: string,
  options?: {
    projectId?: string;
    category?: ProjectCategory;
    search?: string;
  }
): string {
  if (view === 'project' && options?.projectId) {
    return `/project/${encodeURIComponent(options.projectId)}`;
  }

  if (view === 'work') {
    const params = new URLSearchParams();
    if (options?.category && options.category !== 'all') {
      params.set('category', options.category);
    }
    const trimmedSearch = (options?.search || '').trim();
    if (trimmedSearch) {
      params.set('search', trimmedSearch);
    }
    const qs = params.toString();
    return qs ? `/work?${qs}` : '/work';
  }

  if (['services', 'studio', 'contact', 'privacy'].includes(view)) {
    return `/${view}`;
  }

  return '/';
}

const SUPPORT_SERVICE_KEYS = new Set([
  'hosting-maintenance-support',
  'support',
  'technical-support',
  'maintenance',
]);

/**
 * Returns the appropriate official Rainbyte Studio email address for a given service or inquiry type:
 * - `help@rainbyte.studio` for customer support, technical assistance, and website maintenance requests.
 * - `hello@rainbyte.studio` for general inquiries, new project requests, and business partnerships.
 */
export function getContactRecipientForService(service?: string): string {
  if (!service) return CONTACT_EMAILS.general;
  const normalized = service.trim().toLowerCase();
  if (SUPPORT_SERVICE_KEYS.has(normalized)) {
    return CONTACT_EMAILS.support;
  }
  return CONTACT_EMAILS.general;
}

/**
 * Builds a properly encoded mailto URL for a given contact form submission.
 */
export function buildContactFormMailtoUrl(
  formData: Pick<
    ContactFormData,
    'name' | 'email' | 'service' | 'budget' | 'message'
  >,
  options?: {
    serviceLabel?: string;
    budgetLabel?: string;
  }
): {
  recipient: string;
  mailtoUrl: string;
} {
  const recipient = getContactRecipientForService(formData.service);
  const isSupport = recipient === CONTACT_EMAILS.support;
  const serviceDisplay = options?.serviceLabel || formData.service;
  const budgetDisplay = options?.budgetLabel || formData.budget;

  const subjectPrefix = isSupport
    ? 'Support & Maintenance Request'
    : 'Project Inquiry';
  const subject = `${subjectPrefix}: ${serviceDisplay} — ${formData.name.trim()}`;

  const bodyLines = [
    `Name / Company: ${formData.name.trim()}`,
    `Email: ${formData.email.trim()}`,
    `Area of Interest: ${serviceDisplay}`,
    ...(budgetDisplay ? [`Estimated Budget: ${budgetDisplay}`] : []),
    '',
    'Message:',
    formData.message.trim(),
  ];

  const params = new URLSearchParams({
    subject,
    body: bodyLines.join('\n'),
  });

  return {
    recipient,
    mailtoUrl: `mailto:${recipient}?${params.toString().replace(/\+/g, '%20')}`,
  };
}

