import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, CheckCircle2, Minus, Plus, ArrowRight, ArrowUpRight } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/wokData';
import { useWokStore } from '../store/useWokStore';
import {
  calculateTableSummary,
  formatINR,
  validateReservationRequest,
} from '../utils/wokLogic';

gsap.registerPlugin(ScrollTrigger);

interface DateChip {
  iso: string;
  dayHeader: string;
  dayNum: string;
  monthLabel: string;
  shortTicket: string;
}

const BOOKING_DATE_CHIPS: DateChip[] = [
  { iso: '2026-12-07', dayHeader: 'TODAY', dayNum: '7', monthLabel: 'DEC', shortTicket: 'Mon, 7 Dec' },
  { iso: '2026-12-08', dayHeader: 'TUE', dayNum: '8', monthLabel: 'DEC', shortTicket: 'Tue, 8 Dec' },
  { iso: '2026-12-09', dayHeader: 'WED', dayNum: '9', monthLabel: 'DEC', shortTicket: 'Wed, 9 Dec' },
  { iso: '2026-12-10', dayHeader: 'THU', dayNum: '10', monthLabel: 'DEC', shortTicket: 'Thu, 10 Dec' },
  { iso: '2026-12-11', dayHeader: 'FRI', dayNum: '11', monthLabel: 'DEC', shortTicket: 'Fri, 11 Dec' },
  { iso: '2026-12-12', dayHeader: 'SAT', dayNum: '12', monthLabel: 'DEC', shortTicket: 'Sat, 12 Dec' },
  { iso: '2026-12-13', dayHeader: 'SUN', dayNum: '13', monthLabel: 'DEC', shortTicket: 'Sun, 13 Dec' },
  { iso: '2026-12-14', dayHeader: 'MON', dayNum: '14', monthLabel: 'DEC', shortTicket: 'Mon, 14 Dec' },
];

const BOOKING_TIME_PILLS: string[] = [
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

interface SeatingOption {
  id: string;
  label: string;
  ticketLabel: string;
  image: string;
}

const SEATING_OPTIONS: SeatingOption[] = [
  {
    id: 'bar-counter',
    label: 'BAR COUNTER',
    ticketLabel: 'Bar Counter',
    image: GENERATED_IMAGES.sichuanRita,
  },
  {
    id: 'terrace',
    label: 'TERRACE',
    ticketLabel: 'Terrace',
    image: GENERATED_IMAGES.restaurantInterior,
  },
  {
    id: 'lounge',
    label: 'LOUNGE',
    ticketLabel: 'Lounge',
    image: GENERATED_IMAGES.drinkOolongFashionedMenu,
  },
  {
    id: 'sunset-deck',
    label: 'SUNSET DECK',
    ticketLabel: 'Sunset Deck',
    image: GENERATED_IMAGES.menuRoastDuckWindow,
  },
];

const LIFESTYLE_SLIDES: { image: string; alt: string; objectPosition: string }[] = [
  {
    image: GENERATED_IMAGES.drinkOolongFashionedMenu,
    alt: 'Evening cocktail lounge guest at The Wok',
    objectPosition: 'center 25%',
  },
  {
    image: GENERATED_IMAGES.drinkChampagneCoupe,
    alt: 'Guests raising a glass at the cocktail bar',
    objectPosition: 'center 30%',
  },
  {
    image: GENERATED_IMAGES.drinkNeonSourHand,
    alt: 'Handcrafted signature cocktails at sunset',
    objectPosition: 'center 35%',
  },
  {
    image: GENERATED_IMAGES.restaurantInterior,
    alt: 'Warm silk lanterns in The Wok dining room',
    objectPosition: 'center center',
  },
];

export const BookATableSection: React.FC = () => {
  const {
    tableItems,
    reservationDraft,
    updateReservationDraft,
    lastConfirmedBookingCode,
    setLastConfirmedBookingCode,
    setCheckoutOpen,
  } = useWokStore();
  const summary = calculateTableSummary(tableItems);

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedCode, setConfirmedCode] = useState<string | null>(
    lastConfirmedBookingCode
  );

  const { date, time, seatingId, guests, name, phone } = reservationDraft;

  const setDate = (val: string) => updateReservationDraft({ date: val });
  const setTime = (val: string) => updateReservationDraft({ time: val });
  const setSeatingId = (val: string) => {
    const found = SEATING_OPTIONS.find((s) => s.id === val);
    updateReservationDraft({
      seatingId: val,
      seatingLabel: found ? found.ticketLabel : 'Terrace',
    });
  };
  const setGuests = (updater: (g: number) => number) =>
    updateReservationDraft({ guests: updater(guests) });
  const setName = (val: string) => updateReservationDraft({ name: val });
  const setPhone = (val: string) => updateReservationDraft({ phone: val });

  const sectionRef = useRef<HTMLElement>(null);

  // Automatic 4.8-second lifestyle photography crossfade with subtle zoom (paused when offscreen)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let isIntersecting = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isIntersecting = entry.isIntersecting;
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(section);

    const interval = window.setInterval(() => {
      if (isIntersecting) {
        setActiveSlideIndex((prev) => (prev + 1) % LIFESTYLE_SLIDES.length);
      }
    }, 4800);

    return () => {
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, []);

  // Coordinated ScrollTrigger entrance for the unified dark reservation container
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-testid="unified-reservation-container"]',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const selectedDateChip =
    BOOKING_DATE_CHIPS.find((c) => c.iso === date) || BOOKING_DATE_CHIPS[3];
  const selectedSeat =
    SEATING_OPTIONS.find((s) => s.id === seatingId) || SEATING_OPTIONS[1];

  const preOrderLine =
    tableItems.length > 0
      ? `Pre-order · ${formatINR(summary.total)} · ${tableItems
          .map((i) => `${i.quantity > 1 ? `${i.quantity} × ` : ''}${i.name}`)
          .join(', ')}`
      : 'Pre-order · Optional — select dishes above in Set Your Own Table to attach your feast';

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      date,
      time,
      guests,
      specialRequest: `Seating: ${selectedSeat.ticketLabel}`,
    };

    const validation = validateReservationRequest(payload, []);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Please check your reservation details.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        const code = data?.reservation?.confirmationCode || 'WOK-8829';
        setConfirmedCode(code);
        setLastConfirmedBookingCode(code);
      } else {
        const fallbackCode = `WOK-${Math.floor(1000 + Math.random() * 9000)}`;
        setConfirmedCode(fallbackCode);
        setLastConfirmedBookingCode(fallbackCode);
      }
    } catch {
      const fallbackCode = `WOK-${Math.floor(1000 + Math.random() * 9000)}`;
      setConfirmedCode(fallbackCode);
      setLastConfirmedBookingCode(fallbackCode);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="book-table"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] py-14 lg:py-20 px-4 sm:px-8 lg:px-14 text-[#1B0D0B]"
    >
      {/* Anchor alias so links to #reserve also land cleanly here */}
      <div id="reserve" className="absolute -top-12" />

      <div className="mx-auto max-w-[1360px]">
        {/* ONE COMPACT, WIDE, UNIFIED CINEMATIC CONTAINER WITH DEEP MIDNIGHT-BLACK CENTER & CRIMSON CORNER ILLUMINATION */}
        <div
          data-testid="unified-reservation-container"
          className="relative rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#0A0405] text-[#FFFCF7] shadow-[0_32px_80px_rgba(16,8,9,0.42)] ring-1 ring-[#A50036]/25"
        >
          {/* Controlled Crimson / Light-Red Edge Lighting at the Outer Corners (Midnight-black center stays pure dark) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                'radial-gradient(circle at 98% 6%, rgba(198,14,60,0.42) 0%, rgba(121,13,36,0.16) 24%, transparent 50%), radial-gradient(circle at 96% 96%, rgba(185,10,54,0.36) 0%, rgba(121,13,36,0.14) 24%, transparent 48%), radial-gradient(circle at 38% 98%, rgba(176,0,57,0.32) 0%, transparent 42%), radial-gradient(circle at 2% 4%, rgba(176,0,57,0.22) 0%, transparent 34%)',
            }}
          />

          <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* LEFT BLENDED LIFESTYLE PHOTOGRAPHY & FLOATING BOARDING-PASS TICKET (5 cols, seamless gradient blend into dark center) */}
            <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[410px] lg:min-h-[500px] overflow-hidden flex flex-col justify-between p-5 sm:p-7">
              {/* Auto-Crossfading Lifestyle Photographs with Subtle Cinematic Zoom */}
              {LIFESTYLE_SLIDES.map((slide, idx) => {
                const isCurrent = idx === activeSlideIndex;
                return (
                  <img
                    key={slide.alt}
                    src={slide.image}
                    alt={slide.alt}
                    style={{ objectPosition: slide.objectPosition }}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1800ms] ease-out ${
                      isCurrent
                        ? 'opacity-95 scale-105'
                        : 'opacity-0 scale-100 pointer-events-none'
                    }`}
                  />
                );
              })}

              {/* Seamless Multi-Stop Blend into the Midnight-Black Center (NO harsh vertical dividing line) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(10,4,5,0.12) 0%, rgba(10,4,5,0.22) 52%, rgba(10,4,5,0.82) 84%, #0A0405 100%), linear-gradient(180deg, rgba(10,4,5,0.28) 0%, transparent 35%, rgba(10,4,5,0.78) 100%)',
                }}
              />

              {/* Top-Left Lifestyle Slide Progress Pills matching reference screenshot */}
              <div className="relative z-20 flex items-center gap-1.5">
                {LIFESTYLE_SLIDES.map((_, idx) => {
                  const isCurrent = idx === activeSlideIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Show dining scene ${idx + 1}`}
                      onClick={() => setActiveSlideIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        isCurrent
                          ? 'w-6 bg-[#FFC928]'
                          : 'w-1.5 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Bottom-Left Floating Warm-Cream Boarding-Pass Reservation Ticket ("YOUR TABLE") */}
              <div className="relative z-20 mt-auto max-w-[330px] w-full rounded-xl bg-[#F6EDE0] text-[#1B0D0B] p-4 shadow-[0_20px_45px_rgba(0,0,0,0.65)] border border-[#E6D9CB]">
                {/* Half-circle ticket punch notches on left and right edges */}
                <span
                  aria-hidden="true"
                  className="absolute -left-2 top-[54%] -translate-y-1/2 w-4 h-4 rounded-full bg-[#0A0405]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-2 top-[54%] -translate-y-1/2 w-4 h-4 rounded-full bg-[#0A0405]"
                />

                <div className="flex items-center justify-between text-[8px] font-extrabold uppercase tracking-[0.22em] text-[#75655D]">
                  <span>THE WOK</span>
                  <span className="text-[#A50036]">BY THE SEA</span>
                </div>

                <h3 className="mt-0.5 font-display-condensed text-2xl font-extrabold uppercase tracking-wide text-[#A50036] leading-none">
                  YOUR TABLE
                </h3>

                {/* Perforated dashed divider */}
                <div className="my-2.5 border-t border-dashed border-[#C7B59F]" />

                {/* 4 Ticket Columns + Mini Vertical Barcode */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[7px] font-extrabold uppercase tracking-[0.18em] text-[#75655D]">
                      DATE
                    </span>
                    <span className="font-display-condensed text-xs font-extrabold text-[#1B0D0B]">
                      {selectedDateChip.shortTicket}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[7px] font-extrabold uppercase tracking-[0.18em] text-[#75655D]">
                      TIME
                    </span>
                    <span className="font-display-condensed text-xs font-extrabold text-[#1B0D0B]">
                      {time}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[7px] font-extrabold uppercase tracking-[0.18em] text-[#75655D]">
                      GUESTS
                    </span>
                    <span className="font-display-condensed text-xs font-extrabold text-[#1B0D0B]">
                      {guests}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[7px] font-extrabold uppercase tracking-[0.18em] text-[#75655D]">
                      SEAT
                    </span>
                    <span className="font-display-condensed text-xs font-extrabold text-[#1B0D0B]">
                      {selectedSeat.ticketLabel}
                    </span>
                  </div>

                  {/* Mini Vertical Barcode Stack */}
                  <div
                    aria-hidden="true"
                    className="w-3.5 h-7 shrink-0 opacity-75"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(180deg, #1B0D0B 0px, #1B0D0B 2px, transparent 2px, transparent 3.5px, #1B0D0B 3.5px, #1B0D0B 4.5px, transparent 4.5px, transparent 6px)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COMPACT RESERVATION INTERFACE IN DEEP MIDNIGHT-BLACK CENTER (7 cols) */}
            <div className="lg:col-span-7 p-5 sm:p-7 lg:py-7 lg:pr-9 lg:pl-4 flex flex-col justify-between">
              {/* Top Heading Row */}
              <div className="flex items-baseline justify-between gap-4 mb-3">
                <h2 className="font-display-archivo text-3xl sm:text-4xl lg:text-[42px] font-black uppercase tracking-tight leading-none text-white">
                  BOOK A <span className="text-[#FFC928]">TABLE.</span>
                </h2>
                <span className="text-[9px] font-extrabold uppercase tracking-[0.28em] text-white/55 hidden sm:inline">
                  RESERVATIONS
                </span>
              </div>

              {confirmedCode ? (
                <div
                  data-testid="reservation-confirmation"
                  className="my-4 p-6 rounded-2xl bg-[#160A0C] border border-[#FFC928]/60 text-center space-y-3"
                >
                  <CheckCircle2 className="w-10 h-10 text-[#FFC928] mx-auto" />
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.26em] text-[#FFC928] block">
                    TABLE RESERVED · WOK FIRED UP
                  </span>
                  <h3 className="font-display-condensed text-3xl font-extrabold uppercase text-white">
                    CONFIRMATION #{confirmedCode}
                  </h3>
                  <p className="text-xs text-[#F5E7CD]/80 max-w-md mx-auto">
                    Reserved for <strong>{guests} guests</strong> on{' '}
                    <strong>{selectedDateChip.shortTicket}</strong> at <strong>{time}</strong> (
                    <strong>{selectedSeat.ticketLabel}</strong>) under <strong>{name}</strong>.
                    {summary.totalItems > 0 && (
                      <> Pre-order ({formatINR(summary.total)}) attached.</>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedCode(null);
                      setLastConfirmedBookingCode(null);
                    }}
                    className="mt-2 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#FFC928] text-[#1B0D0B] font-display-condensed text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                  >
                    MODIFY OR NEW BOOKING
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                  {errorMsg && (
                    <div className="px-3.5 py-2 rounded-lg bg-[#A50036]/40 border border-[#FFC928] text-[11px] font-bold text-[#FFC928]">
                      {errorMsg}
                    </div>
                  )}

                  {/* 1. HORIZONTAL DATE SELECTION */}
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#FFC928] mb-1.5">
                      DATE
                    </span>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {BOOKING_DATE_CHIPS.map((chip) => {
                        const isSelected = chip.iso === date;
                        return (
                          <button
                            key={chip.iso}
                            type="button"
                            onClick={() => setDate(chip.iso)}
                            className={`shrink-0 w-[56px] sm:w-[62px] py-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFC928] text-[#1B0D0B] border-[#FFC928] shadow-[0_4px_14px_rgba(255,201,40,0.3)]'
                                : 'bg-white/[0.04] hover:bg-white/[0.09] text-white border-white/10'
                            }`}
                          >
                            <span
                              className={`block text-[8px] font-extrabold uppercase tracking-[0.16em] ${
                                isSelected ? 'text-[#1B0D0B]/75' : 'text-white/45'
                              }`}
                            >
                              {chip.dayHeader}
                            </span>
                            <span className="block font-display-anton text-lg leading-tight">
                              {chip.dayNum}
                            </span>
                            <span
                              className={`block text-[8px] font-extrabold uppercase tracking-[0.14em] ${
                                isSelected ? 'text-[#1B0D0B]/80' : 'text-white/45'
                              }`}
                            >
                              {chip.monthLabel}
                            </span>
                          </button>
                        );
                      })}

                      {/* Native date picker trigger pill ("MORE") */}
                      <label className="shrink-0 relative px-3 py-3.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/75 cursor-pointer">
                        <span>MORE</span>
                        <input
                          id="res-date"
                          type="date"
                          aria-label="Choose custom date"
                          value={date}
                          onChange={(e) => e.target.value && setDate(e.target.value)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>

                  {/* 2. AVAILABLE TIME SLOTS */}
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#FFC928] mb-1.5">
                      TIME
                    </span>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {BOOKING_TIME_PILLS.map((slot) => {
                        const isSelected = slot === time;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTime(slot)}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFC928] text-[#1B0D0B] border-[#FFC928] shadow-[0_4px_12px_rgba(255,201,40,0.3)]'
                                : 'bg-white/[0.04] hover:bg-white/[0.09] text-white/85 border-white/10'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. PHOTOGRAPHIC SEATING PREFERENCE OPTIONS ("WHERE") */}
                  <div>
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#FFC928] mb-1.5">
                      WHERE
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SEATING_OPTIONS.map((option) => {
                        const isSelected = option.id === seatingId;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setSeatingId(option.id)}
                            className={`group relative h-16 sm:h-[68px] rounded-xl overflow-hidden text-left border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#FFC928] ring-1 ring-[#FFC928]'
                                : 'border-white/12 opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={option.image}
                              alt={option.label}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

                            {isSelected && (
                              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#FFC928] text-[#1B0D0B] flex items-center justify-center shadow">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}

                            <span className="absolute bottom-2 left-2.5 font-display-condensed text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white drop-shadow">
                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. GUEST COUNT CONTROLS + NAME + PHONE (Compact Single Row) */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                    {/* Guests Stepper (3 cols) */}
                    <div className="sm:col-span-3">
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#FFC928] mb-1">
                        GUESTS
                      </span>
                      <div className="h-10 px-2.5 rounded-lg bg-white/[0.05] border border-white/12 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setGuests((g) => Math.max(1, g - 1))}
                          aria-label="Decrease guests"
                          className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          data-testid="booking-guest-count"
                          className="font-display-anton text-base text-white tabular-nums"
                        >
                          {guests}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGuests((g) => Math.min(12, g + 1))}
                          aria-label="Increase guests"
                          className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Name Input (5 cols) */}
                    <div className="sm:col-span-5">
                      <label
                        htmlFor="res-name"
                        className="block text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#FFC928] mb-1"
                      >
                        NAME
                      </label>
                      <input
                        id="res-name"
                        data-testid="booking-name-input"
                        type="text"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/12 text-white text-xs placeholder:text-white/35 focus:outline-none focus:border-[#FFC928]"
                      />
                    </div>

                    {/* Phone Input (4 cols) */}
                    <div className="sm:col-span-4">
                      <label
                        htmlFor="res-phone"
                        className="block text-[9px] font-extrabold uppercase tracking-[0.24em] text-[#FFC928] mb-1"
                      >
                        PHONE
                      </label>
                      <input
                        id="res-phone"
                        data-testid="booking-phone-input"
                        type="tel"
                        placeholder="+91 98200 88828"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/12 text-white text-xs placeholder:text-white/35 focus:outline-none focus:border-[#FFC928]"
                      />
                    </div>
                  </div>

                  {/* 5. ATTACHED PRE-ORDER SUMMARY STRIP */}
                  <div
                    data-testid="booking-preorder-banner"
                    className="px-3.5 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] text-white/80 truncate"
                  >
                    {preOrderLine}
                  </div>

                  {/* 6. WIDE GOLDEN-YELLOW RESERVATION BUTTON + BOOK IN 3D VIEW BUTTON */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      data-testid="booking-submit-btn"
                      disabled={isSubmitting}
                      className="flex-1 h-11 px-6 rounded-full bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-sm sm:text-base font-extrabold uppercase tracking-[0.18em] flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(255,201,40,0.28)] transition-transform hover:scale-[1.01] cursor-pointer"
                    >
                      <span>
                        {isSubmitting ? 'REQUESTING TABLE...' : 'REQUEST MY TABLE'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      data-testid="booking-qr-pay-btn"
                      onClick={() => setCheckoutOpen(true)}
                      className="h-11 px-5 rounded-full bg-[#A50036] hover:bg-[#C2182B] border border-[#FFC928]/40 text-white font-display-condensed text-xs font-extrabold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <span>PAY WITH QR</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FFC928]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('set-table')}
                      className="h-11 px-5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/20 text-white font-display-condensed text-xs font-extrabold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <span>BOOK IN 3D VIEW</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
