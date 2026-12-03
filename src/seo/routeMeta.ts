import type { Language, Project } from '../types/portfolio.ts';
import { PUBLISHED_PROJECTS } from '../data/projects.ts';
import { SITE_CONTENT } from '../data/content.ts';

/**
 * Route-level metadata shared by the browser (document head updates) and the
 * Express server (HTML injection for crawlers and link previews, which do not
 * run JavaScript). Pure functions only: no DOM, no Node APIs.
 */

export const SITE_ORIGIN = 'https://rainbyte.studio';
export const SITE_NAME = 'Rainbyte Studio';
export const DEFAULT_OG_IMAGE = '/og/rainbyte-studio.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** Former portfolio slugs removed on 2026-12-03; permanently redirected to /work. */
export const RETIRED_PROJECT_SLUGS: readonly string[] = [
  'adaptiveclima',
  'adaptivelab',
  'adaptivelab-logo',
  'adaptivelab-logo-design',
  'agricare',
  'creative-pencil',
  'emi-zaimi',
  'konstantina-mamali',
  'manolias-art',
  'microlab',
  'nafsi-shipyard',
  'nemep-logo',
  'nemep-shipyard',
  'nemep-shipyard-logo-design',
  'physiathlon',
  'playlab',
  'stelios-makris-photography',
  'studio-makris',
  'the-lock',
  'the-lock-game',
];

const PROJECT_ROUTE = /^\/(?:project|work)\/([^/?#]+)\/?$/;

/** Returns `/work` for a retired project URL, otherwise null. */
export const getLegacyRedirect = (pathname: string): string | null => {
  const match = pathname.match(PROJECT_ROUTE);
  if (!match) return null;
  let slug: string;
  try {
    slug = decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return null;
  }
  return RETIRED_PROJECT_SLUGS.includes(slug) ? '/work' : null;
};

export interface RouteMeta {
  title: string;
  description: string;
  /** Absolute canonical URL. */
  canonical: string;
  /** Absolute social preview image URL. */
  image: string;
  imageAlt: string;
  ogType: 'website' | 'article';
  /** Route-specific structured data (the site-wide organization lives in index.html). */
  jsonLd: Record<string, unknown>[] | null;
}

const absolute = (pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_ORIGIN}${pathOrUrl}`;

const truncate = (text: string, max = 160) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length)}…`;
};

const SCHEMA_CATEGORY: Record<string, string> = {
  heyroq: 'SocialNetworkingApplication',
};

const findProject = (slug: string): Project | undefined => {
  const needle = slug.toLowerCase();
  return PUBLISHED_PROJECTS.find(
    (p) => p.id.toLowerCase() === needle || p.slug.toLowerCase() === needle
  );
};

export const getProjectOgImage = (project: Project) =>
  project.mediaKind === 'live-demo' && project.artKey
    ? `/og/${project.artKey}.png`
    : project.coverImage || DEFAULT_OG_IMAGE;

const projectMeta = (project: Project, language: Language): RouteMeta => {
  const loc = language === 'el' ? project.el : undefined;
  const subtitle = loc?.subtitle || project.subtitle;
  const overview = loc?.overview || project.overview;
  const canonical = `${SITE_ORIGIN}/project/${project.slug}`;

  const app: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: project.title,
    description: truncate(overview, 300),
    applicationCategory: SCHEMA_CATEGORY[project.id] || 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: ['en', 'el'],
    image: absolute(getProjectOgImage(project)),
    creator: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN },
    mainEntityOfPage: canonical,
  };
  if (project.projectUrl) app.url = project.projectUrl;

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: language === 'el' ? 'Έργα' : 'Work',
        item: `${SITE_ORIGIN}/work`,
      },
      { '@type': 'ListItem', position: 3, name: project.title, item: canonical },
    ],
  };

  return {
    title: `${project.title} — ${subtitle} | ${SITE_NAME}`,
    description: truncate(overview),
    canonical,
    image: absolute(getProjectOgImage(project)),
    imageAlt: `${project.title} — ${subtitle}`,
    ogType: 'article',
    jsonLd: [app, breadcrumbs],
  };
};

/**
 * Metadata for a pathname. Unknown or unpublished project slugs get the Work
 * page metadata, matching the client router's fallback.
 */
export const getRouteMeta = (pathname: string, language: Language = 'en'): RouteMeta => {
  const seo = SITE_CONTENT[language].seo;
  const path = (pathname || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/';

  const projectMatch = path.match(PROJECT_ROUTE);
  if (projectMatch) {
    let slug = projectMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Malformed escape: fall through to the Work page.
    }
    const project = findProject(slug);
    if (project) return projectMeta(project, language);
  }

  const page = (key: keyof typeof seo, route: string, ogType: RouteMeta['ogType'] = 'website'): RouteMeta => ({
    title: seo[key].title,
    description: seo[key].description,
    canonical: route === '/' ? SITE_ORIGIN : `${SITE_ORIGIN}${route}`,
    image: absolute(DEFAULT_OG_IMAGE),
    imageAlt: SITE_NAME,
    ogType,
    jsonLd: null,
  });

  if (projectMatch || path === '/work') {
    const meta = page('work', '/work');
    meta.jsonLd = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: meta.title,
        url: meta.canonical,
        hasPart: PUBLISHED_PROJECTS.map((p) => ({
          '@type': 'WebApplication',
          name: p.title,
          url: `${SITE_ORIGIN}/project/${p.slug}`,
        })),
      },
    ];
    return meta;
  }
  if (path === '/services') return page('services', '/services');
  if (path === '/studio') return page('studio', '/studio');
  if (path === '/contact') return page('contact', '/contact');
  return page('home', '/');
};

/** Public, indexable URLs for sitemap.xml. */
export const getSitemapPaths = (): string[] => [
  '/',
  '/work',
  '/services',
  '/studio',
  '/contact',
  ...PUBLISHED_PROJECTS.map((p) => `/project/${p.slug}`),
];

export const buildSitemapXml = (lastmod: string): string => {
  const urls = getSitemapPaths()
    .map((p) => {
      const loc = p === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${p}`;
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};

/* -------------------------------------------------------------------------- */
/* HTML injection (server)                                                    */
/* -------------------------------------------------------------------------- */

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** JSON for a <script> block; `<` is escaped so content cannot close the tag. */
export const serializeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

const setTagAttr = (html: string, selector: RegExp, attr: string, value: string) =>
  html.replace(selector, (tag) =>
    tag.replace(new RegExp(`${attr}="[^"]*"`), `${attr}="${escapeHtml(value)}"`)
  );

/**
 * Rewrites the built index.html head for a route: title, description,
 * canonical, Open Graph and Twitter tags, plus route JSON-LD. Tags missing
 * from the template are appended before </head>.
 */
export const renderHeadForRoute = (template: string, meta: RouteMeta): string => {
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);

  const metaTags: Array<[RegExp, string, string]> = [
    [/<meta\s+name="description"[^>]*>/, 'content', meta.description],
    [/<meta\s+property="og:type"[^>]*>/, 'content', meta.ogType],
    [/<meta\s+property="og:url"[^>]*>/, 'content', meta.canonical],
    [/<meta\s+property="og:title"[^>]*>/, 'content', meta.title],
    [/<meta\s+property="og:description"[^>]*>/, 'content', meta.description],
    [/<meta\s+name="twitter:title"[^>]*>/, 'content', meta.title],
    [/<meta\s+name="twitter:description"[^>]*>/, 'content', meta.description],
    [/<link\s+rel="canonical"[^>]*>/, 'href', meta.canonical],
  ];
  for (const [selector, attr, value] of metaTags) {
    html = setTagAttr(html, selector, attr, value);
  }

  // Drop any previous route-level image / JSON-LD tags, then add fresh ones.
  html = html
    .replace(/\s*<meta\s+(?:property|name)="(?:og:image|og:image:[a-z]+|twitter:image|twitter:image:alt)"[^>]*>/g, '')
    .replace(/\s*<script type="application\/ld\+json" data-route-jsonld>[\s\S]*?<\/script>/g, '');

  const extra = [
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    ...(meta.jsonLd || []).map(
      (block) => `<script type="application/ld+json" data-route-jsonld>${serializeJsonLd(block)}</script>`
    ),
  ];
  return html.replace('</head>', `    ${extra.join('\n    ')}\n  </head>`);
};
