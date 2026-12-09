import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  UtensilsCrossed,
  QrCode,
  Sparkles,
} from 'lucide-react';
import {
  CRAVING_CATEGORIES,
  TABLE_MENU_DISHES,
  TableCategory,
  TableDishItem,
} from '../data/wokData';
import { useWokStore } from '../store/useWokStore';
import {
  calculateDynamicTablePlatePositions,
  calculateTableSummary,
  formatINR,
} from '../utils/wokLogic';

gsap.registerPlugin(ScrollTrigger);

const TOP_CATEGORY_PILLS: { id: TableCategory; label: string }[] = [
  { id: 'All', label: 'ALL DISHES' },
  { id: 'Indian Specials', label: 'INDIAN SPECIALS' },
  { id: 'Dim Sum', label: 'TO START' },
  { id: 'From The Wok', label: 'FROM THE WOK' },
  { id: 'Roast', label: 'FROM THE ROAST' },
  { id: 'Noodles & Rice', label: 'NOODLES & RICE' },
  { id: 'Desserts', label: 'SOMETHING SWEET' },
  { id: 'Cocktails', label: 'BAR & TEA' },
];

export const SetYourOwnTable: React.FC = () => {
  const {
    tableItems,
    activeTableCategory,
    setActiveTableCategory,
    addDishToTable,
    removeDishFromTable,
    updateDishQuantity,
    clearTable,
    setCheckoutOpen,
    flyingPlates,
  } = useWokStore();

  const summary = calculateTableSummary(tableItems);
  const dynamicPositions = React.useMemo(
    () => calculateDynamicTablePlatePositions(tableItems.length),
    [tableItems.length]
  );

  // Track plates currently animating out on removal
  const [removingDishIds, setRemovingDishIds] = useState<Record<string, boolean>>({});
  // Animated total counter for smooth INR price roll
  const [displayedTotal, setDisplayedTotal] = useState<number>(summary.total);
  const totalCounterRef = useRef<{ val: number }>({ val: summary.total });
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const orbitTweenRef = useRef<gsap.core.Tween | null>(null);
  const orbitInteractionRef = useRef({ pointer: false, focus: false });

  const updateOrbitPlayback = () => {
    const interaction = orbitInteractionRef.current;
    orbitTweenRef.current?.paused(
      interaction.pointer || interaction.focus || useWokStore.getState().flyingPlates.length > 0
    );
  };

  // One shared angle keeps all plates in phase, including dishes added mid-orbit.
  // Only the dish layer turns; the furniture and center medallion stay still.
  useEffect(() => {
    const orbit = orbitRef.current;
    if (!orbit) return;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      orbitTweenRef.current = gsap.fromTo(
        orbit,
        { '--table-rotation': '0deg' },
        { '--table-rotation': '360deg', duration: 60, repeat: -1, ease: 'none' }
      );
      updateOrbitPlayback();
      return () => {
        orbitTweenRef.current = null;
      };
    });

    return () => media.revert();
  }, []);

  // Freeze before flight effects measure the live plate position for landing.
  useLayoutEffect(() => {
    // A focused remove button may have just unmounted without a blur event.
    orbitInteractionRef.current.focus = Boolean(orbitRef.current?.contains(document.activeElement));
    updateOrbitPlayback();
  }, [flyingPlates.length, tableItems.length]);

  useEffect(() => {
    const tween = gsap.to(totalCounterRef.current, {
      val: summary.total,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayedTotal(Math.round(totalCounterRef.current.val));
      },
    });
    return () => {
      tween.kill();
    };
  }, [summary.total]);

  // Smooth ScrollTrigger section entrance choreography
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '#virtual-wooden-table',
        { scale: 0.92, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '[data-testid="table-receipt-card"]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          delay: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const filteredDishes = React.useMemo(() => {
    if (activeTableCategory === 'All' || activeTableCategory === 'The Wok Tasting') {
      return TABLE_MENU_DISHES;
    }
    if (activeTableCategory === 'Noodles') {
      return TABLE_MENU_DISHES.filter(
        (d) =>
          d.category === 'Noodles & Rice' &&
          d.name.toLowerCase().includes('noodle')
      );
    }
    if (activeTableCategory === 'Rice') {
      return TABLE_MENU_DISHES.filter(
        (d) =>
          d.category === 'Noodles & Rice' &&
          d.name.toLowerCase().includes('rice')
      );
    }
    if (activeTableCategory === 'Cocktails') {
      return TABLE_MENU_DISHES.filter(
        (d) =>
          d.category === 'Cocktails' ||
          d.category === 'Teas' ||
          d.category === 'Mocktails'
      );
    }
    return TABLE_MENU_DISHES.filter((d) => d.category === activeTableCategory);
  }, [activeTableCategory]);

  const getItemQuantity = (dishId: string) => {
    return tableItems.find((i) => i.dishId === dishId)?.quantity || 0;
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddWithFlight = (
    dish: TableDishItem,
    e: React.MouseEvent<HTMLElement>
  ) => {
    const cardEl = e.currentTarget.closest('[data-dish-row]') as HTMLElement | null;
    const thumbEl = cardEl?.querySelector('[data-dish-thumb]') as HTMLElement | null;
    const rectSource = thumbEl || e.currentTarget;
    const rect = rectSource.getBoundingClientRect();

    addDishToTable(dish, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  const handleAnimatedRemove = (dishId: string) => {
    if (removingDishIds[dishId]) return;
    setRemovingDishIds((prev) => ({ ...prev, [dishId]: true }));
    window.setTimeout(() => {
      removeDishFromTable(dishId);
      setRemovingDishIds((prev) => {
        const next = { ...prev };
        delete next[dishId];
        return next;
      });
    }, 240);
  };

  return (
    <section
      id="set-table"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] pt-14 pb-12 lg:pt-20 lg:pb-16 px-4 sm:px-8 lg:px-14 text-[#1B0D0B] overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-[1460px]">
        {/* 3-Column Editorial Table Builder (Left Enlarged Circular Wooden Table | Center Menu List | Right Receipt) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* LEFT COLUMN (5 cols): Enlarged Top-Down Circular Wooden Dining Table Accommodating 7+ Distinct Dishes */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div
              id="virtual-wooden-table"
              data-testid="virtual-wooden-table"
              className="relative w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] xl:w-[480px] xl:h-[480px] flex items-center justify-center select-none"
            >
              {/* Soft floor contact shadow under wooden table */}
              <div
                className="pointer-events-none absolute -inset-6 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(27,13,11,0.38) 54%, transparent 74%)',
                }}
              />

              {/* 4 Subtle Top/Bottom/Left/Right Chair Backrests around the Circular Table (matching Image 3) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-7 rounded-t-2xl bg-[#4E2411] border-t-2 border-x border-[#A67644]/40 shadow-md"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-24 h-7 rounded-b-2xl bg-[#4E2411] border-b-2 border-x border-[#A67644]/40 shadow-md"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-24 rounded-l-2xl bg-[#4E2411] border-l-2 border-y border-[#A67644]/40 shadow-md"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-24 rounded-r-2xl bg-[#4E2411] border-r-2 border-y border-[#A67644]/40 shadow-md"
              />

              {/* Outer Dark Walnut Rim + Warm Teak Wood Grain Inner Surface */}
              <div
                className="relative w-full h-full rounded-full p-5 sm:p-6 shadow-[0_30px_65px_rgba(27,13,11,0.38),inset_0_4px_18px_rgba(255,214,153,0.18)] border-[12px] sm:border-[14px] border-[#3F1D0E]"
                style={{
                  background:
                    'radial-gradient(circle at 38% 32%, #7D3E1E 0%, #5F2C14 52%, #441E0C 100%)',
                }}
              >
                {/* Subtle Concentric Wood Grain Texture Rings */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full opacity-20"
                  style={{
                    backgroundImage:
                      'repeating-radial-gradient(circle at 50% 50%, rgba(255,215,150,0.16) 0px, rgba(255,215,150,0.16) 2px, transparent 2px, transparent 14px)',
                  }}
                />

                {/* Golden Brass Rim Inlay + Place-SettingChopstick Rest Accents */}
                <div
                  id="virtual-wooden-table-surface"
                  className="relative w-full h-full rounded-full border-2 border-[#D4A054]/45 flex items-center justify-center"
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'touch') return;
                    orbitInteractionRef.current.pointer = true;
                    updateOrbitPlayback();
                  }}
                  onPointerLeave={() => {
                    orbitInteractionRef.current.pointer = false;
                    updateOrbitPlayback();
                  }}
                  onPointerDown={() => {
                    orbitInteractionRef.current.pointer = true;
                    updateOrbitPlayback();
                  }}
                  onPointerUp={(event) => {
                    if (event.pointerType !== 'touch') return;
                    orbitInteractionRef.current.pointer = false;
                    updateOrbitPlayback();
                  }}
                  onPointerCancel={() => {
                    orbitInteractionRef.current.pointer = false;
                    updateOrbitPlayback();
                  }}
                  onFocusCapture={() => {
                    orbitInteractionRef.current.focus = true;
                    updateOrbitPlayback();
                  }}
                  onBlurCapture={(event) => {
                    if (event.currentTarget.contains(event.relatedTarget)) return;
                    orbitInteractionRef.current.focus = false;
                    updateOrbitPlayback();
                  }}
                >
                  {/* 4 Golden Place-Setting Bar Accents (Top, Bottom, Left, Right matching Image 3) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 w-11 h-1.5 rounded-full bg-[#C89B5B]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 w-11 h-1.5 rounded-full bg-[#C89B5B]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-1.5 h-11 rounded-full bg-[#C89B5B]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-1.5 h-11 rounded-full bg-[#C89B5B]/75"
                  />

                  {/* Lazy Susan Inner Turntable Disc */}
                  <div
                    className="pointer-events-none absolute inset-[16%] rounded-full border border-[#D4A054]/30 shadow-[inset_0_2px_14px_rgba(0,0,0,0.35)]"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(50,21,9,0.55) 0%, rgba(72,32,14,0.25) 100%)',
                    }}
                  />

                  {/* Center Table Medallion (Always legible in the center of the ring) */}
                  <div className="relative z-10 w-22 h-22 sm:w-24 sm:h-24 rounded-full border border-[#FFC928]/45 bg-[#2A1108]/92 backdrop-blur-xs flex flex-col items-center justify-center text-center shadow-[0_10px_25px_rgba(0,0,0,0.5)] pointer-events-none px-2">
                    <span className="text-[9px] font-extrabold tracking-[0.22em] text-[#FFC928] uppercase leading-none">
                      THE WOK
                    </span>
                    <span
                      data-testid="table-center-dish-count"
                      className="mt-1 font-display-condensed text-sm sm:text-base font-extrabold text-[#FFFCF7] uppercase leading-none"
                    >
                      {summary.distinctDishes}{' '}
                      {summary.distinctDishes === 1 ? 'DISH' : 'DISHES'}
                    </span>
                    <span className="mt-0.5 text-[9px] font-bold text-[#E6C280]/85 tabular-nums">
                      {formatINR(displayedTotal)}
                    </span>
                  </div>

                  {/* Dynamically Positioned Non-Overlapping Dish Plates on the Table */}
                  <div
                    ref={orbitRef}
                    data-testid="table-plate-orbit"
                    className="absolute inset-0 z-20 pointer-events-none"
                    style={{ transform: 'rotate(var(--table-rotation, 0deg))', willChange: 'transform' }}
                  >
                  {tableItems.map((item, index) => {
                    const pos = dynamicPositions[index] || {
                      xPercent: 50,
                      yPercent: 50,
                      scale: 0.85,
                      ring: 'outer',
                    };
                    const isRemoving = Boolean(removingDishIds[item.dishId]);

                    return (
                      <div
                        key={item.dishId}
                        style={{
                          left: `${pos.xPercent}%`,
                          top: `${pos.yPercent}%`,
                          transform: `translate(-50%, -50%) scale(${
                            isRemoving ? 0.15 : pos.scale
                          })`,
                          opacity: isRemoving ? 0 : 1,
                          // A flight needs a stable destination while other dishes reflow.
                          transitionDuration: flyingPlates.length > 0 ? '0ms' : undefined,
                        }}
                        className="absolute w-22 h-22 sm:w-27 sm:h-27 xl:w-29 xl:h-29 transition-[left,top,transform,opacity] duration-500 ease-out"
                      >
                        <div
                          className="w-full h-full"
                          style={{ transform: 'rotate(calc(-1 * var(--table-rotation, 0deg)))' }}
                        >
                        <button
                          type="button"
                          data-testid={`placed-table-plate-${item.dishId}`}
                          onClick={() => handleAnimatedRemove(item.dishId)}
                          aria-label={`Remove ${item.name} from your table`}
                          title={`Click to remove ${item.name}`}
                          disabled={isRemoving}
                          className="group relative w-full h-full rounded-full bg-[#FFFCF7] p-1 shadow-[0_16px_32px_rgba(12,5,3,0.62)] border-[2.5px] border-[#FFC928] cursor-pointer pointer-events-auto transition-transform duration-200 hover:scale-108 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#FFC928]"
                        >
                        <img
                          src={item.image}
                          alt=""
                          draggable={false}
                          decoding="async"
                          className="w-full h-full object-cover rounded-full"
                        />

                        {/* Hover / Tap Remove Badge on Top-Right */}
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#A50036] text-white text-xs font-extrabold flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                          −
                        </span>

                        {/* Quantity Badge on Top-Left when quantity > 1 */}
                        {item.quantity > 1 && (
                          <span
                            data-plate-qty-badge
                            className="absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full bg-[#FFC928] text-[#1B0D0B] text-[10px] font-extrabold tracking-tight shadow-md"
                          >
                            ×{item.quantity}
                          </span>
                        )}

                        {/* Dish Price Pill Directly Below Plate matching Image 3 */}
                        <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-md bg-[#1A0D08]/95 border border-[#FFC928]/55 text-[#FFC928] font-display-condensed text-[11px] sm:text-xs font-extrabold tracking-wider shadow-[0_6px_14px_rgba(0,0,0,0.45)] tabular-nums">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        </button>
                        </div>
                      </div>
                    );
                  })}
                  </div>

                  {tableItems.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
                      <UtensilsCrossed className="w-6 h-6 text-[#FFC928]/60 mb-20" />
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FFFCF7]/85 mt-12">
                        TAP A DISH TO SET YOUR TABLE
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Helper Caption Beneath the Circular Table matching Image 3 */}
            <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#A50036]/85 text-center">
              CLICK ANY PLATE ON THE TABLE TO REMOVE IT · FITS 7+ DISHES
            </p>
          </div>

          {/* CENTER COLUMN (4 cols): Editorial Heading, Category Tabs (with Indian Specials) & Clean Dish Rows */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="mb-3.5">
              <div className="inline-flex items-center gap-2 text-[10px] font-extrabold tracking-[0.28em] uppercase text-[#75655D] mb-1">
                <span className="w-5 h-[1px] bg-[#A50036]" />
                <span>THE MENU · CHINESE &amp; INDIAN</span>
              </div>
              <h2 className="font-display-condensed text-4xl sm:text-5xl lg:text-[52px] font-extrabold uppercase tracking-tight leading-[0.88] text-[#A50036]">
                SET YOUR OWN
                <span className="block">TABLE</span>
              </h2>
            </div>

            {/* Compact Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3.5 pb-3 border-b border-[#E6D9CB]">
              {TOP_CATEGORY_PILLS.map((pill) => {
                const isActive =
                  activeTableCategory === pill.id ||
                  (pill.id === 'Noodles & Rice' &&
                    (activeTableCategory === 'Noodles' || activeTableCategory === 'Rice'));
                return (
                  <button
                    key={pill.id}
                    type="button"
                    data-testid={`table-filter-pill-${pill.id}`}
                    onClick={() => setActiveTableCategory(pill.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.13em] transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#A50036] text-white shadow-xs'
                        : pill.id === 'Indian Specials'
                        ? 'bg-[#FFC928]/25 text-[#8E052C] border border-[#A50036]/25 hover:bg-[#A50036] hover:text-white'
                        : 'text-[#75655D] hover:text-[#A50036] hover:bg-[#A50036]/8'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {/* Clean Editorial Dish List on Warm Ivory */}
            <div className="space-y-2 max-h-[395px] overflow-y-auto pr-1 no-scrollbar">
              {filteredDishes.map((dish) => {
                const qty = getItemQuantity(dish.id);
                return (
                  <div
                    key={dish.id}
                    data-dish-row
                    data-testid={`table-dish-card-${dish.id}`}
                    onClick={(e) => handleAddWithFlight(dish, e)}
                    className="group flex items-center justify-between gap-3 py-2.5 px-2.5 rounded-xl hover:bg-white/90 border-b border-[#E6D9CB]/70 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        data-dish-thumb
                        className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-sm bg-[#E8D5B5]"
                      >
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        {qty > 0 && (
                          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#A50036] text-white text-[9px] font-extrabold flex items-center justify-center">
                            {qty}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display-condensed text-base sm:text-[17px] font-extrabold uppercase tracking-wide text-[#A50036] truncate">
                            {dish.name}
                          </h4>
                          {dish.badge && (
                            <span className="px-1.5 py-0.2 rounded bg-[#A50036]/10 text-[#A50036] text-[8px] font-extrabold uppercase tracking-wider shrink-0">
                              {dish.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#75655D] line-clamp-2 leading-snug">
                          {dish.description}
                        </p>
                      </div>
                    </div>

                    {/* Right Price & Circular Action Control */}
                    <div
                      className="flex items-center gap-2.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="font-display-condensed text-base font-extrabold text-[#1B0D0B] tabular-nums">
                        {formatINR(dish.price)}
                      </span>

                      {qty > 0 ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateDishQuantity(dish.id, -1)}
                            aria-label={`Decrease ${dish.name}`}
                            className="w-6 h-6 rounded-full border border-[#E6D9CB] bg-white text-[#1B0D0B] flex items-center justify-center hover:border-[#A50036] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleAddWithFlight(dish, e)}
                            aria-label={`Increase ${dish.name}`}
                            className="w-6 h-6 rounded-full bg-[#1B0D0B] text-white flex items-center justify-center hover:bg-[#A50036] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`add-dish-btn-${dish.id}`}
                          onClick={(e) => handleAddWithFlight(dish, e)}
                          aria-label={`Add ${dish.name} to table`}
                          className="w-7 h-7 rounded-full border border-[#D5C4B0] bg-white text-[#1B0D0B] flex items-center justify-center group-hover:bg-[#A50036] group-hover:text-white group-hover:border-[#A50036] active:scale-90 transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN (3 cols): YOUR TABLE Live Receipt Ticket with QR Payment & Booking Actions */}
          <div className="lg:col-span-3">
            <div
              data-testid="table-receipt-card"
              className="rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(27,13,11,0.16)] border border-[#E6D9CB] bg-[#FFFCF7] text-[#1B0D0B]"
            >
              {/* Crimson Receipt Header */}
              <div className="bg-[#8E052C] text-white px-5 py-3.5 flex items-center justify-between">
                <div>
                  <span
                    data-testid="table-item-count"
                    className="text-[9px] font-extrabold tracking-[0.22em] text-[#FFC928] uppercase block"
                  >
                    · {summary.totalItems} {summary.totalItems === 1 ? 'ITEM' : 'ITEMS'} ({summary.distinctDishes} PLATES)
                  </span>
                  <h3 className="font-display-condensed text-2xl font-extrabold uppercase tracking-wider leading-none mt-0.5">
                    YOUR TABLE
                  </h3>
                </div>
                {tableItems.length > 0 && (
                  <button
                    type="button"
                    onClick={clearTable}
                    title="Clear table"
                    className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-white/75 hover:text-[#FFC928] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>CLEAR</span>
                  </button>
                )}
              </div>

              {/* Itemized Rows */}
              <div className="p-4 space-y-2 max-h-[230px] overflow-y-auto no-scrollbar">
                {tableItems.length === 0 ? (
                  <div className="py-7 text-center text-[#75655D] text-xs">
                    Your table is empty. Tap any dish on the left to place it on your table.
                  </div>
                ) : (
                  tableItems.map((item) => (
                    <div
                      key={item.dishId}
                      className="flex items-center justify-between gap-2 py-1.5 border-b border-[#E6D9CB]/65 last:border-b-0 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1B0D0B] truncate">
                          <span className="text-[#A50036] font-bold mr-1">
                            {item.quantity}×
                          </span>
                          {item.name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-[#1B0D0B] tabular-nums">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAnimatedRemove(item.dishId)}
                          aria-label={`Remove ${item.name}`}
                          className="w-4 h-4 rounded-full bg-[#1B0D0B]/8 hover:bg-[#A50036] hover:text-white text-[#75655D] flex items-center justify-center text-[10px] transition-colors cursor-pointer"
                        >
                          −
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Perforated Cream Receipt Footer with Animated Crimson Total, PROCEED TO PAYMENT CTA & Barcode */}
              <div className="bg-[#F6ECDC] pt-3.5 px-4 pb-4 border-t-2 border-dashed border-[#D5C4B0]">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#75655D]">
                    SUBTOTAL
                  </span>
                  <span
                    data-testid="table-total-price"
                    className="font-display-anton text-2xl sm:text-3xl text-[#A50036] tracking-tight tabular-nums"
                  >
                    {formatINR(displayedTotal)}
                  </span>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    data-testid="proceed-to-payment-btn"
                    disabled={tableItems.length === 0}
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full py-2.5 px-4 rounded-full bg-[#FFC928] hover:bg-[#ffd558] disabled:opacity-45 text-[#1B0D0B] font-display-condensed text-xs font-extrabold uppercase tracking-[0.16em] flex items-center justify-between shadow-sm transition-transform hover:scale-[1.01] active:scale-98 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-[#A50036]" />
                      <span>PROCEED TO PAYMENT</span>
                    </span>
                    <span className="w-5 h-5 rounded-full bg-[#A50036] text-white flex items-center justify-center">
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('book-table')}
                    className="w-full py-2 px-4 rounded-full bg-[#1B0D0B] hover:bg-[#A50036] text-[#FFFCF7] font-display-condensed text-[11px] font-extrabold uppercase tracking-[0.15em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#FFC928]" />
                    <span>ATTACH TO TABLE BOOKING</span>
                  </button>
                </div>

                {/* Subtle Receipt Barcode Motif */}
                <div
                  aria-hidden="true"
                  className="mt-3 pt-2 border-t border-[#D5C4B0]/60 flex flex-col items-center opacity-55"
                >
                  <div
                    className="w-full h-3.5"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(90deg, #1B0D0B 0px, #1B0D0B 2px, transparent 2px, transparent 4px, #1B0D0B 4px, #1B0D0B 5px, transparent 5px, transparent 8px)',
                    }}
                  />
                  <span className="mt-1 text-[8px] font-mono tracking-[0.28em] text-[#75655D] uppercase">
                    THE WOK · TABLE RECEIPT
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 05: PHOTOREALISTIC ISOLATED 3D FOOD CATEGORY NAVIGATION */}
        <div
          data-testid="photorealistic-category-nav"
          className="mt-12 pt-6 border-t border-[#E6D9CB]/80"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Left Label: Red Seal + CHOOSE BY craving */}
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="px-1.5 py-0.5 rounded-xs bg-[#A50036] text-[#FFC928] font-serif text-[10px] font-bold leading-none">
                菜单
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#75655D]">
                CHOOSE BY
              </span>
              <span className="font-display-archivo italic text-xl sm:text-2xl text-[#A50036] tracking-tight">
                craving
              </span>
            </div>

            {/* Horizontal Row of Isolated Miniature 3D Dish Cutouts */}
            <div
              role="tablist"
              aria-label="Food Category Navigation"
              className="flex items-end justify-start md:justify-between gap-5 sm:gap-7 overflow-x-auto no-scrollbar py-2 px-1"
            >
              {CRAVING_CATEGORIES.map((cat) => {
                const isActive = activeTableCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={`craving-tab-${cat.id}`}
                    onClick={() => setActiveTableCategory(cat.id)}
                    className="group relative shrink-0 flex flex-col items-center text-center cursor-pointer focus:outline-none bg-transparent border-0 p-0"
                  >
                    <div
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center transition-transform duration-300 ease-out ${
                        isActive
                          ? '-translate-y-1.5 scale-110'
                          : 'group-hover:-translate-y-1.5 group-hover:scale-105'
                      }`}
                    >
                      <img
                        src={cat.cutoutImage}
                        alt={cat.label}
                        loading="lazy"
                        className="w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(27,13,11,0.25)] select-none"
                      />
                    </div>

                    <span
                      className={`mt-1.5 h-[2px] rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-6 bg-[#A50036]'
                          : 'w-2.5 bg-[#1B0D0B]/20 group-hover:w-5 group-hover:bg-[#A50036]/70'
                      }`}
                    />

                    <span
                      className={`mt-1.5 font-display-condensed text-sm sm:text-[15px] font-extrabold tracking-wide transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-[#A50036]'
                          : 'text-[#1B0D0B] group-hover:text-[#A50036]'
                      }`}
                    >
                      {cat.label}
                    </span>

                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#75655D] whitespace-nowrap">
                      {cat.plateCountLabel} · {formatINR(cat.startingPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
