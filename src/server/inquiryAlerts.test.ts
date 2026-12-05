import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STALE_BACKLOG_MS, staleBacklogSummary } from './inquiryDelivery.ts';

const now = Date.parse('2026-12-05T10:00:00Z');
const iso = (msAgo: number) => new Date(now - msAgo).toISOString();

test('stale backlog summary ignores recent, delivered and failed entries', () => {
  assert.equal(staleBacklogSummary([], now), undefined);
  assert.equal(staleBacklogSummary([
    { state: 'queued', createdAt: iso(STALE_BACKLOG_MS - 1000), inquiryId: 'recent' },
    { state: 'delivered', createdAt: iso(STALE_BACKLOG_MS * 4), inquiryId: 'done' },
    { state: 'failed', createdAt: iso(STALE_BACKLOG_MS * 4), inquiryId: 'failed' },
    { state: 'queued', createdAt: 'not-a-date', inquiryId: 'bad' },
  ], now), undefined);
});

test('stale backlog summary reports count, oldest age and references only', () => {
  const summary = staleBacklogSummary([
    { state: 'queued', createdAt: iso(45 * 60_000), inquiryId: 'RB-1' },
    { state: 'queued', createdAt: iso(120 * 60_000), inquiryId: 'RB-2' },
    { state: 'queued', createdAt: iso(60_000), inquiryId: 'RB-3' },
  ], now);
  assert.deepEqual(summary, { count: 2, oldestAgeMinutes: 120, inquiryIds: ['RB-1', 'RB-2'] });
});
