import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  serializeJsonLd,
  type RouteMeta,
} from './routeMeta';
import { OG_LOCALE } from './locale';

/** Mirrors renderHeadForRoute in the browser after client-side navigation. */

const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export const applyRouteMeta = (meta: RouteMeta) => {
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:type', meta.ogType);
  upsertMeta('property', 'og:url', meta.canonical);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:image', meta.image);
  upsertMeta('property', 'og:image:width', String(OG_IMAGE_WIDTH));
  upsertMeta('property', 'og:image:height', String(OG_IMAGE_HEIGHT));
  upsertMeta('property', 'og:image:alt', meta.imageAlt);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', meta.image);
  upsertMeta('name', 'twitter:image:alt', meta.imageAlt);

  upsertMeta('property', 'og:locale', OG_LOCALE[meta.language]);
  upsertMeta('property', 'og:locale:alternate', OG_LOCALE[meta.language === 'el' ? 'en' : 'el']);

  // Not-found pages: noindex and no hreflang.
  document.head.querySelectorAll('meta[name="robots"]').forEach((node) => node.remove());
  if (meta.noindex) {
    upsertMeta('name', 'robots', 'noindex');
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  }

  // hreflang alternates for every language version (x-default is English).
  const alternates: Array<[string, string]> = meta.noindex ? [] : [
    ['en', meta.alternates.en],
    ['el', meta.alternates.el],
    ['x-default', meta.alternates.en],
  ];
  for (const [hreflang, href] of alternates) {
    let link = document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`);
    if (!link) {
      link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      document.head.appendChild(link);
    }
    link.href = href;
  }

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = meta.canonical;

  document.head
    .querySelectorAll('script[type="application/ld+json"][data-route-jsonld]')
    .forEach((node) => node.remove());
  for (const block of meta.jsonLd || []) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-route-jsonld', '');
    script.textContent = serializeJsonLd(block);
    document.head.appendChild(script);
  }
};
