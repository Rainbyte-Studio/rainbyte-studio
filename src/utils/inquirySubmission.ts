import type {
  InquirySubmissionRequest,
  InquirySubmissionResponse,
  YilleeProjectInquiryRecord,
} from '../types/inquiry.ts';
import { CONTACT_EMAILS, PUBLISHED_PROJECTS } from '../data/projects.ts';
import {
  CONSENT_VERSION,
  INQUIRY_BUDGET_OPTIONS,
  INQUIRY_SERVICE_OPTIONS,
  INQUIRY_TIMELINE_OPTIONS,
  PROJECT_ORIGIN_OPTIONS,
  validateFullInquiryPayload,
} from './inquiryValidation.ts';

/**
 * Official Rainbyte Studio general project inquiry recipient.
 * Customer & technical support remains help@rainbyte.studio.
 */
export const INQUIRY_RECIPIENT_EMAIL = CONTACT_EMAILS.general; // 'hello@rainbyte.studio'

/**
 * Future-ready Yillee CRM Lead Ingestion Adapter interface.
 * Must ONLY be executed on a trusted server / Cloud Function with server-side credentials.
 * Never accept arbitrary workspaceId or tenant identifiers from client requests.
 */
export interface YilleeLeadAdapter {
  createLeadFromInquiry(
    record: YilleeProjectInquiryRecord
  ): Promise<{ delivered: boolean; externalId?: string; error?: string }>;
}

/**
 * Future-ready Transactional Email Notification Adapter interface.
 */
export interface EmailNotificationAdapter {
  sendInquiryNotification(
    record: YilleeProjectInquiryRecord,
    recipientEmail: string
  ): Promise<{ delivered: boolean; messageId?: string; error?: string }>;
}

export interface InquiryServerEnvConfig {
  yilleeWebhookUrl?: string;
  yilleeApiKey?: string;
  yilleeWebhookSecret?: string;
  emailWebhookUrl?: string;
  emailWebhookSecret?: string;
  customYilleeAdapter?: YilleeLeadAdapter;
  customEmailAdapter?: EmailNotificationAdapter;
  signPayloadFn?: (payloadJson: string, secret: string, timestamp: string) => string;
}

const MAX_PAYLOAD_BYTES = 24 * 1024; // 24 KB strict upper bound
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 8; // max 8 submissions per IP per 10-min window
const MAX_RATE_LIMIT_KEYS = 5000; // bounded memory cap to prevent OOM DoS
const MAX_IDEMPOTENCY_KEYS = 2000; // bounded memory cap for idempotency cache
const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours TTL
const WEBHOOK_TIMEOUT_MS = 10000; // 10 seconds outbound webhook timeout

interface RateLimitBucket {
  timestamps: number[];
  lastSeenMs: number;
}

interface IdempotencyEntry {
  response: InquirySubmissionResponse;
  createdAtMs: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();
const idempotencyStore = new Map<string, IdempotencyEntry>();

export function resetInquiryServerStoresForTesting(): void {
  rateLimitStore.clear();
  idempotencyStore.clear();
}

/**
 * Validates outbound webhook URLs to prevent accidental misconfiguration or SSRF to link-local metadata endpoints.
 */
export function isValidWebhookDestinationUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    // Block cloud metadata and link-local addresses
    if (
      host === '169.254.169.254' ||
      host === 'metadata.google.internal' ||
      host.startsWith('169.254.')
    ) {
      return false;
    }
    if (parsed.protocol === 'https:') {
      return host.includes('.') && host.length >= 4;
    }
    if (
      parsed.protocol === 'http:' &&
      (host === 'localhost' || host === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function pruneRateLimitStore(nowMs: number): void {
  if (rateLimitStore.size < MAX_RATE_LIMIT_KEYS) return;
  for (const [k, bucket] of rateLimitStore.entries()) {
    if (nowMs - bucket.lastSeenMs >= RATE_LIMIT_WINDOW_MS) {
      rateLimitStore.delete(k);
    }
  }
  if (rateLimitStore.size >= MAX_RATE_LIMIT_KEYS) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (oldestKey !== undefined) {
      rateLimitStore.delete(oldestKey);
    }
  }
}

function pruneIdempotencyStore(nowMs: number): void {
  for (const [k, entry] of idempotencyStore.entries()) {
    if (nowMs - entry.createdAtMs >= IDEMPOTENCY_TTL_MS) {
      idempotencyStore.delete(k);
    }
  }
  if (idempotencyStore.size >= MAX_IDEMPOTENCY_KEYS) {
    const oldestKey = idempotencyStore.keys().next().value;
    if (oldestKey !== undefined) {
      idempotencyStore.delete(oldestKey);
    }
  }
}

export function checkInquiryRateLimit(
  clientKey: string,
  nowMs: number = Date.now()
): { allowed: boolean; retryAfterSeconds?: number } {
  const key = (clientKey || 'anonymous').trim().slice(0, 128) || 'anonymous';
  pruneRateLimitStore(nowMs);

  const bucket = rateLimitStore.get(key) || {
    timestamps: [],
    lastSeenMs: nowMs,
  };
  const validTimestamps = bucket.timestamps.filter(
    (ts) => nowMs - ts < RATE_LIMIT_WINDOW_MS
  );

  if (validTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = validTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (nowMs - oldest)) / 1000)
    );
    rateLimitStore.set(key, {
      timestamps: validTimestamps,
      lastSeenMs: nowMs,
    });
    return { allowed: false, retryAfterSeconds };
  }

  validTimestamps.push(nowMs);
  rateLimitStore.set(key, {
    timestamps: validTimestamps,
    lastSeenMs: nowMs,
  });
  return { allowed: true };
}

/**
 * Formats a human-readable summary of a YilleeProjectInquiryRecord for email / clipboard handoff.
 */
export function formatInquirySummaryText(
  record: YilleeProjectInquiryRecord
): string {
  const serviceLabels = record.selectedServices.map((id) => {
    const found = INQUIRY_SERVICE_OPTIONS.find((opt) => opt.id === id);
    return found ? found.label.en : id;
  });

  const budgetLabel = record.budgetRange
    ? INQUIRY_BUDGET_OPTIONS.find((b) => b.id === record.budgetRange)?.label
        .en || record.budgetRange
    : 'Not specified / Prefer to discuss';

  const timelineLabel = record.timeline
    ? INQUIRY_TIMELINE_OPTIONS.find((t) => t.id === record.timeline)?.label
        .en || record.timeline
    : 'Not specified / Flexible';

  const originLabel = record.projectOrigin
    ? PROJECT_ORIGIN_OPTIONS.find((o) => o.id === record.projectOrigin)?.label
        .en || record.projectOrigin
    : 'Not specified';

  const referenceProject = record.referenceProjectId
    ? PUBLISHED_PROJECTS.find((p) => p.id === record.referenceProjectId)
    : undefined;

  const lines: string[] = [
    `Rainbyte Studio — Project Inquiry (${record.inquiryId})`,
    `--------------------------------------------------`,
    `Name: ${record.contactName}`,
    `Email: ${record.contactEmail}`,
    ...(record.company ? [`Company / Organization: ${record.company}`] : []),
    ...(record.phone ? [`Telephone: ${record.phone}`] : []),
    ``,
    `Selected Services: ${serviceLabels.join(', ')}`,
    ...(referenceProject
      ? [
          `Reference Portfolio Project: ${referenceProject.title} (${referenceProject.id})`,
        ]
      : []),
    `Project Type / Stage: ${originLabel}`,
    `Budget Range (Indicative): ${budgetLabel}`,
    `Timeline: ${timelineLabel}`,
    ...(record.referenceUrl
      ? [`Reference / Existing URL: ${record.referenceUrl}`]
      : []),
    ...(record.desiredOutcomes
      ? [`Desired Outcomes: ${record.desiredOutcomes}`]
      : []),
    ``,
    `Project Description:`,
    record.projectDescription,
    ``,
    `--------------------------------------------------`,
    `Submitted At: ${record.createdAt}`,
    `Consent Version: ${record.consentVersion}`,
  ];

  return lines.join('\n');
}

/**
 * Builds a mailto: URL targeting hello@rainbyte.studio with the structured inquiry summary.
 */
export function buildInquiryMailtoFallback(
  record: YilleeProjectInquiryRecord
): string {
  const primaryService =
    INQUIRY_SERVICE_OPTIONS.find((o) => o.id === record.selectedServices[0])
      ?.label.en || 'Project Inquiry';
  const subject = `Project Inquiry: ${primaryService} — ${record.contactName} (${record.inquiryId})`;
  const body = formatInquirySummaryText(record);
  return `mailto:${INQUIRY_RECIPIENT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

function generateInquiryId(idempotencyKey: string, nowMs: number): string {
  const cleanHash = idempotencyKey
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toUpperCase();
  const datePart = new Date(nowMs).toISOString().slice(2, 10).replace(/-/g, '');
  return `RB-${datePart}-${cleanHash || 'INQ001'}`;
}

/**
 * Processes an inquiry submission on the server (or deterministic processor),
 * enforcing validation, rate limits, honeypot checks, idempotency deduplication,
 * and honest delivery status reporting.
 */
export async function processServerInquirySubmission(
  rawBody: unknown,
  clientIp: string = 'anonymous',
  envConfig: InquiryServerEnvConfig = {},
  nowMs: number = Date.now()
): Promise<{ httpStatus: number; body: InquirySubmissionResponse }> {
  // 1. Check payload size
  const serialized = JSON.stringify(rawBody ?? {});
  if (serialized.length > MAX_PAYLOAD_BYTES) {
    return {
      httpStatus: 413,
      body: {
        ok: false,
        delivered: false,
        deliveryStatus: 'failed',
        inquiryId: '',
        recipientEmail: INQUIRY_RECIPIENT_EMAIL,
        message: 'Inquiry payload exceeds maximum allowed size.',
      },
    };
  }

  // 2. Honeypot check: if bot filled websiteHoneypot or honeypotWebsite, reject immediately
  if (rawBody && typeof rawBody === 'object') {
    const recordBody = rawBody as Record<string, unknown>;
    const hp1 =
      typeof recordBody.websiteHoneypot === 'string'
        ? recordBody.websiteHoneypot.trim()
        : '';
    const hp2 =
      typeof recordBody.honeypotWebsite === 'string'
        ? recordBody.honeypotWebsite.trim()
        : '';
    if (hp1.length > 0 || hp2.length > 0) {
      return {
        httpStatus: 400,
        body: {
          ok: false,
          delivered: false,
          deliveryStatus: 'failed',
          inquiryId: '',
          recipientEmail: INQUIRY_RECIPIENT_EMAIL,
          message: 'Spam protection triggered.',
        },
      };
    }
  }

  // 3. Check idempotency key first so duplicate clicks return the existing response
  pruneIdempotencyStore(nowMs);
  const candidateKey =
    rawBody &&
    typeof rawBody === 'object' &&
    typeof (rawBody as Record<string, unknown>).idempotencyKey === 'string'
      ? ((rawBody as Record<string, unknown>).idempotencyKey as string).trim()
      : '';

  if (candidateKey && idempotencyStore.has(candidateKey)) {
    const existing = idempotencyStore.get(candidateKey)!;
    return {
      httpStatus: 200,
      body: existing.response,
    };
  }

  // 4. Rate limiting check
  const rateLimit = checkInquiryRateLimit(clientIp, nowMs);
  if (!rateLimit.allowed) {
    return {
      httpStatus: 429,
      body: {
        ok: false,
        delivered: false,
        deliveryStatus: 'rate_limited',
        inquiryId: '',
        recipientEmail: INQUIRY_RECIPIENT_EMAIL,
        message: `Too many requests. Please wait ${rateLimit.retryAfterSeconds} seconds before trying again.`,
      },
    };
  }

  // 5. Full server-side schema & business validation against PUBLISHED_PROJECTS only
  const validation = validateFullInquiryPayload(rawBody, PUBLISHED_PROJECTS);
  if (!validation.valid || !validation.sanitized) {
    return {
      httpStatus: 422,
      body: {
        ok: false,
        delivered: false,
        deliveryStatus: 'validation_error',
        inquiryId: '',
        recipientEmail: INQUIRY_RECIPIENT_EMAIL,
        message: 'Please review the highlighted fields and try again.',
        errors: validation.errors,
      },
    };
  }

  const sanitized: InquirySubmissionRequest = validation.sanitized;
  const inquiryId = generateInquiryId(sanitized.idempotencyKey, nowMs);

  const record: YilleeProjectInquiryRecord = {
    inquiryId,
    idempotencyKey: sanitized.idempotencyKey,
    createdAt: new Date(nowMs).toISOString(),
    source: sanitized.source,
    selectedServices: sanitized.selectedServices,
    serviceFinderAnswers: sanitized.serviceFinderAnswers,
    referenceProjectId: sanitized.referenceProjectId,
    projectDescription: sanitized.projectDescription,
    referenceUrl: sanitized.referenceUrl,
    desiredOutcomes: sanitized.desiredOutcomes,
    projectOrigin: sanitized.projectOrigin,
    budgetRange: sanitized.budgetRange,
    timeline: sanitized.timeline,
    contactName: sanitized.contactName,
    contactEmail: sanitized.contactEmail,
    company: sanitized.company,
    phone: sanitized.phone,
    consentVersion: sanitized.consentVersion || CONSENT_VERSION,
    privacyConsentAccepted: true,
    marketingConsentAccepted: Boolean(sanitized.marketingConsentAccepted),
    language: sanitized.language || 'en',
    recipientEmail: INQUIRY_RECIPIENT_EMAIL,
    deliveryStatus: 'unconfigured',
  };

  const fallbackMailtoUrl = buildInquiryMailtoFallback(record);

  // 6. Attempt delivery via configured server-side adapters / webhooks
  let yilleeDelivered = false;
  let emailDelivered = false;
  let adapterAttempted = false;
  let deliveryError: string | undefined;

  if (envConfig.customYilleeAdapter) {
    adapterAttempted = true;
    try {
      const res = await envConfig.customYilleeAdapter.createLeadFromInquiry(
        record
      );
      yilleeDelivered = res.delivered;
      if (!res.delivered && res.error) deliveryError = res.error;
    } catch (err) {
      deliveryError =
        err instanceof Error ? err.message : 'Yillee CRM adapter error';
    }
  } else if (
    envConfig.yilleeWebhookUrl &&
    isValidWebhookDestinationUrl(envConfig.yilleeWebhookUrl)
  ) {
    adapterAttempted = true;
    try {
      const timestampHeader = String(Math.floor(nowMs / 1000));
      const payloadJson = JSON.stringify({
        event: 'rainbyte.project_inquiry.created',
        schemaVersion: '2026-11-v1',
        recipientEmail: INQUIRY_RECIPIENT_EMAIL,
        record,
      });

      const signingSecret =
        envConfig.yilleeWebhookSecret || envConfig.yilleeApiKey;
      const signature =
        signingSecret && envConfig.signPayloadFn
          ? envConfig.signPayloadFn(payloadJson, signingSecret, timestampHeader)
          : undefined;

      const resp = await fetch(envConfig.yilleeWebhookUrl.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': record.idempotencyKey,
          'X-Rainbyte-Inquiry-Id': record.inquiryId,
          'X-Rainbyte-Timestamp': timestampHeader,
          ...(envConfig.yilleeApiKey
            ? { Authorization: `Bearer ${envConfig.yilleeApiKey}` }
            : {}),
          ...(signature ? { 'X-Rainbyte-Signature': signature } : {}),
        },
        body: payloadJson,
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });
      if (resp.ok) {
        yilleeDelivered = true;
      } else {
        deliveryError = `Yillee webhook responded with status ${resp.status}`;
      }
    } catch (err) {
      deliveryError =
        err instanceof Error ? err.message : 'Yillee webhook network error';
    }
  }

  if (envConfig.customEmailAdapter) {
    adapterAttempted = true;
    try {
      const res = await envConfig.customEmailAdapter.sendInquiryNotification(
        record,
        INQUIRY_RECIPIENT_EMAIL
      );
      emailDelivered = res.delivered;
      if (!res.delivered && res.error) deliveryError = res.error;
    } catch (err) {
      deliveryError =
        err instanceof Error ? err.message : 'Email notification adapter error';
    }
  } else if (
    envConfig.emailWebhookUrl &&
    isValidWebhookDestinationUrl(envConfig.emailWebhookUrl)
  ) {
    adapterAttempted = true;
    try {
      const resp = await fetch(envConfig.emailWebhookUrl.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': record.idempotencyKey,
          ...(envConfig.emailWebhookSecret
            ? { 'X-Webhook-Secret': envConfig.emailWebhookSecret }
            : {}),
        },
        body: JSON.stringify({
          to: INQUIRY_RECIPIENT_EMAIL,
          replyTo: record.contactEmail,
          subject: `Rainbyte Studio Project Inquiry (${record.inquiryId}) — ${record.contactName}`,
          text: formatInquirySummaryText(record),
          record,
        }),
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });
      if (resp.ok) {
        emailDelivered = true;
      } else {
        deliveryError = `Email webhook responded with status ${resp.status}`;
      }
    } catch (err) {
      deliveryError =
        err instanceof Error ? err.message : 'Email webhook network error';
    }
  }

  const delivered = yilleeDelivered || emailDelivered;
  const deliveryStatus = delivered
    ? 'delivered'
    : adapterAttempted
    ? 'failed'
    : 'unconfigured';

  record.deliveryStatus = deliveryStatus;

  const responseBody: InquirySubmissionResponse = {
    ok: true,
    delivered,
    deliveryStatus,
    inquiryId,
    createdAt: record.createdAt,
    recipientEmail: INQUIRY_RECIPIENT_EMAIL,
    message: delivered
      ? 'Thanks for reaching out. Your project inquiry has been received.'
      : deliveryStatus === 'unconfigured'
      ? `Your project inquiry (${inquiryId}) has been validated and structured. Because automated server-side email/CRM delivery is not configured in this preview environment, please complete delivery to ${INQUIRY_RECIPIENT_EMAIL} using the direct email action below.`
      : `Automated delivery encountered an issue (${
          deliveryError || 'service unavailable'
        }). You can send your formatted inquiry directly to ${INQUIRY_RECIPIENT_EMAIL} below without losing your details.`,
    fallbackMailtoUrl,
    record,
  };

  idempotencyStore.set(sanitized.idempotencyKey, {
    response: responseBody,
    createdAtMs: nowMs,
  });

  return {
    httpStatus: 200,
    body: responseBody,
  };
}

/**
 * Client-side helper to submit the inquiry to POST /api/inquiries.
 * Falls back cleanly to local deterministic processing (`deliveryStatus: 'unconfigured'`)
 * if deployed to a static-only host without the Express server.
 */
export async function submitProjectInquiry(
  payload: InquirySubmissionRequest
): Promise<InquirySubmissionResponse> {
  try {
    const response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = (await response.json()) as InquirySubmissionResponse;
      return data;
    }
  } catch {
    // Static environment without Express server; fall through to truthful unconfigured processor
  }

  const fallbackResult = await processServerInquirySubmission(
    payload,
    'client-local',
    {}
  );
  return fallbackResult.body;
}
