import test from 'node:test';
import assert from 'node:assert/strict';
import { handleCheckoutRequest, type SessionStore } from './checkout';

function memoryStore(): SessionStore {
  const entries = new Map<string, { data: unknown; etag: string }>();
  let version = 0;
  return {
    async getWithMetadata(key) { return structuredClone(entries.get(key) ?? null); },
    async setJSON(key, data, options) {
      const previous = entries.get(key);
      if ((options?.onlyIfNew && previous) || (options?.onlyIfMatch && previous?.etag !== options.onlyIfMatch)) return { modified: false };
      entries.set(key, { data: structuredClone(data), etag: String(++version) });
      return { modified: true };
    },
  };
}
const base = 'https://example.netlify.app/api/checkout-sessions';
const request = (path = '', method = 'GET', body?: unknown) => new Request(base + path, {
  method, ...(body === undefined ? {} : { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
});
const cart = { items: [{ dishId: 'test', name: 'Test dish', price: 349, quantity: 1, image: '', category: 'Dim Sum' }] };

test('Netlify checkout creates a shared session and supports phone payment and desktop polling', async () => {
  const store = memoryStore();
  const created = await handleCheckoutRequest(request('', 'POST', cart), store);
  assert.equal(created.status, 201);
  const { session, publicAppUrl } = await created.json();
  assert.equal(publicAppUrl, 'https://example.netlify.app');
  assert.equal(session.grandTotal, 366);
  const paid = await handleCheckoutRequest(request(`/${session.id}/pay`, 'POST'), store);
  assert.equal(paid.status, 200);
  const polled = await handleCheckoutRequest(request(`/${session.id}`), store);
  assert.equal((await polled.json()).session.status, 'paid');
  assert.equal(polled.headers.get('cache-control'), 'no-store');
  const rejected = await handleCheckoutRequest(request(`/${session.id}/reject`, 'POST'), store);
  assert.equal(rejected.status, 409);
});

test('invalid, missing and expired sessions return explicit errors', async () => {
  const store = memoryStore();
  assert.equal((await handleCheckoutRequest(request('', 'POST', {}), store)).status, 400);
  assert.equal((await handleCheckoutRequest(request('/missing'), store)).status, 404);
  const response = await handleCheckoutRequest(request('', 'POST', cart), store);
  const { session } = await response.json();
  session.expiresAt = Date.now() - 1;
  await store.setJSON(session.id, session);
  assert.equal((await handleCheckoutRequest(request(`/${session.id}/pay`, 'POST'), store)).status, 409);
  assert.equal((await (await handleCheckoutRequest(request(`/${session.id}`), store)).json()).session.status, 'expired');
});

test('concurrent payment and rejection cannot both succeed', async () => {
  const store = memoryStore();
  const { session } = await (await handleCheckoutRequest(request('', 'POST', cart), store)).json();
  const responses = await Promise.all(['pay', 'reject'].map(action => handleCheckoutRequest(request(`/${session.id}/${action}`, 'POST'), store)));
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
});
