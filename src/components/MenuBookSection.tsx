import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { MENU_BOOK_SPREADS, MenuBookSpread } from '../data/wokData';
import { formatINR } from '../utils/wokLogic';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface BookTab {
  index: number;
  label: string;
}

const BOOK_TABS: BookTab[] = [
  { index: 0, label: 'COVER' },
  ...MENU_BOOK_SPREADS.map((spread, i) => ({
    index: i + 1,
    label: spread.category.toUpperCase(),
  })),
];

export const MenuBookSection: React.FC = () => {
  // 0 = Hardcover Book Cover; 1..6 = Open 2-page chapters
  const [spreadIndex, setSpreadIndex] = useState<number>(1);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [isTurning, setIsTurning] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement>(null);
  const bookStageRef = useRef<HTMLDivElement>(null);
  const bgTypeTopRef = useRef<HTMLDivElement>(null);
  const bgTypeBottomRef = useRef<HTMLDivElement>(null);
  const leftPhotoWrapRef = useRef<HTMLDivElement>(null);
  const rightPageRef = useRef<HTMLDivElement>(null);
  const turnLeafRef = useRef<HTMLDivElement>(null);
  const turnShadowRef = useRef<HTMLDivElement>(null);
  const pageTurnTlRef = useRef<gsap.core.Timeline | null>(null);
  const hasInteractedRef = useRef<boolean>(false);

  const totalStates = MENU_BOOK_SPREADS.length + 1;
  const isCover = spreadIndex === 0;
  const activeSpread: MenuBookSpread | null = isCover
    ? null
    : MENU_BOOK_SPREADS[spreadIndex - 1] || MENU_BOOK_SPREADS[0];

  const navigateToSpread = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(totalStates - 1, targetIdx));
      if (clamped === spreadIndex) return;
      hasInteractedRef.current = true;
      setFlipDirection(clamped > spreadIndex ? 'next' : 'prev');
      setSpreadIndex(clamped);
    },
    [spreadIndex, totalStates]
  );

  const handleNext = useCallback(() => {
    navigateToSpread(spreadIndex + 1 < totalStates ? spreadIndex + 1 : 0);
  }, [navigateToSpread, spreadIndex, totalStates]);

  const handlePrev = useCallback(() => {
    navigateToSpread(spreadIndex - 1 >= 0 ? spreadIndex - 1 : totalStates - 1);
  }, [navigateToSpread, spreadIndex, totalStates]);

  // Initial scroll entrance for the Menu Book & background editorial typography
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.book-section-heading',
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        }
      );

      if (bookStageRef.current) {
        gsap.fromTo(
          bookStageRef.current,
          { y: 28, scale: 0.97, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 76%',
              once: true,
            },
          }
        );
      }

      if (bgTypeTopRef.current && bgTypeBottomRef.current) {
        gsap.to(bgTypeTopRef.current, {
          xPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
        gsap.to(bgTypeBottomRef.current, {
          xPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  // Coordinated 3D Realistic Paper Page-Turning & Synchronized Spread Reveal Timeline
  useEffect(() => {
    if (!hasInteractedRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    // Kill any in-flight page-turn timeline cleanly so rapid switching never flickers or breaks
    if (pageTurnTlRef.current) {
      pageTurnTlRef.current.kill();
      pageTurnTlRef.current = null;
    }

    const dir = flipDirection === 'next' ? 1 : -1;
    setIsTurning(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsTurning(false);
        pageTurnTlRef.current = null;
      },
    });
    pageTurnTlRef.current = tl;

    // 1. 3D Paper Sheet Flip Across the Central Spine with Dynamic Fold Shadow & Specular Highlight
    if (turnLeafRef.current && !isCover) {
      const startRot = 0;
      const endRot = dir === 1 ? -178 : 178;

      gsap.set(turnLeafRef.current, {
        display: 'block',
        left: dir === 1 ? '50%' : '0%',
        transformOrigin: dir === 1 ? 'left center' : 'right center',
        rotationY: startRot,
        opacity: 0.98,
        z: 2,
      });

      tl.to(
        turnLeafRef.current,
        {
          rotationY: endRot,
          duration: 0.62,
          ease: 'power2.inOut',
        },
        0
      ).to(
        turnLeafRef.current,
        {
          opacity: 0,
          duration: 0.14,
          onComplete: () => {
            if (turnLeafRef.current) {
              gsap.set(turnLeafRef.current, { display: 'none', rotationY: 0 });
            }
          },
        },
        0.5
      );

      if (turnShadowRef.current) {
        tl.fromTo(
          turnShadowRef.current,
          { opacity: 0 },
          { opacity: 0.55, duration: 0.3, ease: 'power1.in' },
          0
        ).to(
          turnShadowRef.current,
          { opacity: 0, duration: 0.32, ease: 'power1.out' },
          0.3
        );
      }
    }

    // 2. Subtle Editorial Background Typography Shift Behind the Book
    if (bgTypeTopRef.current && bgTypeBottomRef.current) {
      tl.fromTo(
        bgTypeTopRef.current,
        { x: dir * 24 },
        { x: 0, duration: 0.68, ease: 'power3.out' },
        0.04
      ).fromTo(
        bgTypeBottomRef.current,
        { x: -dir * 24 },
        { x: 0, duration: 0.68, ease: 'power3.out' },
        0.04
      );
    }

    // 3. New Left Photography Smooth Clip-Path Mask Reveal
    if (leftPhotoWrapRef.current && !isCover) {
      tl.fromTo(
        leftPhotoWrapRef.current,
        {
          clipPath:
            dir === 1 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
          scale: 1.05,
        },
        {
          clipPath: 'inset(0 0% 0 0%)',
          scale: 1,
          duration: 0.56,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
        },
        0.18
      );
    }

    // 4-5. Synchronized Right Menu Content Reveals
    if (rightPageRef.current && !isCover) {
      const heading = rightPageRef.current.querySelector('.book-chapter-heading');
      const seal = rightPageRef.current.querySelectorAll('.book-seal-pop');
      const dishNames = rightPageRef.current.querySelectorAll('.book-dish-name');
      const dishPrices = rightPageRef.current.querySelectorAll('.book-dish-price');
      const dishDescs = rightPageRef.current.querySelectorAll('.book-dish-desc');

      if (heading) {
        tl.fromTo(
          heading,
          { y: -14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.2
        );
      }

      if (seal.length) {
        tl.fromTo(
          seal,
          { scale: 0.72, rotation: -10, opacity: 0 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.05,
            ease: 'back.out(1.6)',
            clearProps: 'transform,opacity',
          },
          0.22
        );
      }

      if (dishNames.length) {
        tl.fromTo(
          dishNames,
          { x: -16, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.26
        );
      }

      if (dishPrices.length) {
        tl.fromTo(
          dishPrices,
          { x: 16, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.26
        );
      }

      if (dishDescs.length) {
        tl.fromTo(
          dishDescs,
          { y: 8, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.36,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          0.32
        );
      }
    }

    return () => {
      if (pageTurnTlRef.current) {
        pageTurnTlRef.current.kill();
        pageTurnTlRef.current = null;
      }
    };
  }, [spreadIndex, flipDirection, isCover]);

  return (
    <section
      id="menu-book"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] py-5 lg:py-6 px-4 sm:px-8 lg:px-12 overflow-hidden flex flex-col justify-center"
      aria-label="Interactive Culinary Menu Book"
    >
      {/* Oversized Subtle Editorial Watermark Typography Behind the Physical Menu Book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2 overflow-hidden select-none opacity-[0.065]"
      >
        <div
          ref={bgTypeTopRef}
          className="whitespace-nowrap font-anton uppercase text-[110px] lg:text-[165px] leading-[0.86] tracking-tight text-[#A50036]"
        >
          THE WOK · CULINARY ANTHOLOGY · THE WOK · CULINARY ANTHOLOGY ·
        </div>
        <div
          ref={bgTypeBottomRef}
          className="whitespace-nowrap font-anton uppercase text-[110px] lg:text-[165px] leading-[0.86] tracking-tight text-[#853C20] -ml-24"
        >
          HANDCRAFTED DIM SUM · EST. 2006 · WOK HEI · EST. 2006 ·
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] w-full flex flex-col items-center">
        {/* Compact Editorial Section Header — Engineered to Fit Alongside Book + Controls in 1 Desktop Viewport */}
        <div
          data-testid="menu-book-header"
          className="text-center mb-3 lg:mb-3.5"
        >
          <div className="overflow-hidden">
            <h2 className="book-section-heading font-anton uppercase tracking-tight leading-none text-[clamp(1.85rem,3vw,2.65rem)]">
              <span className="text-[#A50036]">OPEN THE </span>
              <span className="text-[#E0A11B]">BOOK</span>
            </h2>
          </div>
          <p className="mt-1 text-[10px] font-barlow font-bold uppercase tracking-[0.26em] text-[#7A6354]">
            THE WOK — CULINARY ANTHOLOGY · EST. 2006 · TURN THE PAGES
          </p>
        </div>

        {/* PHYSICAL 3D PERSPECTIVE CULINARY BOOK STAGE */}
        <div
          ref={bookStageRef}
          data-testid="menu-book-spread"
          style={{ perspective: '2200px' }}
          className="relative w-full max-w-[1040px]"
        >
          {/* Ambient Soft Table Contact Shadow Under Book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 inset-x-8 h-9 rounded-full blur-2xl bg-[#2A150E]/28"
          />

          {isCover ? (
            /* HARDCOVER COLLECTOR'S EDITION COVER */
            <div className="relative mx-auto max-w-[540px] lg:h-[clamp(430px,62vh,545px)] min-h-[430px] rounded-r-2xl rounded-l-md bg-gradient-to-br from-[#7B0828] via-[#5E051E] to-[#3B0312] text-[#FFFCF7] shadow-[0_28px_70px_rgba(32,12,8,0.45)] border border-[#D4A054]/35 p-8 sm:p-10 flex flex-col items-center justify-between text-center overflow-hidden">
              {/* Bookbinding Spine Crease Left Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
              />
              {/* Inner Gold Foil Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-xl border border-[#FFC928]/40"
              />

              <div className="relative z-10 flex flex-col items-center">
                <span className="text-[10px] font-barlow font-extrabold uppercase tracking-[0.34em] text-[#FFC928]">
                  THE WOK · BAR &amp; KITCHEN
                </span>
                <span className="mt-2 px-2.5 py-0.5 border border-[#FFC928]/45 text-[10px] font-bold tracking-[0.24em] text-[#F5E7CD]">
                  EST. 2006
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center my-4">
                <div className="w-16 h-16 rounded-xl bg-[#A50036] border-2 border-[#FFC928]/80 shadow-lg flex items-center justify-center font-serif text-3xl text-[#FFC928] rotate-[-4deg] mb-4">
                  镬
                </div>
                <h3 className="font-anton uppercase text-4xl sm:text-5xl tracking-wide leading-[0.92] text-white">
                  CULINARY
                  <span className="block text-[#FFC928]">ANTHOLOGY</span>
                </h3>
                <p className="mt-3 font-serif-accent italic text-sm text-[#F5E7CD]/85 max-w-xs">
                  Six chapters of bamboo-steamed dim sum, 900°F wok fire, fruitwood
                  roast &amp; botanical pours.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigateToSpread(1)}
                className="relative z-10 px-6 py-2.5 rounded-full bg-[#FFC928] hover:bg-[#FFFCF7] text-[#1B0D0B] font-dmsans font-extrabold text-xs uppercase tracking-[0.18em] shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                OPEN CHAPTER I →
              </button>
            </div>
          ) : (
            /* OPEN 2-PAGE CULINARY BOOK SPREAD — VIEWPORT-FIT HEIGHT ON DESKTOP */
            activeSpread && (
              <div className="relative w-full lg:h-[clamp(430px,62vh,545px)] grid grid-cols-1 lg:grid-cols-2 rounded-xl bg-[#FBF4E4] shadow-[0_24px_65px_rgba(34,16,10,0.28)] border border-[#E4D5BC] overflow-visible">
                {/* Realistic Layered Right-Edge Paper Stack Effect */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute top-1 bottom-1 -right-1.5 w-2 rounded-r-md bg-gradient-to-b from-[#EDE0C8] via-[#F7EEDB] to-[#DFCEB2] border-r border-y border-[#D4C2A5]"
                />
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute top-2 bottom-2 -right-3 w-1.5 rounded-r-md bg-[#E4D4B8] border-r border-y border-[#CBB798]"
                />

                {/* Crimson Satin Bookmark Ribbon Hanging from Bottom-Right */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute -bottom-7 right-24 w-4 h-10 bg-gradient-to-b from-[#8E052C] to-[#A50036] shadow-md z-0"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                  }}
                />

                {/* LEFT PAGE: Full-Bleed Chapter Photography */}
                <div className="relative h-[240px] sm:h-[290px] lg:h-full overflow-hidden rounded-t-xl lg:rounded-tr-none lg:rounded-l-xl bg-[#1A0D0A]">
                  <div
                    ref={leftPhotoWrapRef}
                    className="relative w-full h-full will-change-transform"
                  >
                    <ResilientImage
                      src={activeSpread.image}
                      alt={activeSpread.featuredDishName}
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/22 to-black/10"
                    />
                  </div>

                  {/* Spine Inner Depth Shadow on Right Edge of Left Page */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/45 via-black/15 to-transparent"
                  />

                  {/* Bottom-Left Chapter Caption & Page Number */}
                  <div className="absolute bottom-4 left-5 right-5 z-10 text-left">
                    <span className="block font-serif text-sm font-bold text-[#FFC928] tracking-widest">
                      {activeSpread.sealChinese}
                    </span>
                    <h3 className="font-anton uppercase text-3xl sm:text-4xl lg:text-[42px] text-white leading-[0.92] drop-shadow">
                      {activeSpread.featuredDishName}
                    </h3>
                    <p className="mt-1 font-serif-accent italic text-xs sm:text-sm text-[#F5E7CD]/90 max-w-sm leading-snug">
                      {activeSpread.featuredDishCaption}
                    </p>
                    <span className="mt-2 block font-barlow font-bold text-[11px] tracking-[0.22em] text-[#F5E7CD]/75 tabular-nums">
                      {activeSpread.pageNumberLeft}
                    </span>
                  </div>
                </div>

                {/* RIGHT PAGE: Cream Parchment Ledger Menu Listing */}
                <div
                  ref={rightPageRef}
                  className="relative flex flex-col justify-between bg-[#FBF4E4] px-5 py-4 sm:px-7 sm:py-5 lg:px-8 lg:py-5 rounded-b-xl lg:rounded-bl-none lg:rounded-r-xl overflow-hidden"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 80% 15%, rgba(255,252,245,0.8) 0%, transparent 60%)',
                  }}
                >
                  {/* Spine Inner Shadow on Left Edge of Right Page */}
                  <div
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#2A140B]/16 via-[#2A140B]/5 to-transparent"
                  />

                  {/* Top Chapter Heading + Decorative Chinese Calligraphy + Red Seal Stamp */}
                  <div>
                    <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#C2182B]/45">
                      <div className="flex items-center gap-2.5">
                        <span className="book-seal-pop font-serif text-lg lg:text-xl font-bold leading-none text-[#A50036] [writing-mode:vertical-rl]">
                          {activeSpread.sealChinese}
                        </span>
                        <div className="book-chapter-heading">
                          <span className="block font-barlow font-extrabold text-[9px] uppercase tracking-[0.26em] text-[#8E6A58]">
                            {activeSpread.chapterLabel}
                          </span>
                          <h3 className="font-anton uppercase text-2xl sm:text-3xl lg:text-[34px] leading-none text-[#A50036] tracking-wide">
                            {activeSpread.headline}
                          </h3>
                        </div>
                      </div>

                      {/* Authentic Crimson Chinese Seal Stamp */}
                      <div
                        aria-hidden="true"
                        className="book-seal-pop w-9 h-9 lg:w-10 lg:h-10 rounded-xs bg-[#A50036] text-[#FBF4E4] border border-[#FFC928]/40 shadow-sm flex items-center justify-center font-serif text-base lg:text-lg font-bold rotate-[4deg] shrink-0"
                      >
                        {activeSpread.stampChar}
                      </div>
                    </div>

                    {/* Italic Chef Note */}
                    <p className="mt-2 font-serif-accent italic text-xs sm:text-[13px] text-[#3F2920]">
                      {activeSpread.chefNote}
                    </p>

                    {/* Tasting Price Callout if Tasting Spread */}
                    {activeSpread.isTastingSpread && activeSpread.tastingPriceINR && (
                      <div className="mt-2 px-3 py-1 rounded bg-[#A50036]/8 border border-[#A50036]/20 flex items-center justify-between text-[11px] font-bold text-[#A50036]">
                        <span>SIX-COURSE TABLE BANQUET</span>
                        <span className="font-anton text-sm tabular-nums">
                          {formatINR(activeSpread.tastingPriceINR)} / GUEST
                        </span>
                      </div>
                    )}

                    {/* Dish Entries — Tight Editorial Rhythm Guaranteed Inside Page Height */}
                    <ul
                      className={`mt-2.5 ${
                        activeSpread.items.length >= 6
                          ? 'space-y-2'
                          : 'space-y-3'
                      }`}
                    >
                      {activeSpread.items.map((item) => (
                        <li
                          key={item.name}
                          className="group flex flex-col"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="book-dish-name flex items-center gap-1.5 min-w-0">
                              <span
                                aria-label={
                                  item.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'
                                }
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  item.dietary === 'veg'
                                    ? 'bg-[#2E7D32]'
                                    : 'bg-[#A50036]'
                                }`}
                              />
                              <span className="font-display-condensed font-extrabold text-[15px] lg:text-[16px] text-[#A50036] leading-tight truncate">
                                {item.name}
                              </span>
                              {item.spicy && (
                                <Flame
                                  aria-label="Spicy"
                                  className="w-3 h-3 text-[#E04F26] fill-[#E04F26] shrink-0"
                                />
                              )}
                            </div>

                            {/* Subtle dotted leader */}
                            <span
                              aria-hidden="true"
                              className="flex-1 border-b border-dotted border-[#C9B69A] mx-1 min-w-[16px] -translate-y-1"
                            />

                            <span className="book-dish-price font-display-condensed font-extrabold text-[15px] text-[#A50036] tabular-nums shrink-0">
                              {formatINR(item.price)}
                            </span>
                          </div>

                          <p className="book-dish-desc pl-3.5 font-dmsans text-[11px] text-[#6E5C52] leading-snug line-clamp-1">
                            {item.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Page Footer: Dietary Legend & Page Number */}
                  <div className="mt-3 pt-2 border-t border-[#DFCEB2] flex items-center justify-between text-[10px] font-dmsans text-[#7E6B5E]">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
                        <span>Veg</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#A50036]" />
                        <span>Non-veg</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3 h-3 text-[#E04F26] fill-[#E04F26]" />
                        <span>Spice level</span>
                      </span>
                    </div>

                    <span className="font-barlow font-extrabold tracking-[0.2em] text-[#5C493E] tabular-nums">
                      {activeSpread.pageNumberRight}
                    </span>
                  </div>
                </div>

                {/* 3D REALISTIC PAPER PAGE-TURNING LEAF OVERLAY (Hardware-Accelerated GSAP RotateY) */}
                <div
                  ref={turnLeafRef}
                  aria-hidden="true"
                  style={{
                    display: 'none',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'visible',
                  }}
                  className="hidden lg:block pointer-events-none absolute top-0 bottom-0 w-1/2 z-40 rounded-r-xl overflow-hidden shadow-[0_14px_45px_rgba(27,13,11,0.34)]"
                >
                  {/* Warm Parchment Sheet Texture + Moving Curvature Specular Highlight */}
                  <div
                    className="w-full h-full"
                    style={{
                      background:
                        'linear-gradient(90deg, #E7D6B8 0%, #FBF4E4 18%, #FFFDF8 52%, #F3E6CC 86%, #DFCCA9 100%)',
                    }}
                  />
                  {/* Dynamic Spine Crease Fold Shadow */}
                  <div
                    ref={turnShadowRef}
                    className="absolute inset-0 opacity-0"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(27,13,11,0.42) 0%, rgba(27,13,11,0.12) 22%, rgba(255,255,255,0.22) 52%, rgba(27,13,11,0.28) 100%)',
                    }}
                  />
                </div>
              </div>
            )
          )}
        </div>

        {/* BOTTOM CHAPTER NAVIGATION BAR — Always Visible Inside Same Desktop Viewport */}
        <div
          data-testid="menu-book-nav-bar"
          className="mt-4 lg:mt-5 flex items-center justify-center gap-2.5 sm:gap-3.5 max-w-full"
        >
          <button
            type="button"
            data-testid="menu-book-prev-btn"
            onClick={handlePrev}
            aria-label="Previous menu chapter"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#A50036] hover:bg-[#1B0D0B] text-white flex items-center justify-center shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div
            role="tablist"
            aria-label="Menu Book Chapters"
            className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#FFFCF7] border border-[#E6D9CB] shadow-[0_10px_28px_rgba(27,13,11,0.1)] overflow-x-auto no-scrollbar max-w-[calc(100vw-124px)]"
          >
            {BOOK_TABS.map((tab) => {
              const isSelected = tab.index === spreadIndex;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`menu-book-tab-${tab.index}`}
                  onClick={() => navigateToSpread(tab.index)}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full font-barlow font-extrabold text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFC928] text-[#1B0D0B] shadow-xs'
                      : 'text-[#5A473E] hover:text-[#A50036] hover:bg-[#FAF1E2]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="menu-book-next-btn"
            onClick={handleNext}
            aria-label="Next menu chapter"
            disabled={false}
            data-turning={isTurning ? 'true' : 'false'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#A50036] hover:bg-[#1B0D0B] text-white flex items-center justify-center shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
