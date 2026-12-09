import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, Check } from 'lucide-react';
import { DRINK_CARDS, TABLE_MENU_DISHES } from '../data/wokData';
import { useWokStore } from '../store/useWokStore';
import { formatINR, getDrinksHeadlineForIndex } from '../utils/wokLogic';

gsap.registerPlugin(ScrollTrigger);

export const HorizontalDrinksSection: React.FC = () => {
  const { activeDrinkIndex, setActiveDrinkIndex, addDishToTable } = useWokStore();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarFillRef = useRef<HTMLDivElement | null>(null);
  const bgTravellingTextRef = useRef<HTMLDivElement | null>(null);
  const lastIdxRef = useRef<number>(activeDrinkIndex);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const cyclingHeadline = getDrinksHeadlineForIndex(activeDrinkIndex);
  const headlineParts = cyclingHeadline.split(' ');
  const headlineFirstWord = headlineParts[0] || 'WILDLY';
  const headlineSecondWord = headlineParts.slice(1).join(' ') || 'DELICIOUS.';

  // Connect vertical scroll to horizontal card progress, cycling headline, and travelling background typography without 60fps React re-renders
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const trackEl = trackRef.current;
    if (!sectionEl || !trackEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      let cachedMaxScroll = Math.max(0, trackEl.scrollWidth - trackEl.clientWidth);

      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top 75%',
        end: 'bottom 20%',
        scrub: 0.45,
        onRefresh: () => {
          cachedMaxScroll = Math.max(0, trackEl.scrollWidth - trackEl.clientWidth);
        },
        onUpdate: (self) => {
          const idx = Math.min(
            DRINK_CARDS.length - 1,
            Math.max(0, Math.floor(self.progress * DRINK_CARDS.length))
          );

          // Only update Zustand store when integer index actually changes
          if (idx !== lastIdxRef.current) {
            lastIdxRef.current = idx;
            setActiveDrinkIndex(idx);
          }

          // Update progress bar directly via DOM ref (zero React re-renders!)
          if (progressBarFillRef.current) {
            const pct = Math.max(15, Math.min(100, Math.round(self.progress * 100)));
            progressBarFillRef.current.style.width = `${pct}%`;
          }

          // Horizontally travel the oversized background typography
          if (bgTravellingTextRef.current) {
            gsap.set(bgTravellingTextRef.current, {
              xPercent: -14 * self.progress,
            });
          }

          if (cachedMaxScroll > 0) {
            isProgrammaticScrollRef.current = true;
            trackEl.scrollLeft = self.progress * cachedMaxScroll;
          }
        },
      });

      // Subtle vertical entrance & parallax on cards
      gsap.fromTo(
        '.drink-editorial-card',
        { y: 24, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.06,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionEl,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, sectionEl);

    return () => ctx.revert();
  }, [setActiveDrinkIndex]);

  const handleTrackNativeScroll = () => {
    if (isProgrammaticScrollRef.current) {
      isProgrammaticScrollRef.current = false;
      return;
    }
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const maxScroll = trackEl.scrollWidth - trackEl.clientWidth;
    if (maxScroll > 0 && progressBarFillRef.current) {
      const ratio = Math.min(1, Math.max(0, trackEl.scrollLeft / maxScroll));
      const pct = Math.max(15, Math.min(100, Math.round(ratio * 100)));
      progressBarFillRef.current.style.width = `${pct}%`;
    }
  };

  const handleSelectDrink = (index: number) => {
    lastIdxRef.current = index;
    setActiveDrinkIndex(index);
    const cardEl = document.getElementById(`drink-card-${index}`);
    if (cardEl && trackRef.current) {
      const container = trackRef.current;
      const targetLeft =
        cardEl.offsetLeft - container.clientWidth / 2 + cardEl.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  };

  const handleAddDrinkToTable = (
    drinkId: string,
    drinkName: string,
    price: number,
    image: string
  ) => {
    const existing = TABLE_MENU_DISHES.find(
      (d) => d.name.toLowerCase() === drinkName.toLowerCase()
    );
    if (existing) {
      addDishToTable(existing);
    } else {
      addDishToTable({
        id: `drink-${drinkName.toLowerCase().replace(/\s+/g, '-')}`,
        name: drinkName,
        category: 'Cocktails',
        price,
        description: 'House Cocktail & Bar',
        portion: 'Coupe',
        image,
        accentColor: '#A50036',
      });
    }
    setRecentlyAddedId(drinkId);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === drinkId ? null : prev));
    }, 1400);
  };

  return (
    <section
      id="drinks"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] pt-14 pb-16 lg:pt-20 lg:pb-24 text-[#1B0D0B] overflow-hidden"
    >
      {/* Top Wavy Burgundy Edge Transition matching reference screenshot 5 */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-4 overflow-hidden">
        <svg
          viewBox="0 0 1440 24"
          preserveAspectRatio="none"
          className="w-full h-full text-[#65051F] fill-current"
        >
          <path d="M0,0 L1440,0 L1440,12 Q1080,24 720,10 T0,16 Z" />
        </svg>
      </div>

      {/* Oversized Horizontally Travelling Background Typography Behind Drink Cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 inset-x-0 overflow-hidden select-none opacity-[0.06]"
      >
        <div
          ref={bgTravellingTextRef}
          className="whitespace-nowrap font-anton uppercase text-[120px] lg:text-[180px] leading-none tracking-tight text-[#A50036] will-change-transform"
        >
          SERIOUSLY DELICIOUS · THE LANTERN BAR · SICHUAN SPIRITS &amp; BOTANICAL ELIXIRS ·
        </div>
      </div>

      <div className="mx-auto max-w-[1480px] px-4 sm:px-8 lg:px-14 relative">
        {/* Background / Upper-Left Giant Crimson Editorial Headline + Compact Selector Bar */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="relative select-none">
            <div className="flex items-center gap-3 mb-1">
              <span className="font-serif-accent italic text-xl sm:text-2xl font-bold text-[#A50036]">
                Drinks
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#75655D]">
                THE COCKTAIL BAR · 0{activeDrinkIndex + 1} / 0{DRINK_CARDS.length}
              </span>
            </div>

            {/* Oversized 2-line Crimson Editorial Headline tucked just behind top of cards */}
            <h2
              data-testid="drinks-cycling-headline"
              className="font-display-archivo text-[52px] sm:text-[78px] lg:text-[98px] font-black uppercase tracking-[-0.03em] leading-[0.84] text-[#A50036] transition-all duration-300"
            >
              <span className="block">{headlineFirstWord}</span>
              <span className="block">{headlineSecondWord}</span>
            </h2>
          </div>

          {/* Subtle Drink Quick-Jump Pills (01 - 08) */}
          <div className="flex flex-wrap gap-1.5 lg:max-w-[520px] lg:justify-end pt-1 z-30">
            {DRINK_CARDS.map((drink, index) => {
              const isSelected = index === activeDrinkIndex;
              return (
                <button
                  key={drink.id}
                  type="button"
                  data-testid={`drink-pill-${drink.number}`}
                  onClick={() => handleSelectDrink(index)}
                  className={`px-3 py-1.5 rounded-full font-display-condensed text-[11px] font-extrabold uppercase tracking-[0.14em] transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#A50036] text-[#FFC928] shadow-md scale-105'
                      : 'bg-[#1B0D0B]/[0.06] text-[#1B0D0B]/80 hover:bg-[#1B0D0B]/15'
                  }`}
                >
                  {drink.number} · {drink.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Bleed Portrait Editorial Drink Photography Cards (Matching Image 6) */}
        <div
          ref={trackRef}
          onScroll={handleTrackNativeScroll}
          className="relative z-20 -mt-5 sm:-mt-8 lg:-mt-11 flex items-center gap-7 sm:gap-9 lg:gap-11 overflow-x-auto no-scrollbar pt-10 pb-12 px-3 sm:px-6"
        >
          {DRINK_CARDS.map((drink, index) => {
            const isSelected = index === activeDrinkIndex;
            const isAdded = recentlyAddedId === drink.id;

            return (
              <div
                key={drink.id}
                id={`drink-card-${index}`}
                onClick={() => handleSelectDrink(index)}
                className={`drink-editorial-card group relative shrink-0 w-[265px] sm:w-[300px] lg:w-[318px] snap-center pt-5 cursor-pointer transition-transform duration-500 ${drink.offsetYClass}`}
              >
                {/* Oversized Crimson/Red Sequence Number (01 - 08) overlapping upper-right corner */}
                <span
                  className="pointer-events-none select-none absolute -top-2 right-1 font-anton text-[54px] sm:text-[66px] leading-none text-[#C81E2B] drop-shadow-[0_4px_10px_rgba(27,13,11,0.18)] z-30 transition-transform duration-500 group-hover:-translate-y-1"
                  style={{ transform: `rotate(${drink.rotationDeg * 0.5}deg)` }}
                >
                  {drink.number}
                </span>

                {/* Tall Full-Bleed Portrait Photographic Card (NO white footer box) */}
                <div
                  style={{
                    transform: `rotate(${isSelected ? drink.rotationDeg * 0.65 : drink.rotationDeg}deg)`
                  }}
                  className={`relative aspect-[3/4] w-full rounded-[20px] overflow-hidden bg-[#1B0D0B] shadow-[0_24px_55px_rgba(27,13,11,0.26)] transition-all duration-500 group-hover:scale-[1.03] group-hover:shadow-[0_30px_65px_rgba(165,0,54,0.28)] ${
                    isSelected
                      ? 'ring-2 ring-[#A50036]/70 shadow-[0_28px_60px_rgba(27,13,11,0.32)]'
                      : 'ring-1 ring-[#1B0D0B]/10'
                  }`}
                >
                  {/* Drink / Lifestyle Editorial Photograph */}
                  <img
                    src={drink.image}
                    alt={drink.name}
                    style={{ objectPosition: drink.objectPosition || 'center center' }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out scale-[1.03] group-hover:scale-110"
                  />

                  {/* Cinematic Vignette for Crisp Typography Contrast */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/10" />

                  {/* Optional Top Bar / Dark Glass Strip (as seen on Card 05 in Image 6) */}
                  {drink.topTag && (
                    <div className="absolute top-3 left-3 right-14 px-3 py-1 rounded-md bg-black/55 backdrop-blur-sm border border-white/10">
                      <span className="block truncate text-[9px] font-extrabold uppercase tracking-[0.22em] text-white/80">
                        {drink.topTag}
                      </span>
                    </div>
                  )}

                  {/* Default Editorial View: Arched / Condensed Bold White Drink Title Directly Over Lower Photo */}
                  <div className="absolute inset-x-3 bottom-5 sm:bottom-6 text-center pointer-events-none z-20 transition-transform duration-500 group-hover:-translate-y-14">
                    <h3
                      className="font-anton text-[29px] sm:text-[34px] uppercase tracking-[0.02em] text-white leading-[0.94] drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]"
                      style={{
                        transform: `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`
                      }}
                    >
                      {drink.name}
                    </h3>
                  </div>

                  {/* Elegant Hover / Active Ordering Reveal Overlay (preserves Add-to-Table + INR price cleanly inside the photo) */}
                  <div className="
                    absolute inset-x-3 bottom-3 z-30 rounded-xl bg-[#1B0D0B]/88 backdrop-blur-md border border-white/15 p-3
                    opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0
                    transition-all duration-300
                  ">
                    <div className="flex items-center justify-between gap-2 text-white mb-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FFC928] truncate">
                        {drink.tagline}
                      </span>
                      <span className="font-anton text-base text-white shrink-0">
                        {formatINR(drink.price)}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/80 line-clamp-2 leading-snug mb-2.5">
                      {drink.notes}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddDrinkToTable(drink.id, drink.name, drink.price, drink.image);
                      }}
                      className={`w-full py-1.5 px-3 rounded-lg font-display-condensed text-xs font-extrabold uppercase tracking-[0.16em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#A50036] hover:bg-[#C20A48] text-[#FFC928]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>ADDED TO TABLE</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>ADD TO TABLE · {formatINR(drink.price)}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom-Right Minimal Editorial Scroll Progress Pill matching Image 6 ("SCROLL · ─── 04 / 08") */}
        <div className="mt-1 flex items-center justify-between gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#75655D] hidden sm:block">
            HOVER ANY COCKTAIL TO TASTE &amp; ADD TO YOUR TABLE
          </p>

          <div className="ml-auto inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/85 border border-[#1B0D0B]/10 shadow-sm">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#1B0D0B]/80">
              SCROLL ·
            </span>
            <div className="w-20 sm:w-24 h-[2px] bg-[#1B0D0B]/15 rounded-full overflow-hidden">
              <div
                ref={progressBarFillRef}
                className="h-full bg-[#A50036] transition-all duration-150"
                style={{ width: '35%' }}
              />
            </div>
            <span className="font-anton text-[11px] tracking-wider text-[#1B0D0B]/90">
              0{activeDrinkIndex + 1} / 0{DRINK_CARDS.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
