import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { Firestore } from '@google-cloud/firestore';
import { createAppServer } from '../../server.ts';
import { createInquiryDelivery } from './inquiryDelivery.ts';

test('HTTP inquiry delivery persists retries and validates CRM acknowledgements', {
  skip: !process.env.FIRESTORE_EMULATOR_HOST,
  timeout: 30_000,
}, async () => {
  const db = new Firestore({ projectId: 'demo-yillee-test', databaseId: 'rainbyte-outbox-test' });
  const apiKey = 'test-only-website-bearer-credential-123';
  const signingSecret = 'test-only-website-signing-credential-456';
  const requests: { body: string; timestamp: string }[] = [];
  let crmStatus = 503;
  let invalidAcknowledgement = false;
  const crm = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString('utf8');
    const timestamp = String(req.headers['x-rainbyte-timestamp']);
    const signature = createHmac('sha256', signingSecret).update(timestamp + '.').update(body).digest('hex');
    if (signature !== req.headers['x-rainbyte-signature'] || req.headers.authorization !== 'Bearer ' + apiKey) {
      res.writeHead(401).end();
      return;
    }
    requests.push({ body, timestamp });
    const { record } = JSON.parse(body);
    res.writeHead(crmStatus, { 'Content-Type': 'application/json' }).end(JSON.stringify({
      success: !invalidAcknowledgement, leadId: 'test-lead', inquiryId: record?.inquiryId,
    }));
  });
  crm.listen(0, '127.0.0.1');
  await once(crm, 'listening');
  const address = (server: typeof crm) => 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  let time = Date.now();
  const createWebsite = async () => {
    const delivery = createInquiryDelivery({
      db, url: address(crm), apiKey, signingSecret, now: () => time,
      authorizeDrain: async (authorization) => authorization === 'Bearer isolated-test-worker',
    });
    const app = await createAppServer({ isProduction: true, mountViteInDev: false, inquiryDelivery: delivery });
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    return server;
  };
  const close = async (server: typeof crm) => {
    server.close();
    await once(server, 'close');
  };
  let website = await createWebsite();
  const payload = {
    idempotencyKey: 'inq-' + crypto.randomUUID(),
    selectedServices: ['web-design-dev'],
    projectDescription: 'Synthetic project inquiry for isolated integration testing.',
    contactName: '  Test Visitor  ',
    contactEmail: 'VISITOR@example.test',
    source: 'service-finder',
    privacyConsentAccepted: true,
  };
  const submit = (body: unknown = payload) => fetch(address(website) + '/api/inquiries', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const drain = (authorized = true) => fetch(address(website) + '/api/internal/inquiries/drain', {
    method: 'POST', headers: authorized ? { Authorization: 'Bearer isolated-test-worker' } : {},
  });
  try {
    assert.equal((await submit({ ...payload, privacyConsentAccepted: 'true' })).status, 422);
    assert.equal((await submit({ ...payload, contactName: { invalid: true } })).status, 422);
    assert.equal((await drain(false)).status, 401);
    const first = await submit();
    assert.equal(first.status, 202);
    const accepted = await first.json();
    assert.equal(accepted.deliveryStatus, 'queued');
    assert.equal(accepted.delivered, false);
    assert.equal(accepted.fallbackMailtoUrl, undefined);
    const sent = JSON.parse(requests[0].body).record;
    assert.equal(sent.contactName, 'Test Visitor');
    assert.equal(sent.contactEmail, 'visitor@example.test');
    assert.equal(sent.privacyConsentAccepted, undefined);
    assert.equal(sent.marketingConsentAccepted, false);
    assert.equal(sent.consentVersion, '2026-11-v1');
    assert.equal((await submit({ ...payload, projectDescription: payload.projectDescription + ' Changed.' })).status, 409);
    assert.equal((await drain()).status, 204);
    assert.equal(requests.length, 1);

    await close(website);
    website = await createWebsite();
    crmStatus = 200;
    invalidAcknowledgement = true;
    time += 80_000;
    assert.equal((await drain()).status, 204);
    assert.equal(requests.length, 2);
    assert.equal(requests[1].body, requests[0].body);
    assert.notEqual(requests[1].timestamp, requests[0].timestamp);
    assert.equal((await submit()).status, 202);

    invalidAcknowledgement = false;
    time += 140_000;
    const drainResults = await Promise.all([drain(), drain()]);
    assert.deepEqual(drainResults.map((result) => result.status), [204, 204]);
    const delivered = await submit();
    assert.equal(delivered.status, 200);
    assert.equal((await delivered.json()).inquiryId, accepted.inquiryId);
    assert.equal(requests.length, 3);
    const deliveredEntries = await db.collection('inquiry_outbox').where('inquiryId', '==', accepted.inquiryId).get();
    assert.equal(deliveredEntries.docs[0].data().record, undefined);

    crmStatus = 409;
    const rejected = { ...payload, idempotencyKey: 'inq-' + crypto.randomUUID() };
    const rejectedResponse = await submit(rejected);
    assert.equal(rejectedResponse.status, 502);
    const rejectedBody = await rejectedResponse.json();
    assert.ok(rejectedBody.fallbackMailtoUrl?.startsWith('mailto:hello@rainbyte.studio?'));
    assert.ok(decodeURIComponent(rejectedBody.fallbackMailtoUrl).includes(rejectedBody.inquiryId));
    time += 3600_000;
    assert.equal((await drain()).status, 204);
    assert.equal((await submit(rejected)).status, 502);
    assert.equal(requests.length, 4);
  } finally {
    await Promise.all([close(website), close(crm)]);
    await db.terminate();
  }
});
