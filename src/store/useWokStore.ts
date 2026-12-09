import { create } from 'zustand';
import {
  TableCartItem,
  CheckoutSessionRecord,
  allocateTableSlot,
  calculateDynamicTablePlatePositions,
} from '../utils/wokLogic';
import {
  GENERATED_IMAGES,
  HERO_DISHES,
  TableCategory,
  TableDishItem,
  MENU_BOOK_SPREADS,
} from '../data/wokData';

export interface FlyingPlateEvent {
  id: string;
  dishId: string;
  name: string;
  image: string;
  price: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  targetXPercent: number;
  targetYPercent: number;
}

export interface ReservationDraftState {
  guests: number;
  date: string;
  time: string;
  seatingId: string;
  seatingLabel: string;
  name: string;
  phone: string;
}

export interface CompletedOrderHistoryItem {
  id: string;
  orderRef: string;
  bookingRef: string;
  paidAt: number;
  items: TableCartItem[];
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
  reservation?: {
    guests: number;
    date: string;
    time: string;
    seatingLabel: string;
    name: string;
    phone: string;
  };
}

interface PersistedWokStateV2 {
  version: 2;
  tableItems: TableCartItem[];
  activeTableCategory: TableCategory;
  reservationDraft: ReservationDraftState;
  orderHistory: CompletedOrderHistoryItem[];
  lastConfirmedBookingCode: string | null;
  activeCheckoutSessionId: string | null;
}

const STORAGE_KEY = 'the_wok_state_v2';

const DEFAULT_TABLE_ITEMS: TableCartItem[] = [
  {
    dishId: 'truffle-xlb',
    name: 'TRUFFLE XIAO LONG BAO',
    price: 585,
    quantity: 1,
    slotIndex: 0,
    image: GENERATED_IMAGES.xiaoLongBao,
    category: 'Dim Sum',
  },
  {
    dishId: 'red-oil-wontons',
    name: 'RED OIL WONTONS',
    price: 475,
    quantity: 1,
    slotIndex: 1,
    image: GENERATED_IMAGES.redOilWontons,
    category: 'Dim Sum',
  },
  {
    dishId: 'kung-pao-prawns',
    name: 'KUNG PAO PRAWNS',
    price: 615,
    quantity: 1,
    slotIndex: 2,
    image: GENERATED_IMAGES.kungPaoPrawns,
    category: 'From The Wok',
  },
  {
    dishId: 'chicken-biryani',
    name: 'CHICKEN BIRYANI',
    price: 349,
    quantity: 1,
    slotIndex: 3,
    image: '/assets/dishes/dish_chicken_biryani.jpg',
    category: 'Indian Specials',
  },
];

const DEFAULT_RESERVATION_DRAFT: ReservationDraftState = {
  guests: 3,
  date: '2026-12-10',
  time: '7:30 PM',
  seatingId: 'terrace',
  seatingLabel: 'Terrace',
  name: '',
  phone: '',
};

function isValidTableCartItem(item: unknown): item is TableCartItem {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.dishId === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    typeof candidate.quantity === 'number' &&
    candidate.quantity >= 1 &&
    candidate.quantity <= 20 &&
    typeof candidate.image === 'string' &&
    typeof candidate.category === 'string'
  );
}

function loadPersistedState(): Partial<PersistedWokStateV2> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedWokStateV2>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 2) {
      return {};
    }

    const validItems = Array.isArray(parsed.tableItems)
      ? parsed.tableItems.filter(isValidTableCartItem)
      : undefined;

    const draft =
      parsed.reservationDraft && typeof parsed.reservationDraft === 'object'
        ? {
            guests:
              typeof parsed.reservationDraft.guests === 'number' &&
              parsed.reservationDraft.guests >= 1 &&
              parsed.reservationDraft.guests <= 12
                ? parsed.reservationDraft.guests
                : DEFAULT_RESERVATION_DRAFT.guests,
            date:
              typeof parsed.reservationDraft.date === 'string'
                ? parsed.reservationDraft.date
                : DEFAULT_RESERVATION_DRAFT.date,
            time:
              typeof parsed.reservationDraft.time === 'string'
                ? parsed.reservationDraft.time
                : DEFAULT_RESERVATION_DRAFT.time,
            seatingId:
              typeof parsed.reservationDraft.seatingId === 'string'
                ? parsed.reservationDraft.seatingId
                : DEFAULT_RESERVATION_DRAFT.seatingId,
            seatingLabel:
              typeof parsed.reservationDraft.seatingLabel === 'string'
                ? parsed.reservationDraft.seatingLabel
                : DEFAULT_RESERVATION_DRAFT.seatingLabel,
            name:
              typeof parsed.reservationDraft.name === 'string'
                ? parsed.reservationDraft.name.slice(0, 80)
                : '',
            phone:
              typeof parsed.reservationDraft.phone === 'string'
                ? parsed.reservationDraft.phone.slice(0, 25)
                : '',
          }
        : DEFAULT_RESERVATION_DRAFT;

    const history = Array.isArray(parsed.orderHistory)
      ? parsed.orderHistory.slice(0, 20)
      : [];

    return {
      tableItems: validItems,
      activeTableCategory:
        typeof parsed.activeTableCategory === 'string'
          ? (parsed.activeTableCategory as TableCategory)
          : 'All',
      reservationDraft: draft,
      orderHistory: history,
      lastConfirmedBookingCode:
        typeof parsed.lastConfirmedBookingCode === 'string'
          ? parsed.lastConfirmedBookingCode
          : null,
      activeCheckoutSessionId:
        typeof parsed.activeCheckoutSessionId === 'string'
          ? parsed.activeCheckoutSessionId
          : null,
    };
  } catch (err) {
    console.warn('Recovering from invalid localStorage state:', err);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage removal errors
    }
    return {};
  }
}

function savePersistedState(state: {
  tableItems: TableCartItem[];
  activeTableCategory: TableCategory;
  reservationDraft: ReservationDraftState;
  orderHistory: CompletedOrderHistoryItem[];
  lastConfirmedBookingCode: string | null;
  activeCheckoutSessionId: string | null;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedWokStateV2 = {
      version: 2,
      tableItems: state.tableItems,
      activeTableCategory: state.activeTableCategory,
      reservationDraft: state.reservationDraft,
      orderHistory: state.orderHistory,
      lastConfirmedBookingCode: state.lastConfirmedBookingCode,
      activeCheckoutSessionId: state.activeCheckoutSessionId,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Unable to save state to localStorage:', err);
  }
}

interface WokStoreState {
  activeHeroIndex: number;
  setActiveHeroIndex: (index: number) => void;
  nextHeroDish: () => void;
  prevHeroDish: () => void;

  tableItems: TableCartItem[];
  activeTableCategory: TableCategory;
  setActiveTableCategory: (cat: TableCategory) => void;
  addDishToTable: (
    dish: TableDishItem,
    sourceRect?: { left: number; top: number; width: number; height: number }
  ) => { ok: boolean; reason?: string };
  removeDishFromTable: (dishId: string) => void;
  updateDishQuantity: (dishId: string, delta: number) => void;
  clearTable: () => void;

  flyingPlates: FlyingPlateEvent[];
  triggerDishFlight: (
    dish: { id: string; name: string; image: string; price: number },
    sourceRect: { left: number; top: number; width: number; height: number },
    targetSlotPos?: { xPercent: number; yPercent: number }
  ) => void;
  completeDishFlight: (flightId: string) => void;

  isMenuBookOpen: boolean;
  setMenuBookOpen: (open: boolean) => void;
  activeMenuSpread: number;
  setActiveMenuSpread: (spreadIndex: number) => void;

  activeGalleryIndex: number;
  setActiveGalleryIndex: (index: number) => void;

  activeDrinkIndex: number;
  setActiveDrinkIndex: (index: number) => void;

  reservationPrefillNote: string;
  setReservationPrefillNote: (note: string) => void;

  reservationDraft: ReservationDraftState;
  updateReservationDraft: (partial: Partial<ReservationDraftState>) => void;
  lastConfirmedBookingCode: string | null;
  setLastConfirmedBookingCode: (code: string | null) => void;

  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  activeCheckoutSession: CheckoutSessionRecord | null;
  setActiveCheckoutSession: (session: CheckoutSessionRecord | null) => void;
  activeCheckoutSessionId: string | null;
  orderHistory: CompletedOrderHistoryItem[];
  recordCompletedOrder: (session: CheckoutSessionRecord) => void;
}

const hydrated = loadPersistedState();

export const useWokStore = create<WokStoreState>((set, get) => {
  const persistSnapshot = () => {
    const s = get();
    savePersistedState({
      tableItems: s.tableItems,
      activeTableCategory: s.activeTableCategory,
      reservationDraft: s.reservationDraft,
      orderHistory: s.orderHistory,
      lastConfirmedBookingCode: s.lastConfirmedBookingCode,
      activeCheckoutSessionId: s.activeCheckoutSessionId,
    });
  };

  return {
    activeHeroIndex: 0,
    setActiveHeroIndex: (index) => {
      const total = HERO_DISHES.length;
      set({ activeHeroIndex: ((index % total) + total) % total });
    },
    nextHeroDish: () =>
      set((state) => ({
        activeHeroIndex: (state.activeHeroIndex + 1) % HERO_DISHES.length,
      })),
    prevHeroDish: () =>
      set((state) => ({
        activeHeroIndex:
          (state.activeHeroIndex - 1 + HERO_DISHES.length) % HERO_DISHES.length,
      })),

    tableItems:
      hydrated.tableItems !== undefined
        ? hydrated.tableItems
        : DEFAULT_TABLE_ITEMS,
    activeTableCategory: hydrated.activeTableCategory || 'All',
    setActiveTableCategory: (cat) => {
      set({ activeTableCategory: cat });
      persistSnapshot();
    },

    flyingPlates: [],
    triggerDishFlight: (dish, sourceRect, targetSlotPos) => {
      const flight: FlyingPlateEvent = {
        id: `flight-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dishId: dish.id,
        name: dish.name,
        image: dish.image,
        price: dish.price,
        startX: sourceRect.left + sourceRect.width / 2,
        startY: sourceRect.top + sourceRect.height / 2,
        startWidth: Math.max(44, Math.min(110, sourceRect.width)),
        startHeight: Math.max(44, Math.min(110, sourceRect.height)),
        targetXPercent: targetSlotPos ? targetSlotPos.xPercent : 50,
        targetYPercent: targetSlotPos ? targetSlotPos.yPercent : 50,
      };
      set((state) => ({
        flyingPlates: [...state.flyingPlates, flight],
      }));
    },
    completeDishFlight: (flightId) => {
      set((state) => ({
        flyingPlates: state.flyingPlates.filter((f) => f.id !== flightId),
      }));
    },

    addDishToTable: (dish, sourceRect) => {
      const current = get().tableItems;
      const existingIndex = current.findIndex((item) => item.dishId === dish.id);

      if (existingIndex !== -1) {
        if (sourceRect) {
          const positions = calculateDynamicTablePlatePositions(current.length);
          const slotPos = positions[existingIndex] || { xPercent: 50, yPercent: 50 };
          get().triggerDishFlight(dish, sourceRect, {
            xPercent: slotPos.xPercent,
            yPercent: slotPos.yPercent,
          });
        }
        set({
          tableItems: current.map((item) =>
            item.dishId === dish.id
              ? { ...item, quantity: Math.min(12, item.quantity + 1) }
              : item
          ),
        });
        persistSnapshot();
        return { ok: true };
      }

      const occupiedSlots = current.map((item) => item.slotIndex);
      const nextSlot = allocateTableSlot(occupiedSlots, 14);
      if (nextSlot === -1) {
        return {
          ok: false,
          reason:
            'Your dining table has reached its 14-dish feast capacity. Adjust quantities or remove a plate.',
        };
      }

      const newItem: TableCartItem = {
        dishId: dish.id,
        name: dish.name,
        price: dish.price,
        quantity: 1,
        slotIndex: nextSlot,
        image: dish.image,
        category: dish.category,
      };

      const nextList = [...current, newItem];
      if (sourceRect) {
        const positions = calculateDynamicTablePlatePositions(nextList.length);
        const slotPos = positions[nextList.length - 1] || {
          xPercent: 50,
          yPercent: 50,
        };
        get().triggerDishFlight(dish, sourceRect, {
          xPercent: slotPos.xPercent,
          yPercent: slotPos.yPercent,
        });
      }

      set({ tableItems: nextList });
      persistSnapshot();
      return { ok: true };
    },

    removeDishFromTable: (dishId) => {
      set((state) => ({
        tableItems: state.tableItems.filter((item) => item.dishId !== dishId),
      }));
      persistSnapshot();
    },

    updateDishQuantity: (dishId, delta) => {
      set((state) => ({
        tableItems: state.tableItems
          .map((item) =>
            item.dishId === dishId
              ? { ...item, quantity: Math.min(12, item.quantity + delta) }
              : item
          )
          .filter((item) => item.quantity > 0),
      }));
      persistSnapshot();
    },

    clearTable: () => {
      set({ tableItems: [] });
      persistSnapshot();
    },

    isMenuBookOpen: true,
    setMenuBookOpen: (open) => set({ isMenuBookOpen: open }),
    activeMenuSpread: 0,
    setActiveMenuSpread: (spreadIndex) =>
      set({
        activeMenuSpread: Math.max(
          0,
          Math.min(MENU_BOOK_SPREADS.length - 1, spreadIndex)
        ),
      }),

    activeGalleryIndex: 0,
    setActiveGalleryIndex: (index) => set({ activeGalleryIndex: index }),

    activeDrinkIndex: 0,
    setActiveDrinkIndex: (index) =>
      set({ activeDrinkIndex: Math.max(0, Math.min(7, index)) }),

    reservationPrefillNote: '',
    setReservationPrefillNote: (note) => set({ reservationPrefillNote: note }),

    reservationDraft: hydrated.reservationDraft || DEFAULT_RESERVATION_DRAFT,
    updateReservationDraft: (partial) => {
      set((state) => ({
        reservationDraft: { ...state.reservationDraft, ...partial },
      }));
      persistSnapshot();
    },

    lastConfirmedBookingCode: hydrated.lastConfirmedBookingCode || null,
    setLastConfirmedBookingCode: (code) => {
      set({ lastConfirmedBookingCode: code });
      persistSnapshot();
    },

    isCheckoutOpen: false,
    setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
    activeCheckoutSession: null,
    activeCheckoutSessionId: hydrated.activeCheckoutSessionId || null,
    setActiveCheckoutSession: (session) => {
      set({
        activeCheckoutSession: session,
        activeCheckoutSessionId: session ? session.id : null,
      });
      persistSnapshot();
    },
    orderHistory: hydrated.orderHistory || [],
    recordCompletedOrder: (session) => {
      const currentHistory = get().orderHistory;
      if (currentHistory.some((o) => o.id === session.id)) {
        return;
      }
      const completed: CompletedOrderHistoryItem = {
        id: session.id,
        orderRef: session.orderRef,
        bookingRef: session.bookingRef,
        paidAt: session.paidAt || Date.now(),
        items: session.items,
        subtotal: session.subtotal,
        gstAmount: session.gstAmount,
        grandTotal: session.grandTotal,
        reservation: session.reservation,
      };
      set({
        orderHistory: [completed, ...currentHistory].slice(0, 20),
        lastConfirmedBookingCode: session.bookingRef,
      });
      persistSnapshot();
    },
  };
});
