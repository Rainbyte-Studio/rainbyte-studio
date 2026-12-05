# Website operations runbook

Operational reference for rainbyte.studio. Inquiry delivery internals are in [inquiry-delivery.md](inquiry-delivery.md). This document never holds credentials or customer data.

Status words: **verified** means observed on the live site, **reported** means stated by the owner, **unknown** means not yet confirmed.

## 1. Where it runs

| Part | Detail | Status |
| --- | --- | --- |
| Application | Express server (`server.ts`) serving the built Vite client from `dist/` and the `/api` routes | verified |
| Hosting | Cloud Run service `rainbyte-studio`, project `rainbyte`, region `us-west1`, deployed from source, public ingress | verified 2026-12-05 |
| DNS | Cloudflare | reported |
| Inquiry outbox | Website-owned Cloud Firestore database (`inquiry_outbox` collection) | configured, delivery unverified |
| Retry job | Cloud Scheduler calls `POST /api/internal/inquiries/drain` about every minute; responses were 204 for the 7 days before 2026-12-05 | verified 2026-12-05 |
| CRM | Yillee, a separate application and repository. The website never stores leads beyond the outbox | verified |
| Analytics | GA4 stream `G-610C87RGLH`, loaded only after visitor consent. Sends page views and Core Web Vitals events (`LCP`, `INP`, `CLS`, `FCP`, `TTFB`). `gtag.js` is injected after the window `load` event, once the browser is idle | verified 2026-12-05 |
| Compression and caching | The app compresses responses itself (`compression` middleware: brotli, else gzip). Cloud Run does not. Files under `/assets` are content-hashed and served `public, max-age=31536000, immutable`. HTML is `no-cache` | verified 2026-12-05 |
| Uptime | Cloud Monitoring uptime check `rainbyte.studio home` (HTTPS `/`, every 5 minutes, body must contain `Rainbyte Studio`) | verified 2026-12-05 |
| Search | Google Search Console Domain property `sc-domain:rainbyte.studio`, sitemap `/sitemap.xml` (18 URLs, resubmitted 2026-12-05) | verified |

## 2. Release

1. Merge to `main` only after CI is green (typecheck, sitemap check, tests with the Firestore emulator, build).
2. The owner publishes the `main` build. Claude does not deploy.
3. Production install and run: `npm ci`, `npm run build`, `npm start` on Node 24 or newer, with `NODE_ENV=production`.
4. After every deploy run the checks in section 4.

## 3. Configuration

Names only. Values live in the hosting runtime and Secret Manager.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `production` enables security headers and the built client |
| `PORT` | Set by the platform |
| `YILLEE_CRM_WEBHOOK_URL`, `YILLEE_CRM_API_KEY`, `YILLEE_CRM_WEBHOOK_SECRET` | Yillee receiver and its two distinct credentials (32+ characters each) |
| `INQUIRY_FIRESTORE_PROJECT_ID`, `INQUIRY_FIRESTORE_DATABASE_ID` | Outbox database |
| `INQUIRY_DRAIN_SERVICE_ACCOUNT`, `INQUIRY_DRAIN_AUDIENCE` | Identity and audience of the Cloud Scheduler job that calls the drain route |
| `INQUIRY_TRUST_PROXY_HOPS` | Number of trusted proxies in front of the app (rate limiting uses the client IP) |
| `FRAME_ANCESTORS` | Optional extra origins allowed to frame the site |

The seven delivery variables are all-or-nothing: all empty disables automated delivery (visitors get the email fallback), a partial or invalid set stops the server at start.

## 4. Post-deploy checks

| Check | Expected |
| --- | --- |
| `GET /` and `/el` | 200, correct `<html lang>`, title and canonical |
| `GET /asdf` | 404 with the not-found page and `noindex` |
| `GET /el/privacy` | 200, Greek title |
| Response headers | `Strict-Transport-Security`, `Content-Security-Policy: frame-ancestors 'self'`, `Content-Security-Policy-Report-Only`, `Referrer-Policy`, `Permissions-Policy` |
| `/favicon.ico`, `/site.webmanifest`, `/sitemap.xml` | 200 |
| Consent | No request to Google before "Accept"; after it, only `G-610C87RGLH`, and `gtag.js` starts after the `load` event |
| Compression | `/assets/index-*.css` and `.js` answer with `Content-Encoding: br` (or `gzip`) and `Cache-Control: public, max-age=31536000, immutable`; `/` answers `no-cache` |
| PageSpeed (mobile) | Home and `/work` stay near the baseline in section 9. A drop in FCP usually means compression or caching was lost |
| `GET /api/inquiries/status` | `automatedDeliveryConfigured: true` |
| Search Console | Resubmit the sitemap when URLs change |

## 5. Monitoring and alerts

The server writes one-line JSON logs with a `severity` field, which Cloud Logging reads as the log level. Log lines contain inquiry references, counts and codes only, never names, emails or project text.

| Event | Severity | Meaning |
| --- | --- | --- |
| `inquiry_delivery` | INFO | One delivery attempt and its result (`code: confirmed` on success) |
| `inquiry_delivery_delayed` | WARNING | Third or later failed attempt; still retrying |
| `inquiry_delivery_failed` | ERROR | Terminal failure: Yillee rejected it or 12 attempts were used. Needs a person |
| `inquiry_backlog_stale` | ERROR | Queued inquiries older than 30 minutes found by the drain worker |
| `inquiry_attempt_interrupted` | ERROR | The immediate attempt after submission threw; the scheduler retries it |
| `inquiry_drain_interrupted` | ERROR | The drain worker failed (often Firestore access) |
| `csp_violation` | WARNING | Report-only CSP would have blocked something (directive and origin only) |

### Alert policies (Cloud Monitoring, project `rainbyte`)

Notification channels: email `Rainbyte studio email` and the Google Cloud mobile app. Policies 1 and the drain-error policy below were created on 2026-12-05 (one notification per hour at most, auto-close after 7 days). Policies 2 and 3 are optional and not created yet. `SERVICE` is `rainbyte-studio`.

1. **Website inquiry delivery needs attention** (created; also matches `inquiry_attempt_interrupted`):

   ```
   resource.type="cloud_run_revision"
   resource.labels.service_name="SERVICE"
   jsonPayload.event=("inquiry_delivery_failed" OR "inquiry_backlog_stale" OR "inquiry_drain_interrupted")
   ```

2. **Inquiry delivery is retrying** (optional, lower urgency):

   ```
   resource.type="cloud_run_revision"
   resource.labels.service_name="SERVICE"
   jsonPayload.event="inquiry_delivery_delayed"
   ```

**Website inquiry retry worker is failing** (created): any drain response other than 204, with the filter `httpRequest.requestUrl:"/api/internal/inquiries/drain" httpRequest.status!=204` on the same resource.

3. **Drain scheduler stopped** (optional): create a log-based counter metric on the request log and alert when it is absent for 10 minutes:

   ```
   resource.type="cloud_run_revision"
   resource.labels.service_name="SERVICE"
   httpRequest.requestUrl:"/api/internal/inquiries/drain"
   httpRequest.status=204
   ```

   A 401 on this route means the scheduler's OIDC identity or audience does not match the configuration.

Also keep Cloud Scheduler's own failure notifications enabled for the drain job.

**Website rainbyte.studio is down** (created 2026-12-05): alert on the uptime check `rainbyte.studio home` when it fails for 5 minutes. It uses the same two channels.

## 6. Incident playbook

**An inquiry failed or the backlog is stale**

1. Find the reference in the alert (`inquiryId`). Search the logs for it to see each attempt's `code`.
2. Read the code: `crm_http_401` or `crm_http_403` means credentials or signature mismatch; `crm_http_4xx` other means Yillee rejected the payload; `crm_http_5xx`, `crm_request_failed` or `invalid_acknowledgement` means Yillee was unavailable or answered unexpectedly.
3. Fix the cause in Yillee or in the website configuration first.
4. Requeue terminal documents as described in [inquiry-delivery.md](inquiry-delivery.md#recovery-and-retention). The idempotency key prevents a duplicate Lead.
5. Confirm a new `inquiry_delivery` line with `code: confirmed` and the Lead in Yillee.

Visitors are not lost while this happens: queued inquiries stay in the outbox, and failed or unconfirmed submissions show the visitor the studio's email address.

**Emergency stop of automated delivery**: clear all seven delivery variables and redeploy. The site then offers the email fallback only. Pending outbox entries remain and resume once the configuration is restored.

## 7. Rollback

1. In Cloud Run, open the service's **Revisions** tab and send 100% of traffic to the last good revision (Manage traffic). This is instant and reversible.
2. Revert the faulty commit on `main` with a pull request, so the next publish does not reintroduce it.
3. Rolling back code does not touch the outbox. Inquiries queued under the bad revision are retried by the drain job.

## 8. Planned follow-ups

- Re-check Greek page indexing in Search Console (indexing for `/el` and `/el/work` requested 2026-12-05).
- Enforce the Content Security Policy (move it from report-only) after a few weeks without `csp_violation` logs.
- Enable the Firestore TTL policy on `inquiry_outbox.expiresAt` once the 30-day retention is confirmed.

## 9. Performance baseline

PageSpeed Insights, mobile (emulated Moto G Power, slow 4G). Scores are Performance / Accessibility / Best Practices / SEO. Single runs vary by a few points.

| Date | Page | Scores | FCP | LCP | CLS |
| --- | --- | --- | --- | --- | --- |
| 2026-12-05, before PR #25 | `/` | 70 / 96 / 100 / 100 | 4.1 s | 5.1 s | 0 |
| 2026-12-05, after PR #25 | `/` | 93 / 100 / 100 / 100 | 1.8 s | 2.8 s | 0 |
| 2026-12-05, after PR #27 | `/` | 96 / 100 / 100 / 100 | 1.8 s | 1.8 s | 0 |
| 2026-12-05, after PR #25 | `/work` | 92 / 100 / 100 / 100 | 1.8 s | 2.9 s | 0 |

What keeps it there:

- Response compression and long caching of `/assets` (PR #25). Without them the CSS (96 KB) and JS (298 KB) went out uncompressed.
- Font subsets with per-language preloads and metric-matched fallback faces (PRs #21, #22), which keep the font swap from shifting the layout.
- A full-height route fallback while lazy views load (PR #23), so the footer CTA does not flash into view.
- Third-party code waits: `gtag.js` loads only with consent and after the page is idle (PR #27). PageSpeed never consents, so it never measures GA.

Field data: Core Web Vitals from consenting visitors arrive in GA4 as events (PR #26). They are visible in Reports > Engagement > Events. Register `metric_value` and `metric_rating` as custom definitions to see averages.
