import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_PANELS } from '../data/wokData';

gsap.registerPlugin(ScrollTrigger);

export const DiningGallery: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(GALLERY_PANELS[1].id);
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
        '.gallery-heading-reveal',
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

      gsap.fromTo(
        '.gallery-panel-item',
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.gallery-panels-wrap',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="dining-gallery"
      ref={sectionRef}
      className="relative bg-[#FAF6EE] py-16 lg:py-24 px-4 sm:px-8 lg:px-14 text-[#1B0D0B] overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px]">
        {/* Centered Header */}
        <div className="text-center mb-10 lg:mb-12">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#A50036] block mb-2">
            FOOD &amp; DRINKS
          </span>
          <div className="overflow-hidden">
            <h2 className="gallery-heading-reveal font-display-condensed text-5xl sm:text-6xl lg:text-[72px] font-extrabold uppercase tracking-tight leading-[0.88] text-[#65051F]">
              DINING AT THE WOK
            </h2>
          </div>
        </div>

        {/* 6-Panel Horizontal Expandable Accordion Gallery */}
        <div className="gallery-panels-wrap flex flex-col lg:flex-row gap-3.5 h-[560px] sm:h-[520px] lg:h-[470px]">
          {GALLERY_PANELS.map((panel, index) => {
            const isExpanded = activeId === panel.id;
            return (
              <div
                key={panel.id}
                onMouseEnter={() => setActiveId(panel.id)}
                onClick={() => setActiveId(panel.id)}
                className={`gallery-panel-item group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 ease-out border border-[#1B0D0B]/15 shadow-xl ${
                  isExpanded ? 'flex-[3.4]' : 'flex-[1] hover:flex-[1.25]'
                }`}
              >
                <img
                  src={panel.image}
                  alt={panel.title}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isExpanded
                      ? 'bg-gradient-to-t from-[#1B0D0B]/90 via-[#1B0D0B]/25 to-transparent'
                      : 'bg-[#1B0D0B]/55 group-hover:bg-[#1B0D0B]/40'
                  }`}
                />

                {/* Top Number Tag */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded bg-[#1B0D0B]/75 text-[#FFC928] font-display-condensed text-xs font-extrabold tracking-widest">
                    0{index + 1}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded bg-[#A50036] text-white text-[10px] font-extrabold uppercase tracking-[0.18em] transition-opacity duration-300 ${
                      isExpanded ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {panel.subtitle}
                  </span>
                </div>

                {/* Bottom Caption */}
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-display-condensed text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-white drop-shadow">
                    {panel.title}
                  </h3>
                  {isExpanded && (
                    <p className="mt-1.5 text-xs sm:text-sm text-[#F5E7CD]/90 max-w-md leading-relaxed">
                      {panel.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
