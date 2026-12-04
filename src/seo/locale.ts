import type { Language } from '../types/portfolio.ts';

/**
 * Locale URLs. English keeps the existing unprefixed URLs; Greek lives under
 * `/el` (`/el`, `/el/work`, `/el/project/yillee`, ...). The URL is the source
 * of truth for the language, so each language version is a separate,
 * indexable page. Pure functions only: shared by the browser and the server.
 */

export const LOCALE_PREFIX: Record<Language, string> = { en: '', el: '/el' };
export const HREFLANG: Record<Language, string> = { en: 'en', el: 'el' };
export const OG_LOCALE: Record<Language, string> = { en: 'en_US', el: 'el_GR' };

const EL_PREFIX = /^\/el(?=\/|$|\?|#)/i;

/** Splits `/el/work?x` into `{ language: 'el', path: '/work?x' }`. */
export function splitLocalePath(pathname: string): { language: Language; path: string; explicit: boolean } {
  const raw = pathname || '/';
  if (EL_PREFIX.test(raw)) {
    const rest = raw.replace(EL_PREFIX, '');
    const path = !rest || rest.startsWith('?') || rest.startsWith('#') ? `/${rest}` : rest;
    return { language: 'el', path, explicit: true };
  }
  return { language: 'en', path: raw.startsWith('/') ? raw : `/${raw}`, explicit: false };
}

/** Adds the locale prefix to an unprefixed path (query string allowed). */
export function localizePath(path: string, language: Language): string {
  const clean = splitLocalePath(path).path;
  if (language === 'en') return clean;
  if (clean === '/') return LOCALE_PREFIX.el;
  if (clean.startsWith('/?') || clean.startsWith('/#')) return LOCALE_PREFIX.el + clean.slice(1);
  return LOCALE_PREFIX.el + clean;
}
