import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, MoveHorizontal } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/wokData';

gsap.registerPlugin(ScrollTrigger);

const TOP_TRACK_ITEMS = [
  'WOK HEAT',
  'HAND-FOLDED',
  'BAMBOO STEAM',
  '900°F FLAME',
];

const BOTTOM_TRACK_ITEMS = [
  'TWO STATIONS',
  'ONE KITCHEN',
  'FIRE & STEAM',
  'LIVE FROM THE LINE',
];

export const FireAndSteamSection: React.FC = () => {
  const [splitPercent, setSplitPercent] = useState<number>(48);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fireClipLayerRef = useRef<HTMLDivElement>(null);
  const sliderHandleRef = useRef<HTMLDivElement>(null);
  const fireVideoRef = useRef<HTMLVideoElement>(null);
  const steamVideoRef = useRef<HTMLVideoElement>(null);
  const introSweepRef = useRef<gsap.core.Timeline | null>(null);
  const userInteractedRef = useRef<boolean>(false);
  const currentSplitRef = useRef<number>(48);

  // Direct DOM updater for split-screen clip-path & slider handle — zero React re-renders during scroll or drag
  const applySplitToDOM = useCallback((pct: number) => {
    const clamped = Math.max(10, Math.min(90, pct));
    currentSplitRef.current = clamped;
    if (fireClipLayerRef.current) {
      fireClipLayerRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
    }
    if (sliderHandleRef.current) {
      sliderHandleRef.current.style.left = `${clamped.toFixed(2)}%`;
      sliderHandleRef.current.setAttribute(
        'aria-valuenow',
        `${Math.round(clamped)}`
      );
    }
  }, []);

  const updateSplitFromClientX = useCallback(
    (clientX: number, commitState = false) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const rawPct = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(10, Math.min(90, rawPct));
      applySplitToDOM(clamped);
      if (commitState) {
        setSplitPercent(clamped);
      }
    },
    [applySplitToDOM]
  );

  const cancelIntroSweep = useCallback(() => {
    userInteractedRef.current = true;
    if (introSweepRef.current) {
      introSweepRef.current.kill();
      introSweepRef.current = null;
    }
  }, []);

  // Synchronized IntersectionObserver play/pause for both Fire & Steam videos (defers decoder startup while actively flying past during fast scroll)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let playTimer: number | null = null;
    let isInView = false;

    const playBoth = () => {
      if (!isInView) return;
      [fireVideoRef.current, steamVideoRef.current].forEach((vid) => {
        if (!vid) return;
        const p = vid.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      });
    };

    const pauseBoth = () => {
      [fireVideoRef.current, steamVideoRef.current].forEach((vid) => {
        if (vid) vid.pause();
      });
    };

    const schedulePlay = () => {
      if (playTimer) window.clearTimeout(playTimer);
      playTimer = window.setTimeout(playBoth, 160);
    };

    const handlePassiveScroll = () => {
      const firePaused = !fireVideoRef.current || fireVideoRef.current.paused;
      if (isInView && firePaused) {
        schedulePlay();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInView = entry.isIntersecting;
          if (playTimer) {
            window.clearTimeout(playTimer);
            playTimer = null;
          }
          if (entry.isIntersecting) {
            schedulePlay();
          } else {
            pauseBoth();
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);
    window.addEventListener('scroll', handlePassiveScroll, { passive: true });

    return () => {
      if (playTimer) window.clearTimeout(playTimer);
      window.removeEventListener('scroll', handlePassiveScroll);
      observer.disconnect();
    };
  }, []);

  // Scroll-triggered reveals and intro slider sweep; typography loops independently in CSS.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Staggered headline reveal
      gsap.fromTo(
        '.fs-headline-line',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 76%',
            once: true,
          },
        }
      );

      // FIRE enters from left; STEAM enters from right
      gsap.fromTo(
        '.fs-fire-label',
        { x: -48, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 72%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.fs-steam-label',
        { x: 48, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 72%',
            once: true,
          },
        }
      );

      // Zero-re-render introductory slider sweep on first viewport entry (50 -> 30 -> 48)
      const sweepProxy = { val: 50 };
      ScrollTrigger.create({
        trigger: section,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          if (userInteractedRef.current) return;
          const tl = gsap.timeline();
          tl.to(sweepProxy, {
            val: 30,
            duration: 0.75,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (!userInteractedRef.current) applySplitToDOM(sweepProxy.val);
            },
          }).to(sweepProxy, {
            val: 48,
            duration: 0.85,
            ease: 'power3.out',
            onUpdate: () => {
              if (!userInteractedRef.current) applySplitToDOM(sweepProxy.val);
            },
          });
          introSweepRef.current = tl;
        },
      });
    }, section);

    return () => {
      if (introSweepRef.current) {
        introSweepRef.current.kill();
        introSweepRef.current = null;
      }
      ctx.revert();
    };
  }, [applySplitToDOM]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    cancelIntroSweep();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX, false);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setSplitPercent(currentSplitRef.current);
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      cancelIntroSweep();
      const next = Math.max(10, currentSplitRef.current - 4);
      applySplitToDOM(next);
      setSplitPercent(next);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      cancelIntroSweep();
      const next = Math.min(90, currentSplitRef.current + 4);
      applySplitToDOM(next);
      setSplitPercent(next);
    }
  };

  const scrollToSection = (selector: string) => {
    const target = document.querySelector(selector);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="fire-steam"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] py-10 lg:py-14 overflow-hidden select-none"
    >
      {/* Anchor alias #kitchen */}
      <div id="kitchen" className="absolute -top-12" />

      {/* Top Counter-Scrolling Large Display Typography Track */}
      <div
        aria-hidden="true"
        className="pointer-events-none overflow-hidden mb-[-18px] lg:mb-[-24px] relative z-0"
      >
        <div
          data-testid="fire-steam-top-marquee"
          className="fire-steam-marquee whitespace-nowrap font-anton uppercase text-[56px] sm:text-[78px] lg:text-[98px] leading-none tracking-tight text-[#E34212] opacity-90"
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="fire-steam-marquee-group">
              {TOP_TRACK_ITEMS.map((phrase) => (
                <span key={phrase} className="inline-flex shrink-0 items-center gap-8">
                  <span>{phrase}</span>
                  <span className="text-[#FFC928] text-4xl">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Rounded Split-Screen Dual Video Comparison Stage */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-10">
        <div
          ref={containerRef}
          data-testid="fire-steam-comparison"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-[460px] sm:h-[540px] lg:h-[620px] rounded-[24px] sm:rounded-[30px] overflow-hidden bg-[#0E0605] shadow-[0_32px_90px_rgba(27,13,11,0.34)] border border-[#1B0D0B]/15 cursor-ew-resize touch-pan-y"
        >
          {/* RIGHT LAYER (Base): STEAM — Bamboo Steamers & Rising Steam Video */}
          <div className="absolute inset-0">
            <video
              ref={steamVideoRef}
              data-testid="steam-station-video"
              src="/assets/videos/station_steam_dimsum.mp4"
              poster={GENERATED_IMAGES.menuRoastDuckWindow}
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-center"
            />

            {/* Soft Atmospheric Steam Readability Gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(12,8,7,0.52) 0%, rgba(16,12,11,0.18) 38%, rgba(12,8,7,0.74) 100%)',
              }}
            />
          </div>

          {/* LEFT LAYER (Clipped): FIRE — Roaring Wok Flames & High-Heat Cooking Video */}
          <div
            ref={fireClipLayerRef}
            className="absolute inset-0 overflow-hidden"
            style={{
              clipPath: `inset(0 ${(100 - splitPercent).toFixed(2)}% 0 0)`,
            }}
          >
            <video
              ref={fireVideoRef}
              data-testid="fire-station-video"
              src="/assets/videos/station_fire_wok.mp4"
              poster={GENERATED_IMAGES.wokFireBanner}
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-center"
            />

            {/* Subtle Warm Flame Readability Gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,6,4,0.52) 0%, rgba(20,7,5,0.16) 40%, rgba(16,6,4,0.78) 100%)',
              }}
            />
          </div>

          {/* CENTER TOP OVERLAY: "TWO STATIONS. ONE KITCHEN." + BOOK A RESERVATION */}
          <div className="pointer-events-none absolute top-6 sm:top-8 inset-x-0 z-20 flex flex-col items-center text-center px-4">
            <h2 className="font-anton uppercase tracking-[-0.01em] leading-[0.88] text-3xl sm:text-5xl lg:text-[54px] drop-shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
              <span className="block overflow-hidden">
                <span className="fs-headline-line block text-white">
                  TWO STATIONS.
                </span>
              </span>
              <span className="block overflow-hidden mt-0.5">
                <span className="fs-headline-line block text-[#FFC928]">
                  ONE KITCHEN.
                </span>
              </span>
            </h2>

            <p className="mt-2 font-dmsans text-xs sm:text-sm text-[#FFFCF7]/90 font-medium drop-shadow">
              Watch both stations fire up from your table.
            </p>

            <button
              type="button"
              onClick={() => scrollToSection('#book-table')}
              className="pointer-events-auto mt-3.5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFC928] hover:bg-[#FFFCF7] text-[#1B0D0B] font-dmsans font-extrabold text-[11px] uppercase tracking-[0.15em] shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <span>BOOK A RESERVATION</span>
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* TOP-RIGHT OVERLAY: TONIGHT · 7 PM TO 11 PM + EXPLORE THE SPACE */}
          <div className="hidden sm:flex flex-col items-end text-right absolute top-6 right-7 z-20">
            <span className="text-[10px] font-barlow font-bold uppercase tracking-[0.22em] text-[#F5E7CD]/85">
              TONIGHT · 7 PM TO 11 PM
            </span>
            <span className="mt-0.5 font-dmsans font-bold text-xs text-white drop-shadow">
              Pick your seat in 3D
            </span>
            <button
              type="button"
              onClick={() => scrollToSection('#set-table')}
              className="mt-2.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFCF7] hover:bg-[#FFC928] text-[#1B0D0B] font-dmsans font-extrabold text-[10px] uppercase tracking-[0.15em] shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <span>EXPLORE THE SPACE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* BOTTOM-LEFT LABEL: 02 / FIRE */}
          <div className="fs-fire-label pointer-events-none absolute bottom-14 left-6 sm:bottom-20 sm:left-9 z-20 text-left">
            <span className="block font-barlow font-extrabold text-xs sm:text-sm tracking-[0.22em] text-[#FFC928]">
              02
            </span>
            <span className="block font-anton italic uppercase text-4xl sm:text-6xl lg:text-[68px] leading-[0.86] text-[#FF6B1A] drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)]">
              FIRE
            </span>
            <span className="mt-1 block font-barlow font-bold uppercase tracking-[0.22em] text-[10px] sm:text-[11px] text-[#F5E7CD]/90">
              WOK HEI AT 900°F
            </span>
          </div>

          {/* BOTTOM-RIGHT LABEL: 01 / STEAM */}
          <div className="fs-steam-label pointer-events-none absolute bottom-14 right-6 sm:bottom-20 sm:right-9 z-20 text-right">
            <span className="block font-barlow font-extrabold text-xs sm:text-sm tracking-[0.22em] text-[#FFC928]">
              01
            </span>
            <span className="block font-anton italic uppercase text-4xl sm:text-6xl lg:text-[68px] leading-[0.86] text-[#FFFFFF] drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)]">
              STEAM
            </span>
            <span className="mt-1 block font-barlow font-bold uppercase tracking-[0.22em] text-[10px] sm:text-[11px] text-[#F5E7CD]/90">
              BAMBOO, SLOW &amp; SOFT
            </span>
          </div>

          {/* CENTRAL INTERACTIVE COMPARISON DIVIDER LINE + GOLDEN-GLOW DRAG HANDLE */}
          <div
            ref={sliderHandleRef}
            role="slider"
            tabIndex={0}
            aria-label="Compare Fire and Steam kitchen stations"
            aria-valuemin={10}
            aria-valuemax={90}
            aria-valuenow={Math.round(splitPercent)}
            data-testid="fire-steam-slider-handle"
            onKeyDown={handleSliderKeyDown}
            style={{ left: `${splitPercent.toFixed(2)}%` }}
            className="absolute top-0 bottom-0 -translate-x-1/2 z-30 flex flex-col items-center justify-center focus:outline-none group"
          >
            {/* Thin glowing vertical seam */}
            <div
              className={`w-[2px] h-full transition-colors duration-200 ${
                isDragging
                  ? 'bg-[#FFC928] shadow-[0_0_16px_rgba(255,201,40,0.85)]'
                  : 'bg-white/85 group-hover:bg-[#FFC928]'
              }`}
            />

            {/* Tactile Circular Drag Handle */}
            <div
              className={`absolute top-1/2 -translate-y-1/2 w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#FFFCF7] text-[#1B0D0B] border-2 flex items-center justify-center transition-all duration-200 ${
                isDragging
                  ? 'scale-110 border-[#FFC928] shadow-[0_0_32px_rgba(255,201,40,0.75)]'
                  : 'border-white/90 shadow-[0_10px_28px_rgba(0,0,0,0.5)] group-hover:scale-108 group-hover:border-[#FFC928] group-hover:shadow-[0_0_24px_rgba(255,201,40,0.55)]'
              }`}
            >
              <MoveHorizontal className="w-5 h-5 stroke-[2.2]" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Counter-Scrolling Outlined Typography Track */}
      <div
        aria-hidden="true"
        className="pointer-events-none overflow-hidden mt-[-14px] lg:mt-[-20px] relative z-0"
      >
        <div
          data-testid="fire-steam-bottom-marquee"
          className="fire-steam-marquee fire-steam-marquee-reverse whitespace-nowrap font-anton uppercase text-[52px] sm:text-[72px] lg:text-[90px] leading-none tracking-tight text-transparent"
          style={{
            WebkitTextStroke: '1.5px rgba(165, 0, 54, 0.45)',
          }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="fire-steam-marquee-group">
              {BOTTOM_TRACK_ITEMS.map((phrase) => (
                <span key={phrase} className="inline-flex shrink-0 items-center gap-8">
                  <span>{phrase}</span>
                  <span
                    className="text-[#FFC928] text-3xl"
                    style={{ WebkitTextStroke: '0px' }}
                  >
                    ◆
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
