import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { EVENT_MOODS } from '../data/wokData';
import { CinematicPromoBanner } from './CinematicPromoBanner';


gsap.registerPlugin(ScrollTrigger);

export const PromotionalAndEventsSection: React.FC = () => {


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
          <CinematicPromoBanner />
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
