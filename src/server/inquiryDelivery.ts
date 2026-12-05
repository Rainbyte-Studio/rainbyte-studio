import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { FieldValue, Firestore } from '@google-cloud/firestore';
import { OAuth2Client } from 'google-auth-library';
import type { YilleeProjectInquiryRecord } from '../types/inquiry.ts';

const COLLECTION = 'inquiry_outbox';
const LEASE_MS = 60_000;
const MAX_ATTEMPTS = 12;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
/** A queued inquiry older than this is reported as a stale backlog. */
export const STALE_BACKLOG_MS = 30 * 60_000;
/** Retries from this attempt on are reported as delayed deliveries. */
const DELAYED_ATTEMPT = 3;
export type DeliveryState = 'queued' | 'delivered' | 'failed';
type Outcome = { state: 'delivered' } | { state: 'retry' | 'failed'; code: string };
type Entry = {
  fingerprint: string;
  inquiryId: string;
  createdAt: string;
  state: DeliveryState;
  record?: YilleeProjectInquiryRecord;
  dueAt?: number;
  attempts: number;
};

export interface InquiryDelivery {
  accept(record: YilleeProjectInquiryRecord): Promise<Pick<Entry, 'state' | 'inquiryId' | 'createdAt'> | 'conflict'>;
  drain(): Promise<void>;
  authorizeDrain(authorization: string | undefined): Promise<boolean>;
}

export function isValidWebhookDestinationUrl(rawUrl?: string): boolean {
  try {
    const url = new URL(rawUrl || '');
    if (url.username || url.password || url.hash || url.hostname === 'metadata.google.internal' ||
        url.hostname.startsWith('169.254.')) return false;
    return (url.protocol === 'https:' && url.hostname.includes('.')) ||
      (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
  } catch {
    return false;
  }
}

/**
 * Operational log line. Cloud Run (Cloud Logging) reads `severity` from JSON
 * output, so log-based alert policies can match on severity and `event`.
 * Only references, counts and codes: never contact details or project text.
 */
export function logOperation(severity: 'INFO' | 'WARNING' | 'ERROR', event: string, fields: Record<string, unknown> = {}) {
  const line = JSON.stringify({ severity, event, ...fields });
  if (severity === 'ERROR') console.error(line);
  else if (severity === 'WARNING') console.warn(line);
  else console.info(line);
}

/** Summarises due queue entries that have waited longer than the stale threshold. */
export function staleBacklogSummary(entries: { state?: string; createdAt?: string; inquiryId?: string }[], nowMs: number) {
  const stale = entries.filter((entry) => {
    const created = Date.parse(entry.createdAt ?? '');
    return entry.state === 'queued' && Number.isFinite(created) && nowMs - created > STALE_BACKLOG_MS;
  });
  if (!stale.length) return undefined;
  const oldest = Math.min(...stale.map((entry) => Date.parse(entry.createdAt!)));
  return {
    count: stale.length,
    oldestAgeMinutes: Math.floor((nowMs - oldest) / 60_000),
    inquiryIds: stale.map((entry) => entry.inquiryId ?? '').slice(0, 10),
  };
}

const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export function createInquiryDelivery(options: {
  db: Firestore;
  url: string;
  apiKey: string;
  signingSecret: string;
  authorizeDrain: InquiryDelivery['authorizeDrain'];
  now?: () => number;
}): InquiryDelivery {
  const { db, url, apiKey, signingSecret, authorizeDrain, now = Date.now } = options;
  const outbox = db.collection(COLLECTION);

  async function deliver(record: YilleeProjectInquiryRecord): Promise<Outcome> {
    // Transfer only fields needed by the existing CRM Lead model.
    const { inquiryId, idempotencyKey, createdAt, source, selectedServices, referenceProjectId,
      projectDescription, desiredOutcomes, referenceUrl, projectOrigin, budgetRange, timeline,
      contactName, contactEmail, company, phone, marketingConsentAccepted, consentVersion } = record;
    const body = JSON.stringify({
      event: 'rainbyte.project_inquiry.created',
      schemaVersion: '2026-11-v1',
      record: { inquiryId, idempotencyKey, createdAt, source, selectedServices, referenceProjectId,
        projectDescription, desiredOutcomes, referenceUrl, projectOrigin, budgetRange, timeline,
        contactName, contactEmail, company, phone,
        // Optional opt-in to studio news; Yillee records only an explicit true.
        marketingConsentAccepted: marketingConsentAccepted === true, consentVersion },
    });
    const timestamp = String(Math.floor(now() / 1000));
    const signature = createHmac('sha256', signingSecret).update(timestamp + '.').update(body).digest('hex');
    try {
      const response = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + apiKey,
          'X-Rainbyte-Timestamp': timestamp,
          'X-Rainbyte-Signature': signature,
          'X-Idempotency-Key': idempotencyKey,
          'X-Rainbyte-Inquiry-Id': inquiryId,
        },
        body,
        signal: AbortSignal.timeout(8_000),
      });
      if (response.status === 200) {
        const ack = await response.json();
        if (ack?.success === true && ack.inquiryId === inquiryId && typeof ack.leadId === 'string' && ack.leadId) {
          return { state: 'delivered' };
        }
        return { state: 'retry', code: 'invalid_acknowledgement' };
      }
      await response.body?.cancel();
      return {
        state: response.status >= 500 || [408, 425, 429].includes(response.status) ? 'retry' : 'failed',
        code: 'crm_http_' + response.status,
      };
    } catch {
      return { state: 'retry', code: 'crm_request_failed' };
    }
  }

  async function attempt(id: string): Promise<DeliveryState> {
    const ref = outbox.doc(id);
    const claim = await db.runTransaction(async (tx) => {
      const entry = (await tx.get(ref)).data() as Entry | undefined;
      if (!entry?.record || entry.state !== 'queued' || (entry.dueAt ?? Infinity) > now()) {
        return entry?.state ?? 'queued';
      }
      if (entry.attempts >= MAX_ATTEMPTS) {
        tx.update(ref, { state: 'failed', dueAt: FieldValue.delete(), failureCode: 'retry_limit',
          expiresAt: new Date(now() + RETENTION_MS) });
        return { terminal: entry.inquiryId, attempts: entry.attempts } as const;
      }
      const attemptNumber = entry.attempts + 1;
      tx.update(ref, { attempts: attemptNumber, dueAt: now() + LEASE_MS });
      return { record: entry.record, attemptNumber };
    });
    if (typeof claim === 'string') return claim;
    if ('terminal' in claim) {
      logOperation('ERROR', 'inquiry_delivery_failed', { inquiryId: claim.terminal, attempts: claim.attempts, code: 'retry_limit' });
      return 'failed';
    }

    const outcome = await deliver(claim.record);
    const state = await db.runTransaction(async (tx) => {
      const entry = (await tx.get(ref)).data() as Entry | undefined;
      if (!entry || entry.state !== 'queued' || entry.attempts !== claim.attemptNumber) return entry?.state ?? 'queued';
      if (outcome.state === 'delivered') {
        tx.update(ref, {
          state: 'delivered', record: FieldValue.delete(), dueAt: FieldValue.delete(),
          failureCode: FieldValue.delete(), expiresAt: new Date(now() + RETENTION_MS),
        });
        return 'delivered';
      }
      if (outcome.state === 'retry' && claim.attemptNumber < MAX_ATTEMPTS) {
        const delay = Math.min(60_000 * 2 ** (claim.attemptNumber - 1), 60 * 60_000);
        tx.update(ref, { dueAt: now() + delay + Math.floor(Math.random() * 15_000), failureCode: outcome.code });
        return 'queued';
      }
      tx.update(ref, { state: 'failed', dueAt: FieldValue.delete(), failureCode: outcome.code,
        expiresAt: new Date(now() + RETENTION_MS) });
      return 'failed';
    });
    const code = outcome.state === 'delivered' ? 'confirmed' : outcome.code;
    const fields = { inquiryId: claim.record.inquiryId, state, attempt: claim.attemptNumber, code };
    logOperation('INFO', 'inquiry_delivery', fields);
    if (state === 'failed' && outcome.state !== 'delivered') {
      logOperation('ERROR', 'inquiry_delivery_failed', { inquiryId: fields.inquiryId, attempts: fields.attempt, code });
    } else if (state === 'queued' && outcome.state === 'retry' && claim.attemptNumber >= DELAYED_ATTEMPT) {
      logOperation('WARNING', 'inquiry_delivery_delayed', { inquiryId: fields.inquiryId, attempts: fields.attempt, code });
    }
    return state;
  }

  return {
    async accept(record) {
      const { inquiryId, createdAt, deliveryStatus, ...details } = record;
      const id = digest(record.idempotencyKey);
      const fingerprint = digest(JSON.stringify(details));
      const ref = outbox.doc(id);
      const accepted = await db.runTransaction(async (tx) => {
        const previous = (await tx.get(ref)).data() as Entry | undefined;
        if (previous) return previous.fingerprint === fingerprint ? previous : 'conflict';
        const entry: Entry = {
          fingerprint, inquiryId, createdAt, state: 'queued',
          record: JSON.parse(JSON.stringify(record)), dueAt: now(), attempts: 0,
        };
        tx.create(ref, entry);
        return entry;
      });
      if (accepted === 'conflict') return accepted;
      let state = accepted.state;
      if (state === 'queued') {
        try {
          state = await attempt(id);
        } catch {
          logOperation('ERROR', 'inquiry_attempt_interrupted', { inquiryId: accepted.inquiryId });
        }
      }
      return { state, inquiryId: accepted.inquiryId, createdAt: accepted.createdAt };
    },
    async drain() {
      const due = await outbox.where('dueAt', '<=', now()).orderBy('dueAt').limit(10).get();
      const stale = staleBacklogSummary(due.docs.map((doc) => doc.data() as Entry), now());
      if (stale) logOperation('ERROR', 'inquiry_backlog_stale', stale);
      const results = await Promise.allSettled(due.docs.map((doc) => attempt(doc.id)));
      if (results.some((result) => result.status === 'rejected')) throw new Error('Inquiry drain interrupted');
    },
    authorizeDrain,
  };
}

export function loadInquiryDelivery(isProduction: boolean, env = process.env): InquiryDelivery | undefined {
  const values = [
    env.YILLEE_CRM_WEBHOOK_URL, env.YILLEE_CRM_API_KEY, env.YILLEE_CRM_WEBHOOK_SECRET,
    env.INQUIRY_FIRESTORE_PROJECT_ID, env.INQUIRY_FIRESTORE_DATABASE_ID,
    env.INQUIRY_DRAIN_SERVICE_ACCOUNT, env.INQUIRY_DRAIN_AUDIENCE,
  ].map((value) => value?.trim() ?? '');
  if (values.every((value) => !value)) return undefined;
  const [url, apiKey, signingSecret, projectId, databaseId, schedulerEmail, audience] = values;
  if (values.some((value) => !value) || !isValidWebhookDestinationUrl(url) ||
      (isProduction && !url.startsWith('https://')) ||
      apiKey.length < 32 || signingSecret.length < 32 ||
      (apiKey.length === signingSecret.length && timingSafeEqual(Buffer.from(digest(apiKey)), Buffer.from(digest(signingSecret))))) {
    throw new Error('Incomplete or invalid server-side inquiry delivery configuration.');
  }

  const db = new Firestore({ projectId, databaseId });
  const verifier = new OAuth2Client();
  return createInquiryDelivery({
    db, url, apiKey, signingSecret,
    async authorizeDrain(authorization) {
      if (!authorization?.startsWith('Bearer ')) return false;
      try {
        const ticket = await verifier.verifyIdToken({ idToken: authorization.slice(7), audience });
        const identity = ticket.getPayload();
        return identity?.email_verified === true && identity.email === schedulerEmail;
      } catch {
        return false;
      }
    },
  });
}
