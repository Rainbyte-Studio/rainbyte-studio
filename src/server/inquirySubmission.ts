import { createHash } from 'node:crypto';
import type { InquirySubmissionResponse, YilleeProjectInquiryRecord } from '../types/inquiry.ts';
import { PUBLISHED_PROJECTS } from '../data/projects.ts';
import { validateFullInquiryPayload } from '../utils/inquiryValidation.ts';
import { buildInquiryMailtoFallback, INQUIRY_RECIPIENT_EMAIL } from '../utils/inquirySubmission.ts';
import type { DeliveryState, InquiryDelivery } from './inquiryDelivery.ts';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const MAX_RATE_LIMIT_KEYS = 5000;
const rateLimitStore = new Map<string, { timestamps: number[]; lastSeenMs: number }>();

export function resetInquiryServerStoresForTesting() {
  rateLimitStore.clear();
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

export async function processServerInquirySubmission(
  rawBody: unknown,
  clientIp: string,
  delivery?: Pick<InquiryDelivery, 'accept'>,
  nowMs = Date.now(),
): Promise<{ httpStatus: number; retryAfterSeconds?: number; body: InquirySubmissionResponse }> {
  const error = (httpStatus: number, deliveryStatus: InquirySubmissionResponse['deliveryStatus'],
    message: string, errors?: Record<string, string>, retryAfterSeconds?: number, fallbackMailtoUrl?: string) => ({
    httpStatus, retryAfterSeconds,
    body: { ok: false, delivered: false, deliveryStatus, inquiryId: '', recipientEmail: INQUIRY_RECIPIENT_EMAIL,
      message, ...(errors && { errors }), ...(fallbackMailtoUrl && { fallbackMailtoUrl }) },
  });

  if (Buffer.byteLength(JSON.stringify(rawBody ?? {})) > 24 * 1024) {
    return error(413, 'failed', 'Inquiry payload exceeds maximum allowed size.');
  }

  const body = rawBody as Record<string, unknown> | null;
  if ([body?.websiteHoneypot, body?.honeypotWebsite].some((value) =>
    value !== undefined && (typeof value !== 'string' || value.trim()))) {
    return error(400, 'validation_error', 'Spam protection triggered.');
  }
  const limit = checkInquiryRateLimit(clientIp, nowMs);
  if (!limit.allowed) {
    return error(429, 'rate_limited', 'Too many requests. Wait before trying again.', undefined, limit.retryAfterSeconds);
  }
  const validation = validateFullInquiryPayload(rawBody, PUBLISHED_PROJECTS);
  if (!validation.valid || !validation.sanitized) {
    return error(422, 'validation_error', 'Please review the highlighted fields and try again.', validation.errors);
  }

  let deliveryStatus: DeliveryState | 'unconfigured' = delivery ? 'queued' : 'unconfigured';
  const record: YilleeProjectInquiryRecord = {
    ...validation.sanitized,
    inquiryId: 'RB-' + createHash('sha256').update(validation.sanitized.idempotencyKey).digest('hex').slice(0, 24).toUpperCase(),
    createdAt: new Date(nowMs).toISOString(),
    recipientEmail: INQUIRY_RECIPIENT_EMAIL,
    deliveryStatus,
  };

  if (delivery) {
    try {
      const accepted = await delivery.accept(record);
      if (accepted === 'conflict') {
        return error(409, 'failed', 'This inquiry reference is already in use. Keep the original details to retry, or start a new inquiry.');
      }
      record.inquiryId = accepted.inquiryId;
      record.createdAt = accepted.createdAt;
      deliveryStatus = accepted.state;
      record.deliveryStatus = deliveryStatus;
    } catch {
      console.error(JSON.stringify({ event: 'inquiry_persistence_unavailable' }));
      // Receipt is unknown: the visitor may retry with the same key, or send the
      // inquiry by email so it is never left without a way through.
      return error(503, 'failed', 'We could not confirm receipt. Please retry this inquiry or send it by email.',
        undefined, undefined, buildInquiryMailtoFallback(record));
    }
  }

  const { inquiryId, createdAt } = record;
  const status = {
    delivered: { httpStatus: 200, message: 'Thanks for reaching out. Your project inquiry has been received.' },
    queued: { httpStatus: 202, message: 'Your inquiry was saved and is queued for delivery to our team.' },
    failed: { httpStatus: 502, message: 'We saved your inquiry, but delivery could not be confirmed. Please also send it by email with reference ' + inquiryId + '.' },
    unconfigured: { httpStatus: 200, message: 'Online delivery is unavailable. Use the email action below to send your inquiry.' },
  } as const;
  const { httpStatus, message } = status[deliveryStatus];
  return {
    httpStatus,
    body: {
      ok: deliveryStatus !== 'failed',
      delivered: deliveryStatus === 'delivered',
      deliveryStatus, inquiryId, createdAt, recipientEmail: INQUIRY_RECIPIENT_EMAIL, message, record,
      // Email fallback whenever the studio has not confirmed receipt by itself.
      ...((deliveryStatus === 'unconfigured' || deliveryStatus === 'failed') &&
        { fallbackMailtoUrl: buildInquiryMailtoFallback(record) }),
    },
  };
}
