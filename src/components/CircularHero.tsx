import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Flame, Check, Disc } from 'lucide-react';
import { HERO_DISHES, TABLE_MENU_DISHES } from '../data/wokData';
import { useWokStore } from '../store/useWokStore';
import { formatINR } from '../utils/wokLogic';
import { ResilientImage } from './ResilientImage';
import { MobileSignatureHero } from './MobileSignatureHero';

gsap.registerPlugin(ScrollTrigger);

interface CircularHeroProps {
  splashComplete?: boolean;
  shouldAnimateEntrance?: boolean;
}

const FOCAL_ANGLE = -Math.PI * 0.94;

// Mount only one composition: hidden desktop timelines must not run on phones.
export const CircularHero: React.FC<CircularHeroProps> = (props) => {
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches
  );

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsCompact(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isCompact
    ? <MobileSignatureHero splashComplete={props.splashComplete ?? true} />
    : <DesktopCircularHero {...props} />;
};

const DesktopCircularHero: React.FC<CircularHeroProps> = ({
  splashComplete = true,
  shouldAnimateEntrance = false,
}) => {
  const {
    activeHeroIndex,
    setActiveHeroIndex,
    nextHeroDish,
    prevHeroDish,
    addDishToTable,
  } = useWokStore();

  const [isOverviewMode, setIsOverviewMode] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const totalDishes = HERO_DISHES.length;
  const stepAngle = (2 * Math.PI) / totalDishes;

  const sectionRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLDivElement>(null);
  const titleContainerRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const selectorBarRef = useRef<HTMLDivElement>(null);
  const platterWrapperRef = useRef<HTMLDivElement>(null);
  const platterRingRef = useRef<SVGSVGElement>(null);
  const plateNodesRef = useRef<Array<HTMLDivElement | null>>([]);
  const activeDishPlateRef = useRef<HTMLDivElement | null>(null);
  const ingredientNodesRef = useRef<Array<HTMLDivElement | null>>([]);
  const floatTweensRef = useRef<gsap.core.Tween[]>([]);
  const currentAngleRef = useRef<number>(-activeHeroIndex * stepAngle);
  const isFirstRenderRef = useRef<boolean>(true);
  const hasPlayedEntranceRef = useRef<boolean>(false);
  const isHeroInViewportRef = useRef<boolean>(true);

  const activeDish = HERO_DISHES[activeHeroIndex] || HERO_DISHES[0];

  // Direct DOM polar coordinate updater — zero React re-renders at 60fps during platter rotation
  const applyPlatterAngleToDOM = useCallback(
    (angleRad: number, overviewMode: boolean, activeIdx: number) => {
      const radiusPercent = overviewMode ? 33.5 : 35.5;
      for (let idx = 0; idx < totalDishes; idx++) {
        const node = plateNodesRef.current[idx];
        if (!node) continue;
        const theta = FOCAL_ANGLE + idx * stepAngle + angleRad;
        const x = 50 + radiusPercent * Math.cos(theta);
        const y = 50 + radiusPercent * Math.sin(theta);
        const isCurrentActive = idx === activeIdx;
        const scale = overviewMode
          ? 0.72
          : isCurrentActive
          ? 1.32
          : 0.52;
        const opacity = overviewMode
          ? 1
          : isCurrentActive
          ? 1
          : 0.08;

        node.style.left = `${x.toFixed(2)}%`;
        node.style.top = `${y.toFixed(2)}%`;
        node.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.style.opacity = `${opacity}`;
      }
    },
    [stepAngle, totalDishes]
  );

  // Pause floating ingredient tweens when Hero section is scrolled offscreen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isHeroInViewportRef.current = entry.isIntersecting;
          floatTweensRef.current.forEach((tween) => {
            if (entry.isIntersecting) {
              tween.resume();
            } else {
              tween.pause();
            }
          });
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Continuous Splash-to-Homepage Sequence (Video 0:02–0:05):
  // Phase A: Large warm-ivory platter centered on burgundy screen with 8 miniature dishes staggering around circumference & rotating
  // Phase B: Platter translates smoothly to the right, active dish 01 enlarges at left-center focal point, left editorial text & right ingredient cutouts emerge
  const runContinuousPlatterIntro = useCallback(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !sectionRef.current || !platterWrapperRef.current) {
      return;
    }

    const isDesktop = window.innerWidth >= 768;
    const validPlates = plateNodesRef.current.filter(Boolean) as HTMLDivElement[];
    const validIngNodes = ingredientNodesRef.current.filter(
      Boolean
    ) as HTMLDivElement[];

    floatTweensRef.current.forEach((t) => t.kill());
    floatTweensRef.current = [];

    const introProxy = {
      angle: -activeHeroIndex * stepAngle - Math.PI * 0.65,
      focusBlend: 0, // 0 = 8-dish equal circumference overview, 1 = active dish enlarged
    };

    const updateIntroPlates = () => {
      const b = introProxy.focusBlend;
      const radiusPercent = 33.5 + 2 * b;
      for (let idx = 0; idx < totalDishes; idx++) {
        const node = plateNodesRef.current[idx];
        if (!node) continue;
        const theta = FOCAL_ANGLE + idx * stepAngle + introProxy.angle;
        const x = 50 + radiusPercent * Math.cos(theta);
        const y = 50 + radiusPercent * Math.sin(theta);
        const isCurrentActive = idx === activeHeroIndex;
        const overviewScale = 0.74;
        const targetScale = isCurrentActive ? 1.32 : 0.52;
        const scale = overviewScale + (targetScale - overviewScale) * b;

        const overviewOpacity = 1;
        const targetOpacity = isCurrentActive ? 1 : 0.08;
        const opacity = overviewOpacity + (targetOpacity - overviewOpacity) * b;

        node.style.left = `${x.toFixed(2)}%`;
        node.style.top = `${y.toFixed(2)}%`;
        node.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.style.opacity = `${opacity.toFixed(3)}`;
      }
    };

    updateIntroPlates();

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        currentAngleRef.current = -activeHeroIndex * stepAngle;
        applyPlatterAngleToDOM(
          currentAngleRef.current,
          false,
          activeHeroIndex
        );
      },
    });

    // Hide left column and ingredient cutouts during Phase A (centered 8-dish platter showcase)
    if (leftColRef.current) {
      gsap.set(leftColRef.current, { opacity: 0 });
    }
    if (validIngNodes.length) {
      gsap.set(validIngNodes, { opacity: 0, scale: 0.72, x: -24 });
    }

    // 1-2. Introduce circular platter at the center of the burgundy screen with controlled scale & rotation
    tl.fromTo(
      platterWrapperRef.current,
      {
        xPercent: isDesktop ? -34 : 0,
        scale: isDesktop ? 0.78 : 0.84,
        opacity: 0,
      },
      {
        xPercent: isDesktop ? -34 : 0,
        scale: isDesktop ? 0.94 : 0.96,
        opacity: 1,
        duration: 0.55,
        ease: 'power3.out',
      },
      0
    );

    // 3. Staggered entrance of all 8 miniature food plates around the circumference
    if (validPlates.length) {
      tl.fromTo(
        validPlates,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.38,
          stagger: 0.045,
          ease: 'back.out(1.4)',
        },
        0.08
      );
    }

    // 4. Rotate the complete 8-dish platter naturally in the center of the viewport
    tl.to(
      introProxy,
      {
        angle: -activeHeroIndex * stepAngle,
        duration: 1.15,
        ease: 'power2.inOut',
        onUpdate: updateIntroPlates,
      },
      0.12
    );

    if (platterRingRef.current) {
      tl.fromTo(
        platterRingRef.current,
        { rotation: -115 },
        {
          rotation: (-activeHeroIndex * stepAngle * 180) / Math.PI,
          duration: 1.15,
          ease: 'power2.inOut',
        },
        0.12
      );
    }

    // 5-6. Smoothly translate the platter from the center toward the right side of the screen
    // while enlarging the selected food plate into the featured signature dish
    tl.to(
      platterWrapperRef.current,
      {
        xPercent: 0,
        scale: 1,
        duration: 0.78,
        ease: 'power3.inOut',
        clearProps: 'transform,opacity',
      },
      0.92
    ).to(
      introProxy,
      {
        focusBlend: 1,
        duration: 0.68,
        ease: 'power3.inOut',
        onUpdate: updateIntroPlates,
      },
      0.96
    );

    // 7. Reveal corresponding dish heading, description, and action buttons on the left
    if (leftColRef.current) {
      tl.to(
        leftColRef.current,
        { opacity: 1, duration: 0.25, clearProps: 'opacity' },
        1.08
      );
    }

    if (kickerRef.current) {
      tl.fromTo(
        kickerRef.current,
        { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 0.46,
          clearProps: 'clipPath,opacity',
        },
        1.1
      );
    }

    if (titleContainerRef.current) {
      tl.fromTo(
        titleContainerRef.current.querySelectorAll('.hero-title-line'),
        { yPercent: 95, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.54,
          stagger: 0.08,
          clearProps: 'transform,opacity',
        },
        1.14
      );
    }

    if (descRef.current) {
      tl.fromTo(
        descRef.current,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, clearProps: 'transform,opacity' },
        1.24
      );
    }

    if (metaRef.current) {
      tl.fromTo(
        metaRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, clearProps: 'transform,opacity' },
        1.3
      );
    }

    if (actionsRef.current) {
      tl.fromTo(
        actionsRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, clearProps: 'transform,opacity' },
        1.34
      );
    }

    if (selectorBarRef.current) {
      tl.fromTo(
        selectorBarRef.current,
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, clearProps: 'transform,opacity' },
        1.4
      );
    }

    // 8. Introduce realistic ingredient cutouts along curved paths around the featured plate
    if (validIngNodes.length) {
      tl.fromTo(
        validIngNodes,
        { x: -32, y: 18, scale: 0.72, opacity: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.52,
          stagger: 0.065,
          ease: 'back.out(1.5)',
        },
        1.26
      );
    }
  }, [activeHeroIndex, applyPlatterAngleToDOM, stepAngle, totalDishes]);

  // Run continuous splash-to-homepage sequence when splash completes
  useEffect(() => {
    if (!splashComplete || !shouldAnimateEntrance || hasPlayedEntranceRef.current) {
      return;
    }
    hasPlayedEntranceRef.current = true;
    const ctx = gsap.context(() => {
      runContinuousPlatterIntro();
    }, sectionRef);

    return () => ctx.revert();
  }, [splashComplete, shouldAnimateEntrance, runContinuousPlatterIntro]);

  // Deterministic zero-re-render circular platter rotation, synchronized title reveal, and staggered ingredient cutouts
  useEffect(() => {
    const twoPi = 2 * Math.PI;
    const canonicalTarget = -activeHeroIndex * stepAngle;
    let delta =
      (((canonicalTarget - currentAngleRef.current) % twoPi) + twoPi) % twoPi;
    if (delta > Math.PI) delta -= twoPi;
    const targetAngleOffset = currentAngleRef.current + delta;

    const proxy = { angle: currentAngleRef.current };

    floatTweensRef.current.forEach((t) => t.kill());
    floatTweensRef.current = [];

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const isInitialMount = isFirstRenderRef.current;
    isFirstRenderRef.current = false;

    const ctx = gsap.context(() => {
      if (sectionRef.current) {
        gsap.to(sectionRef.current, {
          backgroundColor: isOverviewMode ? '#7B0828' : activeDish.bgColor,
          duration: isInitialMount ? 0 : 0.65,
          ease: 'power2.out',
        });
      }

      if (prefersReducedMotion || isInitialMount) {
        currentAngleRef.current = targetAngleOffset;
        applyPlatterAngleToDOM(
          targetAngleOffset,
          isOverviewMode,
          activeHeroIndex
        );
      } else {
        gsap.to(proxy, {
          angle: targetAngleOffset,
          duration: 0.74,
          ease: 'power3.inOut',
          onUpdate: () => {
            currentAngleRef.current = proxy.angle;
            applyPlatterAngleToDOM(
              proxy.angle,
              isOverviewMode,
              activeHeroIndex
            );
          },
          onComplete: () => {
            currentAngleRef.current = targetAngleOffset;
            applyPlatterAngleToDOM(
              targetAngleOffset,
              isOverviewMode,
              activeHeroIndex
            );
          },
        });
      }

      if (platterRingRef.current && !prefersReducedMotion) {
        gsap.to(platterRingRef.current, {
          rotation: (targetAngleOffset * 180) / Math.PI,
          duration: isInitialMount ? 0 : 0.74,
          ease: 'power3.inOut',
        });
      }

      if (!isInitialMount && !prefersReducedMotion) {
        if (titleContainerRef.current) {
          gsap.fromTo(
            titleContainerRef.current.querySelectorAll('.hero-title-line'),
            { yPercent: 75, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }

        if (descRef.current) {
          gsap.fromTo(
            descRef.current,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.38,
              delay: 0.05,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }

        if (metaRef.current) {
          gsap.fromTo(
            metaRef.current,
            { y: 8, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.38,
              delay: 0.08,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }

      // Staggered ingredient cutout entrance + subtle floating movement (paused when offscreen)
      const validIngNodes = ingredientNodesRef.current.filter(
        Boolean
      ) as HTMLDivElement[];
      if (validIngNodes.length && !prefersReducedMotion && !isOverviewMode) {
        const startFloating = () => {
          validIngNodes.forEach((node, i) => {
            const floatTween = gsap.to(node, {
              y: i % 2 === 0 ? -4 : 4,
              rotation: i % 2 === 0 ? 1.2 : -1.2,
              duration: 2.4 + i * 0.25,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              paused: !isHeroInViewportRef.current,
            });
            floatTweensRef.current.push(floatTween);
          });
        };

        if (!isInitialMount) {
          gsap.fromTo(
            validIngNodes,
            { x: -24, y: 12, opacity: 0, scale: 0.8 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.48,
              stagger: 0.06,
              delay: 0.12,
              ease: 'back.out(1.45)',
              onComplete: startFloating,
            }
          );
        } else {
          startFloating();
        }
      }
    }, sectionRef);

    return () => {
      floatTweensRef.current.forEach((t) => t.kill());
      floatTweensRef.current = [];
      ctx.revert();
    };
  }, [
    activeHeroIndex,
    activeDish.bgColor,
    applyPlatterAngleToDOM,
    isOverviewMode,
    stepAngle,
  ]);

  const handleOrderFromMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    const match =
      TABLE_MENU_DISHES.find((d) => d.id === activeDish.id) ||
      TABLE_MENU_DISHES[0];

    const sourceEl = activeDishPlateRef.current || e.currentTarget;
    const rect = sourceEl.getBoundingClientRect();

    addDishToTable(match, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });

    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const initialAngleRad = currentAngleRef.current;
  const radiusPercent = isOverviewMode ? 33.5 : 35.5;

  return (
    <section
      id="hero"
      ref={sectionRef}
      style={{ backgroundColor: activeDish.bgColor }}
      className="relative w-full md:h-[calc(100vh-64px)] md:min-h-[600px] md:max-h-[880px] overflow-hidden transition-colors duration-700 flex flex-col justify-center"
      aria-label="Featured Culinary Dishes Carousel"
    >
      {/* Subtle warm radial vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 38%, rgba(255, 201, 40, 0.08) 0%, transparent 55%), radial-gradient(circle at 82% 68%, rgba(20, 7, 5, 0.42) 0%, transparent 65%)',
        }}
      />

      {/* Responsive 12-col grid engineered to match Image 4: clean left editorial column + dominant right circular platter */}
      <div className="relative z-10 max-w-[1540px] w-full mx-auto px-4 sm:px-8 lg:px-14 py-6 md:py-4 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-4 items-center">
        {/* LEFT COLUMN (5 of 12 cols): Clean Editorial Hierarchy Without Cluttered Flavour-Profile Box or Pill Badges (Matching Image 4) */}
        <div
          ref={leftColRef}
          className={`md:col-span-5 flex flex-col items-start z-20 transition-opacity duration-500 ${
            isOverviewMode ? 'md:opacity-95' : 'opacity-100'
          }`}
        >
          {/* Compact Signature-Dish Kicker */}
          <div
            ref={kickerRef}
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] lg:text-[11px] font-dmsans font-bold uppercase tracking-[0.22em] text-[#F5E7CD]/80 mb-2"
          >
            <span>SIGNATURE DISHES</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#FFC928] tabular-nums">
              {activeDish.indexLabel} / 0{totalDishes}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#F5E7CD]/70">
              {activeDish.categoryKicker}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              data-testid="hero-toggle-platter-overview"
              onClick={() => setIsOverviewMode((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[#FFC928] hover:underline cursor-pointer"
            >
              <Disc className="w-3 h-3" />
              <span>
                {isOverviewMode
                  ? 'Focus Active Dish'
                  : 'View Full 8-Dish Platter'}
              </span>
            </button>
          </div>

          {/* Large Condensed 2-Line Dish Heading */}
          <div ref={titleContainerRef} className="overflow-hidden">
            <h1
              className="font-anton uppercase tracking-[-0.01em] leading-[0.86] text-[clamp(2.65rem,4.9vw,5.15rem)] select-none"
              style={{ textWrap: 'balance' }}
            >
              <span className="hero-title-line block text-[#FFFFFF]">
                {activeDish.titleWhite}
              </span>
              <span className="hero-title-line block text-[#FFC928] mt-0.5">
                {activeDish.titleYellow}
              </span>
            </h1>
          </div>

          {/* Short 2–3 Line Editorial Dish Description */}
          <p
            ref={descRef}
            className="mt-3.5 font-dmsans text-[13px] sm:text-[14px] lg:text-[15px] text-[#F5E7CD]/90 leading-relaxed max-w-[42ch]"
          >
            {activeDish.description}
          </p>

          {/* Minimal 1-Line Editorial Note + Spice Flame Indicator */}
          <div
            ref={metaRef}
            className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5"
          >
            <span className="font-serif-accent italic text-xs sm:text-sm text-[#FFC928]/95">
              {activeDish.flavorProfile.tagline}
            </span>
            <span aria-hidden="true" className="text-[#F5E7CD]/35">
              ·
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-barlow font-bold uppercase tracking-[0.16em] text-[10px] text-[#F5E7CD]/75">
                SPICE:
              </span>
              <div
                className="flex items-center gap-0.5"
                aria-label={`Spice level ${activeDish.spiceFlames} out of 5`}
              >
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <Flame
                    key={lvl}
                    className={`w-3.5 h-3.5 ${
                      lvl <= activeDish.spiceFlames
                        ? 'text-[#FF5520] fill-[#FF5520]'
                        : 'text-[#F5E7CD]/25'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Unified INR Price + ORDER FROM MENU Button (20px gap) + SET YOUR TABLE */}
          <div
            ref={actionsRef}
            className="mt-5 flex flex-wrap items-center gap-3.5"
          >
            <div
              data-testid="hero-price-order-box"
              className="inline-flex items-center gap-5 rounded-xl bg-[#24100B]/88 border border-[#F5E7CD]/28 px-4.5 py-2.5 shadow-[0_14px_34px_rgba(16,6,4,0.45)] backdrop-blur-xs"
            >
              <span
                data-testid="hero-dish-price-inr"
                className="inline-flex items-center justify-center font-anton text-[28px] sm:text-[32px] leading-none text-[#FFFFFF] tabular-nums tracking-wide select-none"
              >
                {formatINR(activeDish.price)}
              </span>

              <button
                type="button"
                data-testid="hero-order-from-menu-btn"
                onClick={handleOrderFromMenu}
                className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-lg bg-[#F5E7CD]/16 hover:bg-[#FFC928] text-[#FFFCF7] hover:text-[#1B0D0B] border border-[#F5E7CD]/22 hover:border-[#FFC928] font-dmsans font-extrabold text-[11px] uppercase tracking-[0.15em] leading-none transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(255,201,40,0.28)] active:scale-95 cursor-pointer whitespace-nowrap"
              >
                {addedFeedback ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>ADDED TO TABLE</span>
                  </span>
                ) : (
                  <span>ORDER FROM MENU</span>
                )}
              </button>
            </div>

            <a
              href="#set-table"
              className="inline-flex items-center justify-center gap-2 px-4.5 py-3.5 rounded-xl border border-[#F5E7CD]/30 text-[#F5E7CD] font-dmsans font-bold text-[11px] uppercase tracking-[0.14em] leading-none hover:border-[#FFC928] hover:text-[#FFC928] hover:bg-[#1B0D0B]/35 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              SET YOUR TABLE
            </a>
          </div>

          {/* Compact 8-Dish Navigation & Progress Controls */}
          <div
            ref={selectorBarRef}
            data-testid="hero-selector-bar"
            className="mt-5 pt-3.5 border-t border-[#F5E7CD]/15 w-full flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className="flex flex-wrap items-center gap-1.5 flex-1"
                role="tablist"
                aria-label="Featured Dishes"
              >
                {HERO_DISHES.map((dish, idx) => {
                  const isSelected = idx === activeHeroIndex;
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      role="tab"
                      data-testid={`dish-tab-${dish.indexLabel}`}
                      aria-selected={isSelected}
                      onClick={() => {
                        setIsOverviewMode(false);
                        setActiveHeroIndex(idx);
                      }}
                      className={`px-2 py-1 rounded font-barlow font-bold uppercase tracking-[0.07em] text-[10px] lg:text-[11px] transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-[#FFC928] text-[#1B0D0B] shadow-sm'
                          : 'bg-[#1B0D0B]/40 text-[#F5E7CD]/80 hover:bg-[#1B0D0B]/65 hover:text-[#FFC928]'
                      }`}
                    >
                      {dish.indexLabel} · {dish.titleWhite} {dish.titleYellow}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={prevHeroDish}
                  aria-label="Previous featured dish"
                  className="w-9 h-9 rounded-full border border-[#F5E7CD]/30 flex items-center justify-center text-[#F5E7CD] hover:bg-[#FFC928] hover:text-[#1B0D0B] hover:border-[#FFC928] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextHeroDish}
                  aria-label="Next featured dish"
                  className="w-9 h-9 rounded-full border border-[#F5E7CD]/30 flex items-center justify-center text-[#F5E7CD] hover:bg-[#FFC928] hover:text-[#1B0D0B] hover:border-[#FFC928] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (7 of 12 cols): Dominant Large Warm-Ivory Circular Platter Extending Toward the Right Edge (Matching Image 4) */}
        <div
          data-testid="hero-right-platter-col"
          className="md:col-span-7 relative flex items-center justify-center md:justify-end"
        >
          <div
            ref={platterWrapperRef}
            data-testid="hero-circular-platter"
            className={`relative w-[320px] h-[320px] sm:w-[430px] sm:h-[430px] md:w-[min(52vw,84vh,650px)] md:h-[min(52vw,84vh,650px)] lg:w-[min(54vw,86vh,700px)] lg:h-[min(54vw,86vh,700px)] shrink-0 will-change-transform ${
              isOverviewMode
                ? 'md:translate-x-0 scale-95'
                : 'md:translate-x-0 lg:-translate-x-2 scale-100'
            }`}
          >
            {/* Outer warm contact shadow */}
            <div
              className="absolute -inset-5 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(20, 7, 5, 0.62) 56%, transparent 74%)',
              }}
            />

            {/* Warm-Ivory Circular Dining Platter Base */}
            <div className="absolute inset-0 rounded-full bg-[#E8D5B5] border-[12px] md:border-[16px] border-[#D9C29C] shadow-2xl overflow-visible">
              {/* Studio lighting gradient across the warm-ivory platter */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 32% 42%, rgba(255,252,245,0.58) 0%, rgba(226,204,168,0.22) 55%, rgba(133,60,32,0.18) 100%)',
                }}
              />

              {/* Concentric turntable rings */}
              <div className="absolute inset-6 md:inset-8 rounded-full border border-[#853C20]/20 pointer-events-none" />
              <div className="absolute inset-16 md:inset-22 rounded-full border border-[#853C20]/15 pointer-events-none" />

              {/* Curved Circular Engraving Text inside Platter */}
              <svg
                ref={platterRingRef}
                viewBox="0 0 500 500"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="platterTextCircle"
                    d="M 250, 250 m -150, 0 a 150,150 0 1,1 300,0 a 150,150 0 1,1 -300,0"
                  />
                </defs>
                <text
                  fill="#6E3B22"
                  fontSize="15"
                  fontWeight="800"
                  letterSpacing="8.5"
                  className="font-barlow uppercase"
                >
                  <textPath href="#platterTextCircle" startOffset="0%">
                    BY THE SEA · FIRE &amp; SMOKE · HANDCRAFTED DIM SUM · THE WOK ·
                  </textPath>
                </text>
              </svg>

              {/* 8 Miniature Food Plates Positioned Around the Circumference (Updated via Direct DOM Refs in GSAP) */}
              {HERO_DISHES.map((dish, idx) => {
                const isCurrentActive = idx === activeHeroIndex;
                const isActive = isCurrentActive && !isOverviewMode;

                const theta = FOCAL_ANGLE + idx * stepAngle + initialAngleRad;
                const x = 50 + radiusPercent * Math.cos(theta);
                const y = 50 + radiusPercent * Math.sin(theta);

                const scale = isOverviewMode
                  ? 0.72
                  : isCurrentActive
                  ? 1.32
                  : 0.52;
                const opacity = isOverviewMode
                  ? 1
                  : isCurrentActive
                  ? 1
                  : 0.08;

                return (
                  <div
                    key={dish.id}
                    ref={(el) => {
                      plateNodesRef.current[idx] = el;
                      if (isCurrentActive) {
                        activeDishPlateRef.current = el;
                      }
                    }}
                    data-testid={
                      isCurrentActive
                        ? 'hero-active-dish-plate'
                        : `hero-platter-plate-${dish.indexLabel}`
                    }
                    data-dish-id={dish.id}
                    onClick={() => {
                      setIsOverviewMode(false);
                      setActiveHeroIndex(idx);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${dish.titleWhite} ${dish.titleYellow}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsOverviewMode(false);
                        setActiveHeroIndex(idx);
                      }
                    }}
                    className="absolute w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-44 lg:h-44 xl:w-48 xl:h-48 rounded-full cursor-pointer select-none group will-change-transform"
                    style={{
                      left: `${x.toFixed(2)}%`,
                      top: `${y.toFixed(2)}%`,
                      transform: `translate(-50%, -50%) scale(${scale.toFixed(3)})`,
                      opacity,
                      zIndex: isCurrentActive ? 30 : 8,
                      pointerEvents:
                        isOverviewMode || isCurrentActive ? 'auto' : 'none',
                    }}
                  >
                    {/* Ornate Chinese Lattice Decorative Border Ring & Soft Aura around Active Dish */}
                    {isActive && (
                      <>
                        <div
                          className="pointer-events-none absolute -inset-5 sm:-inset-7 rounded-full opacity-55 blur-md"
                          style={{
                            background: `radial-gradient(circle, ${dish.ringColor} 45%, transparent 72%)`,
                          }}
                        />
                        <svg
                          viewBox="0 0 220 220"
                          className="pointer-events-none absolute -inset-3.5 sm:-inset-4 w-[calc(100%+28px)] sm:w-[calc(100%+32px)] h-[calc(100%+28px)] sm:h-[calc(100%+32px)]"
                          style={{ color: dish.ringColor }}
                          aria-hidden="true"
                        >
                          <circle
                            cx="110"
                            cy="110"
                            r="104"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.5"
                          />
                          <circle
                            cx="110"
                            cy="110"
                            r="97"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="6"
                            strokeDasharray="10 6"
                          />
                          <circle
                            cx="110"
                            cy="110"
                            r="91"
                            fill="none"
                            stroke="#FFC928"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </>
                    )}

                    {/* Realistic Elevation Contact Shadow */}
                    <div
                      className={`absolute inset-1 rounded-full transition-shadow duration-500 ${
                        isActive
                          ? 'shadow-[0_24px_48px_rgba(20,7,5,0.62)]'
                          : 'shadow-[0_12px_24px_rgba(20,7,5,0.35)] ring-2 ring-[#DFC9A3]'
                      }`}
                    />

                    {/* Circular Cutout Top-Down Food Photograph */}
                    <div className="relative w-full h-full rounded-full overflow-hidden bg-[#F5E7CD] border-4 border-[#FFFCF7]">
                      <ResilientImage
                        src={dish.image}
                        alt={`${dish.titleWhite} ${dish.titleYellow}`}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* REALISTIC HIGH-RESOLUTION TRANSPARENT INGREDIENT CUTOUTS & REFINED COMPACT LABELS */}
            {!isOverviewMode && (
              <div
                data-testid="hero-ingredient-cutouts"
                className="hidden sm:block pointer-events-none absolute inset-0 z-30"
              >
                {activeDish.ingredients.map((ing, idx) => (
                  <div
                    key={`${activeDish.id}-cutout-${idx}`}
                    ref={(el) => {
                      ingredientNodesRef.current[idx] = el;
                    }}
                    style={{
                      top: ing.desktopPos.top,
                      left: ing.desktopPos.left,
                    }}
                    className="absolute -translate-y-1/2 flex items-center gap-2.5 select-none will-change-transform"
                  >
                    <div
                      className="relative w-12 h-12 md:w-15 md:h-15 lg:w-17 lg:h-17 shrink-0 flex items-center justify-center"
                      style={{
                        transform: `rotate(${ing.rotationDeg || 0}deg)`,
                      }}
                    >
                      <img
                        src={ing.cutoutImage}
                        alt={ing.name}
                        loading="eager"
                        decoding="async"
                        style={{
                          WebkitMaskImage:
                            'radial-gradient(circle, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 86%)',
                          maskImage:
                            'radial-gradient(circle, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 86%)',
                          filter: 'brightness(1.06) contrast(1.08)',
                        }}
                        className="w-full h-full object-contain mix-blend-multiply drop-shadow-[0_10px_14px_rgba(35,14,8,0.32)]"
                      />
                    </div>

                    <div className="px-2.5 py-1 rounded-md bg-[#331B12]/92 border border-[#853C20]/40 shadow-[0_8px_18px_rgba(20,7,5,0.28)] backdrop-blur-xs text-left">
                      <span className="block font-dmsans font-bold text-[10px] lg:text-[11px] text-[#FFFCF7] leading-tight whitespace-nowrap">
                        {ing.name}
                      </span>
                      <span className="block font-barlow font-bold uppercase tracking-[0.13em] text-[8px] text-[#E6C280]/85 leading-tight whitespace-nowrap mt-0.5">
                        {ing.detail}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Realistic Ingredient Cutouts Strip */}
        <div className="sm:hidden grid grid-cols-5 gap-1.5 w-full z-20 pt-1">
          {activeDish.ingredients.map((ing, idx) => (
            <div
              key={idx}
              className="bg-[#E8D5B5] text-[#211A17] p-1.5 rounded-lg border border-[#D9C29C] flex flex-col items-center text-center gap-1 shadow-sm"
            >
              <img
                src={ing.cutoutImage}
                alt={ing.name}
                decoding="async"
                className="w-10 h-10 object-contain mix-blend-multiply drop-shadow-sm"
              />
              <span className="px-1 py-0.5 rounded bg-[#331B12] font-dmsans font-bold text-[8px] text-[#FFFCF7] leading-tight truncate max-w-full">
                {ing.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
