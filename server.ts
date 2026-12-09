import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import {
  ExistingReservation,
  ReservationPayload,
  TableCartItem,
  CheckoutSessionRecord,
  calculateCheckoutBreakdown,
  canTransitionCheckoutStatus,
  computeSlotAvailability,
  validateReservationRequest,
} from './src/utils/wokLogic.ts';

const PORT = 3000;
const DATA_FILE = path.resolve(process.cwd(), '.reservations-store.json');
const CHECKOUT_FILE = path.resolve(process.cwd(), '.checkout-sessions.json');
const SESSION_TTL_MS = 5 * 60 * 1000; // 5 minutes

const SEED_RESERVATIONS: ExistingReservation[] = [
  {
    id: 'res-seed-1',
    confirmationCode: 'WOK-8821',
    createdAt: '2026-12-08T18:00:00.000Z',
    guests: 4,
    date: '2026-12-12',
    time: '07:00 PM',
    name: 'Aarav Mehta',
    phone: '+91 98200 23110',
    specialRequest: 'Corner velvet booth near the lantern bar',
  },
  {
    id: 'res-seed-2',
    confirmationCode: 'WOK-8824',
    createdAt: '2026-12-08T19:15:00.000Z',
    guests: 2,
    date: '2026-12-12',
    time: '08:30 PM',
    name: 'Diya Kapoor',
    phone: '+91 98200 99012',
    specialRequest: 'Anniversary tasting pairing',
  },
];

function loadReservations(): ExistingReservation[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read reservations file, using seed store:', err);
  }
  return [...SEED_RESERVATIONS];
}

function saveReservations(list: ExistingReservation[]): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist reservations file:', err);
  }
}

function loadCheckoutSessions(): Record<string, CheckoutSessionRecord> {
  try {
    if (fs.existsSync(CHECKOUT_FILE)) {
      const raw = fs.readFileSync(CHECKOUT_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, CheckoutSessionRecord>;
      }
    }
  } catch (err) {
    console.warn('Could not read checkout sessions file, initializing empty store:', err);
  }
  return {};
}

function saveCheckoutSessions(map: Record<string, CheckoutSessionRecord>): void {
  try {
    fs.writeFileSync(CHECKOUT_FILE, JSON.stringify(map, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist checkout sessions file:', err);
  }
}

function sanitizeCartItems(rawItems: unknown): TableCartItem[] {
  if (!Array.isArray(rawItems)) return [];
  const valid: TableCartItem[] = [];
  for (const raw of rawItems.slice(0, 20)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const dishId = typeof item.dishId === 'string' ? item.dishId.slice(0, 64) : '';
    const name = typeof item.name === 'string' ? item.name.slice(0, 80) : '';
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    const slotIndex = Number(item.slotIndex || 0);
    const image = typeof item.image === 'string' ? item.image.slice(0, 200) : '';
    const category = typeof item.category === 'string' ? item.category.slice(0, 40) : 'Dim Sum';
    if (
      dishId &&
      name &&
      Number.isFinite(price) &&
      price > 0 &&
      price <= 20000 &&
      Number.isInteger(quantity) &&
      quantity >= 1 &&
      quantity <= 20
    ) {
      valid.push({
        dishId,
        name,
        price,
        quantity,
        slotIndex,
        image,
        category,
      });
    }
  }
  return valid;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  let reservations: ExistingReservation[] = loadReservations();
  const checkoutSessions: Record<string, CheckoutSessionRecord> = loadCheckoutSessions();

  // GET /api/reservations/availability?date=YYYY-MM-DD
  app.get('/api/reservations/availability', (req, res) => {
    const date =
      typeof req.query.date === 'string' && req.query.date
        ? req.query.date
        : new Date().toISOString().slice(0, 10);

    const slots = computeSlotAvailability(date, reservations);
    res.json({
      date,
      slots,
      totalBookingsForDate: reservations.filter((r) => r.date === date).length,
    });
  });

  // GET /api/reservations
  app.get('/api/reservations', (_req, res) => {
    res.json({ reservations });
  });

  // POST /api/reservations
  app.post('/api/reservations', (req, res) => {
    const payload: ReservationPayload = {
      guests: Number(req.body?.guests),
      date: String(req.body?.date || ''),
      time: String(req.body?.time || ''),
      name: String(req.body?.name || ''),
      phone: String(req.body?.phone || ''),
      specialRequest: req.body?.specialRequest ? String(req.body.specialRequest) : undefined,
    };

    const validation = validateReservationRequest(payload, reservations);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const confirmationCode = `WOK-${Math.floor(1000 + Math.random() * 9000)}`;
    const created: ExistingReservation = {
      ...payload,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      id: `res-${Date.now()}`,
      confirmationCode,
      createdAt: new Date().toISOString(),
    };

    reservations = [created, ...reservations];
    saveReservations(reservations);

    const updatedSlots = computeSlotAvailability(payload.date, reservations);
    res.status(201).json({
      reservation: created,
      slots: updatedSlots,
    });
  });

  // POST /api/checkout-sessions — creates a 5-minute dummy QR payment session
  app.post('/api/checkout-sessions', (req, res) => {
    const items = sanitizeCartItems(req.body?.items);
    if (items.length === 0) {
      res.status(400).json({ error: 'Please select at least one dish to create a checkout session.' });
      return;
    }

    const breakdown = calculateCheckoutBreakdown(items, 0.05);
    const now = Date.now();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const sessionId = `chk_${now.toString(36)}_${randomSuffix}`;
    const orderRef = `WOK-ORD-${randomSuffix}`;
    const bookingRef = `WOK-BK-${Math.floor(1000 + Math.random() * 9000)}`;

    let reservationSnapshot: CheckoutSessionRecord['reservation'] = undefined;
    if (req.body?.reservation && typeof req.body.reservation === 'object') {
      const r = req.body.reservation as Record<string, unknown>;
      reservationSnapshot = {
        guests: Math.max(1, Math.min(12, Number(r.guests) || 2)),
        date: typeof r.date === 'string' ? r.date.slice(0, 20) : '2026-12-10',
        time: typeof r.time === 'string' ? r.time.slice(0, 20) : '7:30 PM',
        seatingLabel: typeof r.seatingLabel === 'string' ? r.seatingLabel.slice(0, 40) : 'Terrace',
        name: typeof r.name === 'string' ? r.name.trim().slice(0, 80) : 'Guest',
        phone: typeof r.phone === 'string' ? r.phone.trim().slice(0, 25) : '',
      };
    }

    const session: CheckoutSessionRecord = {
      id: sessionId,
      orderRef,
      bookingRef,
      status: 'pending',
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
      items,
      subtotal: breakdown.subtotal,
      gstAmount: breakdown.gstAmount,
      grandTotal: breakdown.grandTotal,
      reservation: reservationSnapshot,
    };

    checkoutSessions[sessionId] = session;
    saveCheckoutSessions(checkoutSessions);

    res.status(201).json({
      session,
      publicAppUrl: process.env.APP_URL || '',
    });
  });

  // GET /api/checkout-sessions/:id — returns live session state (auto-expires after 5 min)
  app.get('/api/checkout-sessions/:id', (req, res) => {
    const sessionId = String(req.params.id || '').trim();
    const session = checkoutSessions[sessionId];
    if (!session) {
      res.status(404).json({ error: 'Checkout session not found.' });
      return;
    }

    if (session.status === 'pending' && Date.now() > session.expiresAt) {
      session.status = 'expired';
      saveCheckoutSessions(checkoutSessions);
    }

    res.json({
      session,
      publicAppUrl: process.env.APP_URL || '',
    });
  });

  // POST /api/checkout-sessions/:id/pay — marks dummy QR payment as PAID
  app.post('/api/checkout-sessions/:id/pay', (req, res) => {
    const sessionId = String(req.params.id || '').trim();
    const session = checkoutSessions[sessionId];
    if (!session) {
      res.status(404).json({ error: 'Checkout session not found.' });
      return;
    }

    const check = canTransitionCheckoutStatus(session.status, 'paid', session.expiresAt, Date.now());
    if (!check.allowed) {
      session.status = check.effectiveStatus;
      saveCheckoutSessions(checkoutSessions);
      res.status(409).json({
        error: check.reason,
        session,
      });
      return;
    }

    session.status = 'paid';
    session.paidAt = Date.now();
    saveCheckoutSessions(checkoutSessions);

    res.json({ session });
  });

  // POST /api/checkout-sessions/:id/reject — marks dummy QR payment as REJECTED
  app.post('/api/checkout-sessions/:id/reject', (req, res) => {
    const sessionId = String(req.params.id || '').trim();
    const session = checkoutSessions[sessionId];
    if (!session) {
      res.status(404).json({ error: 'Checkout session not found.' });
      return;
    }

    const check = canTransitionCheckoutStatus(session.status, 'rejected', session.expiresAt, Date.now());
    if (!check.allowed) {
      session.status = check.effectiveStatus;
      saveCheckoutSessions(checkoutSessions);
      res.status(409).json({
        error: check.reason,
        session,
      });
      return;
    }

    session.status = 'rejected';
    session.rejectedAt = Date.now();
    saveCheckoutSessions(checkoutSessions);

    res.json({ session });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THE WOK server listening on http://localhost:${PORT}`);
  });
}

startServer();
