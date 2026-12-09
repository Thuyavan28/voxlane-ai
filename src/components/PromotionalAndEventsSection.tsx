import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, ArrowRight, Flame } from 'lucide-react';
import { EVENT_MOODS, PROMO_BANNERS } from '../data/wokData';
import { formatINR } from '../utils/wokLogic';

gsap.registerPlugin(ScrollTrigger);

export const PromotionalAndEventsSection: React.FC = () => {
  const [activePromoIdx, setActivePromoIdx] = useState<number>(0);
  const activePromo = PROMO_BANNERS[activePromoIdx] || PROMO_BANNERS[0];
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.promo-banner-reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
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
        '.mood-card-reveal',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.mood-cards-grid',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const scrollToBook = () => {
    const el = document.getElementById('book-table');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="events"
      ref={sectionRef}
      className="relative bg-[#A50036] text-[#FFFCF7] overflow-hidden"
    >
      {/* PART 1: 4 Cycling Promotional Banners */}
      <div className="py-16 lg:py-24 px-4 sm:px-8 lg:px-14 border-b border-white/15">
        <div className="mx-auto max-w-[1360px]">
          {/* Promo Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#FFC928] block">
                LIMITED TIME · CHEF&apos;S SHOWCASE
              </span>
              <h2 className="font-display-condensed text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
                HOUSE SPECIALS &amp; NIGHTS
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROMO_BANNERS.map((banner, idx) => (
                <button
                  key={banner.id}
                  type="button"
                  data-testid={`promo-tab-${idx}`}
                  onClick={() => setActivePromoIdx(idx)}
                  className={`px-4 py-2 rounded-full font-display-condensed text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    idx === activePromoIdx
                      ? 'bg-[#FFC928] text-[#1B0D0B] shadow-lg scale-105'
                      : 'bg-[#65051F] text-white/85 hover:bg-[#520318] border border-white/15'
                  }`}
                >
                  0{idx + 1} · {banner.mainTitle}
                </button>
              ))}
            </div>
          </div>

          {/* Active Promotional Poster Card */}
          <div
            className={`promo-banner-reveal relative rounded-3xl overflow-hidden border-2 border-[#FFC928]/60 shadow-[0_30px_80px_rgba(0,0,0,0.55)] grid grid-cols-1 lg:grid-cols-12 min-h-[420px] bg-gradient-to-br ${activePromo.bgGradient}`}
          >
            {/* Left Editorial Typography (7 cols) */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-14 flex flex-col justify-between relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFC928] text-[#1B0D0B] text-[10px] font-extrabold uppercase tracking-[0.22em] mb-4">
                  <Flame className="w-3.5 h-3.5 fill-[#1B0D0B]" />
                  <span>{activePromo.schedule}</span>
                </div>

                <p className="font-serif-accent italic text-3xl sm:text-4xl text-[#FFC928] leading-none">
                  {activePromo.scriptKicker}
                </p>

                <h3 className="mt-1 font-display-anton text-6xl sm:text-7xl lg:text-[92px] uppercase tracking-tight leading-[0.86] text-white">
                  {activePromo.mainTitle}
                </h3>

                <p className="mt-2 font-display-condensed text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[#FFC928]">
                  {activePromo.subTitle}
                </p>

                <p className="mt-3 text-sm sm:text-base text-[#F5E7CD]/90 max-w-lg leading-relaxed">
                  {activePromo.description}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <div className="px-4 py-2 rounded-xl bg-black/35 border border-[#FFC928]/40">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F5E7CD]/75 block">
                    SPECIAL TABLE OFFER
                  </span>
                  <span className="font-display-anton text-2xl text-[#FFC928]">
                    {formatINR(activePromo.priceINR)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={scrollToBook}
                  className="px-6 py-3.5 rounded-xl bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-base font-extrabold uppercase tracking-[0.16em] flex items-center gap-2 shadow-xl transition-transform hover:scale-105 cursor-pointer"
                >
                  <span>RESERVE THIS TABLE</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Food Photography with Floating Price Seal (5 cols) */}
            <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-full overflow-hidden flex items-center justify-center p-6">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full p-2 bg-[#FFC928] shadow-[0_25px_60px_rgba(0,0,0,0.65)]">
                <img
                  src={activePromo.image}
                  alt={activePromo.mainTitle}
                  className="w-full h-full object-cover rounded-full"
                />
                <div className="absolute -top-3 -right-3 w-20 h-20 rounded-full bg-[#1B0D0B] border-2 border-[#FFC928] flex flex-col items-center justify-center text-center shadow-xl rotate-12">
                  <span className="text-[8px] font-extrabold uppercase tracking-widest text-[#FFC928]">
                    SPECIAL
                  </span>
                  <span className="font-display-anton text-sm text-white px-1">
                    {formatINR(activePromo.priceINR)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: "EVERY NIGHT HAS A MOOD." Crimson Editorial Grid */}
      <div className="py-16 lg:py-24 px-4 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-[1360px]">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-[#FFC928] text-[11px] font-extrabold uppercase tracking-[0.28em] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>WEEKLY RITUALS &amp; GATHERINGS</span>
            </div>
            <h2 className="font-display-condensed text-5xl sm:text-6xl lg:text-[78px] font-extrabold uppercase tracking-tight leading-[0.88] text-white">
              EVERY NIGHT HAS A <span className="text-[#FFC928]">MOOD.</span>
            </h2>
          </div>

          <div className="mood-cards-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {EVENT_MOODS.map((event) => (
              <div
                key={event.id}
                onClick={scrollToBook}
                className="mood-card-reveal group relative rounded-2xl overflow-hidden bg-[#65051F] border border-white/15 shadow-xl cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FFC928]"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#65051F] via-[#65051F]/30 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded bg-[#1B0D0B]/85 text-[#FFC928] text-[10px] font-extrabold uppercase tracking-[0.18em]">
                    {event.schedule}
                  </span>
                  <span className="absolute bottom-3 right-3.5 px-2.5 py-1 rounded bg-[#A50036]/90 text-[#FFC928] font-display-condensed text-xs font-extrabold uppercase tracking-wider">
                    {event.highlight}
                  </span>
                </div>

                <div className="p-5">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#FFC928] block">
                    {event.moodTag}
                  </span>
                  <h3 className="mt-0.5 font-display-condensed text-2xl font-extrabold uppercase tracking-wide text-white">
                    {event.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#F5E7CD]/80 leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
