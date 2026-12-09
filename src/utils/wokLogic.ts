export interface CircularCoords {
  x: number;
  y: number;
  angleRad: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isActive: boolean;
}

/**
 * Formats an integer amount into Indian Rupees (INR) with standard formatting (e.g. ₹585, ₹2,340).
 */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

/**
 * Calculates circular polar coordinates and visual prominence for each dish
 * on the rotating cream hero platter.
 */
export function calculateCircularDishPosition(
  dishIndex: number,
  activeIndex: number,
  totalDishes: number,
  centerX: number,
  centerY: number,
  radius: number,
  focalAngleRad: number = Math.PI
): CircularCoords {
  const safeTotal = Math.max(1, totalDishes);
  const relativeIndex = ((dishIndex - activeIndex) % safeTotal + safeTotal) % safeTotal;
  const stepAngle = (2 * Math.PI) / safeTotal;
  const angleRad = focalAngleRad + relativeIndex * stepAngle;

  const x = Number((centerX + radius * Math.cos(angleRad)).toFixed(2));
  const y = Number((centerY + radius * Math.sin(angleRad)).toFixed(2));

  const isActive = relativeIndex === 0;
  const scale = isActive ? 1.18 : 0.62;
  const opacity = isActive ? 1 : 0.82;
  const zIndex = isActive ? 30 : 10;

  return {
    x,
    y,
    angleRad,
    scale,
    opacity,
    zIndex,
    isActive,
  };
}

export interface TableCartItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  slotIndex: number;
  image: string;
  category: string;
}

export interface TableSlotCoordinate {
  slotIndex: number;
  xPercent: number;
  yPercent: number;
  label: string;
}

export interface DynamicTablePlatePosition {
  index: number;
  xPercent: number;
  yPercent: number;
  scale: number;
  ring: 'outer' | 'inner';
}

/**
 * Dynamically calculates non-overlapping circular polar coordinates (0-100%)
 * for placed plates on the top-down wooden dining table.
 * - For 1..7 dishes: evenly spaced around a 35% outer dining ring so 7 plates sit
 *   with generous breathing room around the center medallion.
 * - For 8..16+ dishes: uses an outer ring (up to 8 dishes at 36.5% radius) plus a
 *   staggered inner ring (20.5% radius) so plates never collide.
 */
export function calculateDynamicTablePlatePositions(
  count: number
): DynamicTablePlatePosition[] {
  const safeCount = Math.max(0, count);
  if (safeCount === 0) return [];

  if (safeCount <= 7) {
    const radius = safeCount === 1 ? 30 : safeCount <= 4 ? 33.5 : 35.5;
    const scale = safeCount <= 4 ? 1 : safeCount <= 6 ? 0.94 : 0.88;
    const startAngle = -Math.PI / 2; // 12 o'clock
    return Array.from({ length: safeCount }, (_, i) => {
      const angle = startAngle + (i * 2 * Math.PI) / safeCount;
      return {
        index: i,
        xPercent: Number((50 + radius * Math.cos(angle)).toFixed(2)),
        yPercent: Number((50 + radius * Math.sin(angle)).toFixed(2)),
        scale,
        ring: 'outer',
      };
    });
  }

  // 8 or more distinct dishes: 2-ring expandable layout
  const outerCount = Math.min(8, safeCount);
  const innerCount = safeCount - outerCount;
  const outerRadius = 36.8;
  const innerRadius = 20.5;
  const startAngle = -Math.PI / 2;

  const positions: DynamicTablePlatePosition[] = [];

  for (let i = 0; i < outerCount; i++) {
    const angle = startAngle + (i * 2 * Math.PI) / outerCount;
    positions.push({
      index: i,
      xPercent: Number((50 + outerRadius * Math.cos(angle)).toFixed(2)),
      yPercent: Number((50 + outerRadius * Math.sin(angle)).toFixed(2)),
      scale: 0.84,
      ring: 'outer',
    });
  }

  for (let j = 0; j < innerCount; j++) {
    const angle = startAngle + Math.PI / innerCount + (j * 2 * Math.PI) / innerCount;
    positions.push({
      index: outerCount + j,
      xPercent: Number((50 + innerRadius * Math.cos(angle)).toFixed(2)),
      yPercent: Number((50 + innerRadius * Math.sin(angle)).toFixed(2)),
      scale: 0.76,
      ring: 'inner',
    });
  }

  return positions;
}

/**
 * Legacy 7-slot radial placement array retained for backward compatibility.
 */
export const TABLE_PLACEMENT_SLOTS: TableSlotCoordinate[] = [
  { slotIndex: 0, xPercent: 50, yPercent: 14.5, label: 'Top Setting' },
  { slotIndex: 1, xPercent: 77.7, yPercent: 27.9, label: 'Upper-Right Setting' },
  { slotIndex: 2, xPercent: 84.6, yPercent: 57.9, label: 'Lower-Right Setting' },
  { slotIndex: 3, xPercent: 65.4, yPercent: 82.0, label: 'Bottom-Right Setting' },
  { slotIndex: 4, xPercent: 34.6, yPercent: 82.0, label: 'Bottom-Left Setting' },
  { slotIndex: 5, xPercent: 15.4, yPercent: 57.9, label: 'Lower-Left Setting' },
  { slotIndex: 6, xPercent: 22.3, yPercent: 27.9, label: 'Upper-Left Setting' },
];

/**
 * Finds the next available non-overlapping table slot index (0..13).
 * Returns -1 if all 14 slots on the 2-ring table are occupied.
 */
export function allocateTableSlot(occupiedSlotIndices: number[], maxSlots = 7): number {
  const used = new Set(occupiedSlotIndices);
  for (let i = 0; i < maxSlots; i++) {
    if (!used.has(i)) {
      return i;
    }
  }
  return -1;
}

export interface TableOrderSummary {
  totalItems: number;
  distinctDishes: number;
  subtotal: number;
  serviceCharge: number;
  total: number;
}

/**
 * Calculates itemized totals in INR for the Set Your Own Table interactive builder.
 */
export function calculateTableSummary(items: TableCartItem[]): TableOrderSummary {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const distinctDishes = items.length;
  const subtotal = Math.round(
    items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  );
  const serviceCharge = 0;
  const total = subtotal;

  return {
    totalItems,
    distinctDishes,
    subtotal,
    serviceCharge,
    total,
  };
}

export interface CheckoutBreakdown {
  totalItems: number;
  distinctDishes: number;
  subtotal: number;
  gstRatePercent: number;
  gstAmount: number;
  grandTotal: number;
}

/**
 * Calculates itemized checkout breakdown with GST (default 5%) in INR.
 */
export function calculateCheckoutBreakdown(
  items: TableCartItem[],
  taxRate: number = 0.05
): CheckoutBreakdown {
  const summary = calculateTableSummary(items);
  const gstAmount = Math.round(summary.subtotal * taxRate);
  const grandTotal = summary.subtotal + gstAmount;

  return {
    totalItems: summary.totalItems,
    distinctDishes: summary.distinctDishes,
    subtotal: summary.subtotal,
    gstRatePercent: Math.round(taxRate * 100),
    gstAmount,
    grandTotal,
  };
}

export type CheckoutSessionStatus = 'pending' | 'paid' | 'rejected' | 'expired';

export interface CheckoutReservationSnapshot {
  guests: number;
  date: string;
  time: string;
  seatingLabel: string;
  name: string;
  phone: string;
}

export interface CheckoutSessionRecord {
  id: string;
  orderRef: string;
  bookingRef: string;
  status: CheckoutSessionStatus;
  createdAt: number;
  expiresAt: number;
  paidAt?: number;
  rejectedAt?: number;
  items: TableCartItem[];
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
  reservation?: CheckoutReservationSnapshot;
}

/**
 * Pure state machine validator for dummy QR checkout session status transitions.
 * Enforces the 5-minute expiration window and prevents duplicate payment or post-terminal transitions.
 */
export function canTransitionCheckoutStatus(
  currentStatus: CheckoutSessionStatus,
  nextStatus: 'paid' | 'rejected',
  expiresAt: number,
  nowMs: number = Date.now()
): { allowed: boolean; effectiveStatus: CheckoutSessionStatus; reason?: string } {
  if (currentStatus === 'paid') {
    return {
      allowed: false,
      effectiveStatus: 'paid',
      reason: 'This order has already been paid and confirmed.',
    };
  }
  if (currentStatus === 'rejected') {
    return {
      allowed: false,
      effectiveStatus: 'rejected',
      reason: 'This payment session was already rejected.',
    };
  }
  if (currentStatus === 'expired' || nowMs > expiresAt) {
    return {
      allowed: false,
      effectiveStatus: 'expired',
      reason: 'This 5-minute QR payment session has expired.',
    };
  }
  return {
    allowed: true,
    effectiveStatus: nextStatus,
  };
}

/**
 * Maps the active drink card index (0..7) to the corresponding oversized
 * editorial statement from the reference video (00:35-00:44).
 */
export function getDrinksHeadlineForIndex(activeIndex: number): string {
  if (activeIndex <= 1) return 'SERIOUSLY DELICIOUS.';
  if (activeIndex <= 3) return 'DANGEROUSLY DELICIOUS.';
  if (activeIndex <= 5) return 'MUCH TOO DELICIOUS.';
  return 'WILDLY DELICIOUS.';
}

export interface ReservationPayload {
  guests: number;
  date: string;
  time: string;
  name: string;
  phone: string;
  specialRequest?: string;
}

export interface ExistingReservation extends ReservationPayload {
  id: string;
  confirmationCode: string;
  createdAt: string;
}

export const STANDARD_TIME_SLOTS = [
  '12:30 PM',
  '01:30 PM',
  '07:00 PM',
  '08:00 PM',
  '08:30 PM',
  '09:30 PM',
  '10:30 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
  '10:00 PM',
  '10:30 PM',
  '11:00 PM',
];

export const MAX_TABLES_PER_SLOT = 3;

/**
 * Computes available time slots and remaining table capacity for a given date.
 */
export function computeSlotAvailability(
  date: string,
  existingReservations: ExistingReservation[]
): Array<{ time: string; available: boolean; remainingTables: number }> {
  return STANDARD_TIME_SLOTS.map((time) => {
    const bookingsForSlot = existingReservations.filter(
      (r) => r.date === date && r.time === time
    ).length;
    const remainingTables = Math.max(0, MAX_TABLES_PER_SLOT - bookingsForSlot);
    return {
      time,
      available: remainingTables > 0,
      remainingTables,
    };
  });
}

/**
 * Pure validation helper for reservation requests (used on both server and client).
 */
export function validateReservationRequest(
  payload: ReservationPayload,
  existingReservations: ExistingReservation[]
): { valid: boolean; error?: string } {
  if (!payload.name || payload.name.trim().length < 2) {
    return { valid: false, error: 'Please enter a valid full name (at least 2 characters).' };
  }
  if (!payload.phone || !/^[+\d\s()-]{7,20}$/.test(payload.phone.trim())) {
    return { valid: false, error: 'Please enter a valid contact phone number.' };
  }
  if (!Number.isInteger(payload.guests) || payload.guests < 1 || payload.guests > 12) {
    return { valid: false, error: 'Guest count must be between 1 and 12 guests.' };
  }
  if (!payload.date || !/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
    return { valid: false, error: 'Please select a valid reservation date.' };
  }
  if (!payload.time || !STANDARD_TIME_SLOTS.includes(payload.time)) {
    return { valid: false, error: 'Please select a valid dining time slot.' };
  }

  const normalizedPhone = payload.phone.replace(/\D/g, '');
  const duplicate = existingReservations.find(
    (r) =>
      r.date === payload.date &&
      r.time === payload.time &&
      (r.phone.replace(/\D/g, '') === normalizedPhone ||
        r.name.trim().toLowerCase() === payload.name.trim().toLowerCase())
  );

  if (duplicate) {
    return {
      valid: false,
      error: `A reservation for ${payload.name.trim()} already exists at ${payload.time} on ${payload.date}.`,
    };
  }

  const countAtSlot = existingReservations.filter(
    (r) => r.date === payload.date && r.time === payload.time
  ).length;
  if (countAtSlot >= MAX_TABLES_PER_SLOT) {
    return {
      valid: false,
      error: `The ${payload.time} seating on ${payload.date} is fully booked. Please choose another time.`,
    };
  }

  return { valid: true };
}
