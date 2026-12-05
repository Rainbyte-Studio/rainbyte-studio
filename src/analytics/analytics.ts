/**
 * Google Analytics 4 behind explicit consent.
 *
 * Nothing is loaded and no cookie is set until the visitor accepts in the
 * consent banner. Advertising signals stay denied. Page views are sent
 * manually after route metadata is applied, so titles and language match
 * the page. Analytics only runs on the production hostname.
 *
 * With the same consent, Core Web Vitals (LCP, INP, CLS, FCP, TTFB) from real
 * visits are sent as GA4 events, so field performance can be read in GA4.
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

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };

/**
 * Runs `task` after the window load event, when the browser is idle (at most
 * 2 s later), so third-party scripts never compete with first paint or LCP.
 */
export function whenPageIdle(task: () => void): void {
  const w = window as IdleWindow;
  const idle = () =>
    typeof w.requestIdleCallback === 'function' ? w.requestIdleCallback(task, { timeout: 2000 }) : setTimeout(task, 200);
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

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
  // Commands above queue in dataLayer; gtag.js (about 150 KB compressed)
  // replays them when it arrives, so it can wait until the page is idle.
  whenPageIdle(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  });
  loaded = true;
  void startWebVitals();
  return true;
}

let vitalsStarted = false;

const consentActive = () => loaded && readConsent() === 'granted';

/**
 * Reports Core Web Vitals as GA4 events (event name = metric name), following
 * Google's web-vitals recipe. web-vitals reads buffered performance entries,
 * so LCP and FCP are still reported when consent comes after the page loaded.
 * Each report checks consent again, so nothing is sent after a withdrawal.
 */
export function sendWebVital(metric: { name: string; value: number; delta: number; id: string; rating: string }): boolean {
  if (!consentActive()) return false;
  const w = window as unknown as AnalyticsWindow;
  w.gtag?.('event', metric.name, {
    value: Math.round(metric.name === 'CLS' ? metric.delta * 1000 : metric.delta),
    metric_id: metric.id,
    metric_value: metric.value,
    metric_delta: metric.delta,
    metric_rating: metric.rating,
    non_interaction: true,
  });
  return true;
}

async function startWebVitals(): Promise<void> {
  if (vitalsStarted) return;
  vitalsStarted = true;
  try {
    const { onCLS, onFCP, onINP, onLCP, onTTFB } = await import('web-vitals');
    for (const on of [onCLS, onFCP, onINP, onLCP, onTTFB]) on(sendWebVital);
  } catch {
    // Measurement is optional: a failed chunk load must not affect the page.
  }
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
