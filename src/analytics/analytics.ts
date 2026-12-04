/**
 * Google Analytics 4 behind explicit consent.
 *
 * Nothing is loaded and no cookie is set until the visitor accepts in the
 * consent banner. Advertising signals stay denied. Page views are sent
 * manually after route metadata is applied, so titles and language match
 * the page. Analytics only runs on the production hostname.
 */

/**
 * Standalone web stream "rainbyte.studio (website)" (created 2026-12-04).
 * Its Google tag sends only to the rainbyte.studio GA4 property. Do not
 * reuse G-5P3GYFCR4X: that ID belongs to a Google tag shared with a client
 * site and a Google Ads account.
 */
export const GA_MEASUREMENT_ID = 'G-610C87RGLH';
export const CONSENT_STORAGE_KEY = 'rainbyte-analytics-consent';
export const CONSENT_CHANGE_EVENT = 'rainbyte:consent-change';
export const OPEN_CONSENT_EVENT = 'rainbyte:open-consent';

const ANALYTICS_HOSTS = new Set(['rainbyte.studio', 'www.rainbyte.studio']);

export type ConsentChoice = 'granted' | 'denied';

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag } & Record<string, unknown>;

export const isAnalyticsHost = (hostname: string) => ANALYTICS_HOSTS.has(hostname.toLowerCase());

export function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

let loaded = false;

export function loadAnalytics(): boolean {
  if (typeof window === 'undefined' || !isAnalyticsHost(window.location.hostname)) return false;
  const w = window as unknown as AnalyticsWindow;
  w[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  if (loaded) {
    w.gtag?.('consent', 'update', { analytics_storage: 'granted' });
    return true;
  }
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js expects the Arguments object itself.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  w.gtag('js', new Date());
  w.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
  loaded = true;
  return true;
}

export function trackPageView(language: string): void {
  if (!loaded) return;
  const w = window as unknown as AnalyticsWindow;
  w.gtag?.('event', 'page_view', {
    page_location: window.location.href,
    page_path: `${window.location.pathname}${window.location.search}`,
    page_title: document.title,
    language,
  });
}

function removeAnalyticsCookies(): void {
  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
  const host = window.location.hostname;
  const domains = ['', host, `.${host.replace(/^www\./, '')}`];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
}

function disableAnalytics(): void {
  const w = window as unknown as AnalyticsWindow;
  w[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  if (loaded) w.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  removeAnalyticsCookies();
}

/** Stores the visitor's choice, applies it, and tells the app. */
export function setConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Storage blocked: the choice still applies for this page view.
  }
  if (choice === 'granted') loadAnalytics();
  else disableAnalytics();
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: choice }));
}

export const openConsentSettings = () => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
