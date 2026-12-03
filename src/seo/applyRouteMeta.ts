import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  serializeJsonLd,
  type RouteMeta,
} from './routeMeta';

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
