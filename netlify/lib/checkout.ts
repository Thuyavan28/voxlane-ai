import { randomUUID } from 'node:crypto';
import { sanitizeCartItems } from '../../src/utils/checkoutItems';
import { calculateCheckoutBreakdown, canTransitionCheckoutStatus, type CheckoutSessionRecord } from '../../src/utils/wokLogic';

export interface SessionStore {
  getWithMetadata(key: string, options: { type: 'json' }): Promise<{ data: unknown; etag: string } | null>;
  setJSON(key: string, value: unknown, options?: { onlyIfMatch?: string; onlyIfNew?: boolean }): Promise<{ modified: boolean }>;
}

const json = (value: unknown, status = 200) => Response.json(value, {
  status, headers: { 'Cache-Control': 'no-store' },
});

export async function handleCheckoutRequest(request: Request, store: SessionStore) {
  const url = new URL(request.url);
  const match = url.pathname.match(/^\/api\/checkout-sessions(?:\/([\w-]+))?(?:\/(pay|reject))?\/?$/);
  if (!match) return json({ error: 'Checkout route not found.' }, 404);
  const [, id, action] = match;
  if (!id && request.method === 'POST') {
    const text = await request.text();
    if (text.length > 65536) return json({ error: 'Request too large.' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'Invalid JSON.' }, 400); }
    const items = sanitizeCartItems(body?.items);
    if (!items.length) return json({ error: 'Please select at least one dish.' }, 400);
    const totals = calculateCheckoutBreakdown(items);
    const now = Date.now();
    const token = randomUUID();
    const session: CheckoutSessionRecord = {
      id: `chk_${token}`, orderRef: `WOK-ORD-${token.slice(0, 8).toUpperCase()}`,
      bookingRef: `WOK-BK-${token.slice(9, 17).toUpperCase()}`,
      status: 'pending', createdAt: now, expiresAt: now + 300000,
      items, subtotal: totals.subtotal, gstAmount: totals.gstAmount, grandTotal: totals.grandTotal,
    };
    const r = body?.reservation;
    if (r && typeof r === 'object') {
      const field = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';
      session.reservation = {
        guests: Math.max(1, Math.min(12, Number(r.guests) || 2)),
        date: field(r.date, 20), time: field(r.time, 20), seatingLabel: field(r.seatingLabel, 40),
        name: field(r.name, 80) || 'Guest', phone: field(r.phone, 25),
      };
    }
    await store.setJSON(session.id, session, { onlyIfNew: true });
    return json({ session, publicAppUrl: url.origin }, 201);
  }
  if (!id || (action ? request.method !== 'POST' : request.method !== 'GET')) {
    return json({ error: 'Method not allowed.' }, 405);
  }
  // Conditional writes prevent concurrent pay/reject requests from overwriting a terminal state.
  for (let attempt = 0; attempt < 3; attempt++) {
    const entry = await store.getWithMetadata(id, { type: 'json' });
    if (!entry) return json({ error: 'This demo payment session could not be found.' }, 404);
    const session = entry.data as CheckoutSessionRecord;
    if (session.status === 'pending' && Date.now() >= session.expiresAt) session.status = 'expired';
    if (!action) return json({ session, publicAppUrl: url.origin });
    const next = action === 'pay' ? 'paid' : 'rejected';
    const transition = canTransitionCheckoutStatus(session.status, next, session.expiresAt);
    if (!transition.allowed) return json({ session, error: transition.reason }, 409);
    session.status = next;
    if (next === 'paid') session.paidAt = Date.now();
    else session.rejectedAt = Date.now();
    const result = await store.setJSON(id, session, { onlyIfMatch: entry.etag });
    if (result.modified) return json({ session });
  }
  return json({ error: 'Checkout changed. Refresh and try again.' }, 409);
}
