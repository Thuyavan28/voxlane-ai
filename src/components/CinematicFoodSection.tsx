import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Plus } from 'lucide-react';
import {
  FEATURED_SHOWCASE_CARDS,
  GENERATED_IMAGES,
  TABLE_MENU_DISHES,
} from '../data/wokData';
import { useWokStore } from '../store/useWokStore';
import { formatINR } from '../utils/wokLogic';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

export const CinematicFoodSection: React.FC = () => {
  const { addDishToTable } = useWokStore();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoParallaxWrapRef = useRef<HTMLDivElement>(null);

  // Pause kitchen video when section leaves viewport & resume smoothly after 120ms settle on entry
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    let playTimer: number | null = null;
    let isInView = false;

    const tryPlay = () => {
      if (!isInView) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };

    const schedulePlay = () => {
      if (playTimer) window.clearTimeout(playTimer);
      playTimer = window.setTimeout(tryPlay, 160);
    };

    const handlePassiveScroll = () => {
      if (isInView && video.paused) {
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
            video.pause();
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

  // GSAP ScrollTrigger: subtle video parallax + staggered masked heading lines + overlapping card reveals
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (videoParallaxWrapRef.current) {
        gsap.fromTo(
          videoParallaxWrapRef.current,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      gsap.fromTo(
        '.kitchen-headline-line',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.1,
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
        '.kitchen-meta-reveal',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          delay: 0.16,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.kitchen-showcase-card',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.kitchen-cards-grid',
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const handleQuickAddCombo = (
    cardId: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const map: Record<string, string> = {
      'feat-1': 'truffle-xlb',
      'feat-2': 'cantonese-roast-duck',
      'feat-3': 'kung-pao-prawns',
      'feat-4': 'dan-dan-noodles',
    };
    const dishId = map[cardId] || 'truffle-xlb';
    const dish =
      TABLE_MENU_DISHES.find((d) => d.id === dishId) || TABLE_MENU_DISHES[0];

    const rect = e.currentTarget.getBoundingClientRect();
    addDishToTable(dish, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <section
      id="wok-showcase"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] py-12 lg:py-16 px-4 sm:px-8 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Full-Width Rounded Cinematic Kitchen Video Banner */}
        <div className="relative rounded-[26px] sm:rounded-[34px] overflow-hidden bg-[#120705] shadow-[0_32px_80px_rgba(27,13,11,0.28)] min-h-[460px] lg:min-h-[540px] flex flex-col justify-end">
          {/* Parallax Real Wok Cooking Video Layer */}
          <div
            ref={videoParallaxWrapRef}
            className="absolute -inset-y-8 inset-x-0 will-change-transform"
          >
            <video
              ref={videoRef}
              data-testid="kitchen-cooking-video"
              src="/assets/videos/kitchen_wok_cooking.mp4"
              poster={GENERATED_IMAGES.wokFireBanner}
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Controlled Dark Cinematic Readability Scrim (keeps video vibrant while ensuring razor-sharp typography) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(16,6,4,0.88) 0%, rgba(18,7,5,0.62) 44%, rgba(18,7,5,0.24) 78%, rgba(18,7,5,0.48) 100%), linear-gradient(180deg, rgba(16,6,4,0.3) 0%, transparent 38%, rgba(14,5,4,0.88) 100%)',
            }}
          />

          {/* Content Overlay */}
          <div className="relative z-10 px-6 sm:px-10 lg:px-14 pt-12 pb-36 lg:pb-44 max-w-2xl">
            <div className="kitchen-meta-reveal inline-flex items-center gap-2.5 text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#F5E7CD]/85 mb-3">
              <span className="w-7 h-[1.5px] bg-[#FFC928]" />
              <span>THE KITCHEN</span>
            </div>

            <h2 className="font-anton uppercase tracking-[-0.01em] leading-[0.89] text-4xl sm:text-5xl lg:text-[62px] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
              <span className="block overflow-hidden">
                <span className="kitchen-headline-line block">
                  CLEAN FLAVOURS,
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="kitchen-headline-line block">FIERCE FIRE,</span>
              </span>
              <span className="block overflow-hidden">
                <span className="kitchen-headline-line block">
                  <span className="text-[#FFC928]">HONEST</span> INGREDIENTS.
                </span>
              </span>
            </h2>

            <p className="kitchen-meta-reveal mt-4 font-dmsans text-sm sm:text-[15px] text-[#F5E7CD]/90 max-w-md leading-relaxed">
              No clutter, no shortcuts. A seasoned carbon-steel wok, a roaring
              900°F flame, and honest ingredients — filmed live on our line.
            </p>

            <div className="kitchen-meta-reveal mt-6 flex flex-wrap items-center gap-4">
              <a
                href="#menu-book"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1B0D0B]/75 hover:bg-[#FFC928] text-[#FFFCF7] hover:text-[#1B0D0B] border border-[#F5E7CD]/35 hover:border-[#FFC928] font-dmsans font-extrabold text-[11px] uppercase tracking-[0.16em] backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 shadow-lg"
              >
                <span>SEE THE MENU</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <span className="text-[10px] font-barlow font-bold uppercase tracking-[0.22em] text-[#FFC928]/85">
                01 · FULL FLAME · LIVE FROM THE LINE
              </span>
            </div>
          </div>
        </div>

        {/* Overlapping 4 Signature Feast Cards Straddling the Video Bottom Edge */}
        <div className="kitchen-cards-grid relative z-20 -mt-28 lg:-mt-32 px-2 sm:px-5 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {FEATURED_SHOWCASE_CARDS.map((card) => (
            <article
              key={card.id}
              className="kitchen-showcase-card group rounded-2xl bg-[#FFFCF7] border border-[#E6D9CB] shadow-[0_20px_48px_rgba(27,13,11,0.16)] overflow-hidden flex flex-col transition-transform duration-300 hover:-translate-y-1.5"
            >
              {/* Card Image Header */}
              <div className="relative h-44 sm:h-48 overflow-hidden bg-[#1B0D0B]">
                <ResilientImage
                  src={card.image}
                  alt={card.name}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                {/* Top-Left Golden Badge */}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FFC928] text-[#1B0D0B] font-barlow font-extrabold text-[10px] uppercase tracking-[0.16em] shadow-md">
                  {card.badge}
                </span>

                {/* Bottom-Left Category + Bottom-Right Rating */}
                <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2">
                  <span className="font-barlow font-bold text-[10px] uppercase tracking-[0.18em] text-[#F5E7CD]">
                    {card.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFFCF7]/95 text-[#1B0D0B] font-dmsans font-bold text-[10px] shadow-xs">
                    {card.ratingLabel}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display-condensed text-lg font-extrabold uppercase tracking-wide text-[#A50036] leading-tight">
                    {card.name}
                  </h3>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#853C20]">
                    {card.dietary}
                  </p>
                  <p className="mt-1.5 font-dmsans text-xs text-[#6B5A50] leading-snug line-clamp-2">
                    {card.description}
                  </p>
                </div>

                <div className="mt-3.5 pt-3 border-t border-[#E6D9CB] flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-anton text-xl text-[#1B0D0B] tabular-nums">
                      {formatINR(card.price)}
                    </span>
                    <span className="text-[11px] text-[#9A8A80] line-through tabular-nums">
                      {formatINR(card.originalPrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAddCombo(card.id, e)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#A50036] hover:bg-[#1B0D0B] text-white font-barlow font-extrabold text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>ADD</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
