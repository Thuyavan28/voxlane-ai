import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatINR,
  calculateCircularDishPosition,
  allocateTableSlot,
  calculateDynamicTablePlatePositions,
  calculateTableSummary,
  calculateCheckoutBreakdown,
  canTransitionCheckoutStatus,
  getDrinksHeadlineForIndex,
  computeSlotAvailability,
  validateReservationRequest,
  ExistingReservation,
} from './wokLogic';

test('formatINR formats numbers into Indian Rupees with comma separators', () => {
  assert.equal(formatINR(585), '₹585');
  assert.equal(formatINR(2340), '₹2,340');
});

test('calculateCircularDishPosition places active dish at focal angle and scales appropriately', () => {
  const activePos = calculateCircularDishPosition(0, 0, 6, 500, 500, 300, Math.PI);
  assert.equal(activePos.isActive, true);
  assert.equal(activePos.x, 200);
  assert.equal(activePos.y, 500);
  assert.equal(activePos.scale, 1.18);

  const inactivePos = calculateCircularDishPosition(1, 0, 6, 500, 500, 300, Math.PI);
  assert.equal(inactivePos.isActive, false);
  assert.equal(inactivePos.scale, 0.62);
});

test('calculateDynamicTablePlatePositions positions 7 and 10 plates without overlap', () => {
  const sevenPlates = calculateDynamicTablePlatePositions(7);
  assert.equal(sevenPlates.length, 7);
  for (let i = 0; i < sevenPlates.length; i++) {
    for (let j = i + 1; j < sevenPlates.length; j++) {
      const dx = sevenPlates[i].xPercent - sevenPlates[j].xPercent;
      const dy = sevenPlates[i].yPercent - sevenPlates[j].yPercent;
      const distance = Math.hypot(dx, dy);
      assert.ok(distance > 25, `Expected 7 plates to stay at least 25% apart, got ${distance}`);
    }
  }

  const tenPlates = calculateDynamicTablePlatePositions(10);
  assert.equal(tenPlates.length, 10);
  assert.equal(tenPlates.filter((p) => p.ring === 'outer').length, 8);
  assert.equal(tenPlates.filter((p) => p.ring === 'inner').length, 2);
});

test('allocateTableSlot assigns non-overlapping slots and returns -1 when full', () => {
  assert.equal(allocateTableSlot([]), 0);
  assert.equal(allocateTableSlot([0, 1, 2]), 3);
  assert.equal(allocateTableSlot([0, 1, 2, 3, 4, 5, 6]), -1);
});

test('calculateTableSummary and calculateCheckoutBreakdown compute INR subtotal, 5% GST, and grand total', () => {
  const items = [
    {
      dishId: 'truffle-xlb',
      name: 'Truffle Xiao Long Bao',
      price: 585,
      quantity: 2,
      slotIndex: 0,
      image: '/test.jpg',
      category: 'Dim Sum',
    },
    {
      dishId: 'kung-pao-prawns',
      name: 'Kung Pao Prawns',
      price: 615,
      quantity: 1,
      slotIndex: 1,
      image: '/test2.jpg',
      category: 'From The Wok',
    },
  ];
  const summary = calculateTableSummary(items);
  assert.equal(summary.totalItems, 3);
  assert.equal(summary.distinctDishes, 2);
  assert.equal(summary.subtotal, 1785);
  assert.equal(summary.total, 1785);

  const checkout = calculateCheckoutBreakdown(items, 0.05);
  assert.equal(checkout.subtotal, 1785);
  assert.equal(checkout.gstAmount, 89);
  assert.equal(checkout.grandTotal, 1874);
});

test('canTransitionCheckoutStatus enforces 5-minute expiration and prevents duplicate or invalid transitions', () => {
  const now = 1_700_000_000_000;
  const expiresAt = now + 5 * 60 * 1000;

  const payOk = canTransitionCheckoutStatus('pending', 'paid', expiresAt, now + 60_000);
  assert.equal(payOk.allowed, true);
  assert.equal(payOk.effectiveStatus, 'paid');

  const duplicatePay = canTransitionCheckoutStatus('paid', 'paid', expiresAt, now + 90_000);
  assert.equal(duplicatePay.allowed, false);
  assert.equal(duplicatePay.effectiveStatus, 'paid');

  const expiredPay = canTransitionCheckoutStatus('pending', 'paid', expiresAt, expiresAt + 1000);
  assert.equal(expiredPay.allowed, false);
  assert.equal(expiredPay.effectiveStatus, 'expired');
});

test('getDrinksHeadlineForIndex maps drink card indices to editorial statements', () => {
  assert.equal(getDrinksHeadlineForIndex(0), 'SERIOUSLY DELICIOUS.');
  assert.equal(getDrinksHeadlineForIndex(2), 'DANGEROUSLY DELICIOUS.');
  assert.equal(getDrinksHeadlineForIndex(4), 'MUCH TOO DELICIOUS.');
  assert.equal(getDrinksHeadlineForIndex(7), 'WILDLY DELICIOUS.');
});

test('validateReservationRequest prevents duplicate bookings and enforces slot capacity', () => {
  const existing: ExistingReservation[] = [
    {
      id: 'res-1',
      confirmationCode: 'WOK-101',
      createdAt: '2026-12-09T00:00:00Z',
      guests: 4,
      date: '2026-12-20',
      time: '07:00 PM',
      name: 'Mei Lin',
      phone: '+91 98200 88828',
    },
  ];

  const dupResult = validateReservationRequest(
    {
      guests: 2,
      date: '2026-12-20',
      time: '07:00 PM',
      name: 'Mei Lin',
      phone: '+91 98200 88828',
    },
    existing
  );
  assert.equal(dupResult.valid, false);

  const validResult = validateReservationRequest(
    {
      guests: 2,
      date: '2026-12-20',
      time: '07:00 PM',
      name: 'Aarav Sharma',
      phone: '+91 98200 11223',
    },
    existing
  );
  assert.equal(validResult.valid, true);

  const slots = computeSlotAvailability('2026-12-20', existing);
  const slot7pm = slots.find((s) => s.time === '07:00 PM');
  assert.equal(slot7pm?.remainingTables, 2);
  assert.equal(slot7pm?.available, true);
});
