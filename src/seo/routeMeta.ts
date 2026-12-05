import type { Language, Project } from '../types/portfolio.ts';
import { PUBLISHED_PROJECTS } from '../data/projects.ts';
import { SITE_CONTENT } from '../data/content.ts';
import { HREFLANG, localizePath, OG_LOCALE, splitLocalePath } from './locale.ts';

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
  const { language, path } = splitLocalePath(pathname);
  const match = path.match(PROJECT_ROUTE);
  if (!match) return null;
  let slug: string;
  try {
    slug = decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return null;
  }
  return RETIRED_PROJECT_SLUGS.includes(slug) ? localizePath('/work', language) : null;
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
  /** Page language, from the URL (`/el/...` is Greek). */
  language: Language;
  /** Absolute URLs of every language version, for hreflang. */
  alternates: Record<Language, string>;
  /** Not-found pages: `noindex`, no hreflang. */
  noindex?: boolean;
}

const KNOWN_PAGES = new Set(['/', '/home', '/work', '/services', '/studio', '/contact', '/privacy']);

/**
 * HTTP status for a page URL: 200 for known pages and published projects,
 * 404 otherwise (unknown paths and unknown or unpublished project slugs).
 * Retired portfolio slugs are redirected before this is used.
 */
export const getRouteStatus = (pathname: string): 200 | 404 => {
  const path = splitLocalePath((pathname || '/').split(/[?#]/)[0]).path.replace(/\/+$/, '') || '/';
  if (KNOWN_PAGES.has(path)) return 200;
  const projectMatch = path.match(PROJECT_ROUTE);
  if (projectMatch) {
    try {
      if (findProject(decodeURIComponent(projectMatch[1]))) return 200;
    } catch {
      return 404;
    }
  }
  return 404;
};

const absolute = (pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_ORIGIN}${pathOrUrl}`;

/** Absolute URL of an unprefixed route in a language (home has no trailing slash). */
const localeUrl = (route: string, language: Language) => {
  const localized = localizePath(route, language);
  return localized === '/' ? SITE_ORIGIN : `${SITE_ORIGIN}${localized}`;
};

const alternatesFor = (route: string): Record<Language, string> => ({
  en: localeUrl(route, 'en'),
  el: localeUrl(route, 'el'),
});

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
  const route = `/project/${project.slug}`;
  const canonical = localeUrl(route, language);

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
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: localeUrl('/', language) },
      {
        '@type': 'ListItem',
        position: 2,
        name: language === 'el' ? 'Έργα' : 'Work',
        item: localeUrl('/work', language),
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
    language,
    alternates: alternatesFor(route),
  };
};

/**
 * Metadata for a pathname. Unknown or unpublished project slugs get the Work
 * page metadata, matching the client router's fallback.
 */
export const getRouteMeta = (pathname: string, fallbackLanguage: Language = 'en'): RouteMeta => {
  // A `/el` prefix decides the language; unprefixed paths use the fallback
  // (English on the server, which has no stored preference).
  const locale = splitLocalePath((pathname || '/').split(/[?#]/)[0]);
  const language: Language = locale.explicit ? locale.language : fallbackLanguage;
  const seo = SITE_CONTENT[language].seo;
  const path = locale.path.replace(/\/+$/, '') || '/';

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
    canonical: localeUrl(route, language),
    image: absolute(DEFAULT_OG_IMAGE),
    imageAlt: SITE_NAME,
    ogType,
    jsonLd: null,
    language,
    alternates: alternatesFor(route),
  });

  if (projectMatch || path === '/work') {
    const meta = page('work', '/work');
    // Unknown project: the Work page is shown, but the URL answers 404.
    if (projectMatch) meta.noindex = true;
    meta.jsonLd = [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: meta.title,
        url: meta.canonical,
        hasPart: PUBLISHED_PROJECTS.map((p) => ({
          '@type': 'WebApplication',
          name: p.title,
          url: localeUrl(`/project/${p.slug}`, language),
        })),
      },
    ];
    return meta;
  }
  if (path === '/services') return page('services', '/services');
  if (path === '/studio') return page('studio', '/studio');
  if (path === '/contact') return page('contact', '/contact');
  if (path === '/privacy') return page('privacy', '/privacy');
  if (path === '/' || path === '/home') return page('home', '/');
  const notFound = page('notFound', '/');
  notFound.noindex = true;
  return notFound;
};

/** Public, indexable routes (unprefixed); each exists in English and Greek. */
export const getSitemapRoutes = (): string[] => [
  '/',
  '/work',
  '/services',
  '/studio',
  '/contact',
  '/privacy',
  ...PUBLISHED_PROJECTS.map((p) => `/project/${p.slug}`),
];

/** Every public URL path in sitemap.xml: English routes, then their Greek versions. */
export const getSitemapPaths = (): string[] => [
  ...getSitemapRoutes(),
  ...getSitemapRoutes().map((route) => localizePath(route, 'el')),
];

const sitemapLoc = (route: string, language: Language) => {
  const localized = localizePath(route, language);
  return localized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${localized}`;
};

export const buildSitemapXml = (lastmod: string): string => {
  const languages: Language[] = ['en', 'el'];
  const urls = languages
    .flatMap((language) =>
      getSitemapRoutes().map((route) => {
        const links = [
          ...languages.map(
            (alt) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[alt]}" href="${sitemapLoc(route, alt)}" />`
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${sitemapLoc(route, 'en')}" />`,
        ].join('\n');
        return `  <url>\n    <loc>${sitemapLoc(route, language)}</loc>\n${links}\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
      })
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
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
  html = html.replace(/<html([^>]*?)\slang="[^"]*"/, `<html$1 lang="${HREFLANG[meta.language]}"`);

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
    .replace(/\s*<script type="application\/ld\+json" data-route-jsonld>[\s\S]*?<\/script>/g, '')
    .replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>/g, '')
    .replace(/\s*<meta\s+property="og:locale(?::alternate)?"[^>]*>/g, '');

  // Keep only the font preloads for this page's language.
  const otherFontLang: Language = meta.language === 'el' ? 'en' : 'el';
  html = html.replace(new RegExp(`\\s*<link[^>]*data-font-lang="${otherFontLang}"[^>]*>`, 'g'), '');

  const otherLanguage: Language = meta.language === 'el' ? 'en' : 'el';
  html = html.replace(/\s*<meta\s+name="robots"[^>]*>/g, '');
  const extra = [
    ...(meta.noindex
      ? ['<meta name="robots" content="noindex" />']
      : [
          `<link rel="alternate" hreflang="en" href="${escapeHtml(meta.alternates.en)}" />`,
          `<link rel="alternate" hreflang="el" href="${escapeHtml(meta.alternates.el)}" />`,
          `<link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.alternates.en)}" />`,
        ]),
    `<meta property="og:locale" content="${OG_LOCALE[meta.language]}" />`,
    `<meta property="og:locale:alternate" content="${OG_LOCALE[otherLanguage]}" />`,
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
