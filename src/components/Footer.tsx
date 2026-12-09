import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Mail, Phone, User } from 'lucide-react';
import { MarqueeStrip } from './MarqueeStrip';

gsap.registerPlugin(ScrollTrigger);

export const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement | null>(null);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer-reveal-line',
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: footerEl,
            start: 'top 88%',
          },
        }
      );

      gsap.fromTo(
        '.footer-col-reveal',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: footerEl,
            start: 'top 84%',
          },
        }
      );
    }, footerEl);

    return () => ctx.revert();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#FAF6EE] pt-4 pb-0 text-[#FFFCF7] overflow-hidden"
    >
      {/* Compact Rounded Crimson-Burgundy Card Container */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12 pb-6">
        <div
          data-testid="crimson-footer-card"
          className="relative rounded-[20px] sm:rounded-[24px] bg-[#A50036] px-6 sm:px-10 lg:px-12 py-8 sm:py-10 shadow-[0_24px_60px_rgba(121,13,36,0.28)] overflow-hidden"
        >
          {/* Subtle top-left and top-right decorative corner studs */}
          <span
            aria-hidden="true"
            className="absolute top-3.5 left-3.5 w-1.5 h-1.5 rounded-full bg-white/35"
          />
          <span
            aria-hidden="true"
            className="absolute top-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-white/35"
          />

          {/* TOP ROW: "Let's / Raise a Glass Together." on Left + THE WOK Logo Lockup with EST. 2006 on Upper-Right */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-white/15">
            <div>
              <div className="overflow-hidden">
                <h2 className="footer-reveal-line font-display-archivo text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight leading-[0.94] text-white">
                  Let&apos;s
                </h2>
              </div>
              <div className="overflow-hidden mt-0.5">
                <p className="footer-reveal-line font-display-archivo text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight leading-[0.94] text-white">
                  Raise a <span className="text-[#FFC928]">Glass Together.</span>
                </p>
              </div>
            </div>

            {/* Upper-Right THE WOK / EST. 2006 Brand Emblem */}
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="self-start sm:self-auto group flex flex-col items-start sm:items-end text-left sm:text-right cursor-pointer"
            >
              <span className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-white/90 block leading-none">
                THE
              </span>
              <div className="inline-flex items-center font-display-archivo text-3xl sm:text-4xl font-black tracking-tight text-white leading-none -mt-0.5">
                <span>W</span>
                <span className="relative inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 mx-0.5">
                  <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
                    <line
                      x1="6"
                      y1="8"
                      x2="30"
                      y2="3"
                      stroke="#FFC928"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="6"
                      y1="12"
                      x2="31"
                      y2="7"
                      stroke="#FFFCF7"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="18"
                      cy="21"
                      r="10"
                      fill="#FF5520"
                      stroke="#FFC928"
                      strokeWidth="2"
                    />
                    <path
                      d="M14 22 C15 16, 19 14, 21 20 C22 17, 24 19, 22 24 C19 27, 14 26, 14 22 Z"
                      fill="#FFC928"
                    />
                  </svg>
                </span>
                <span>K</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[8px] font-extrabold uppercase tracking-[0.24em] text-white/80">
                  BAR &amp; KITCHEN
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#FFC928] text-[#1B0D0B] text-[8px] font-extrabold uppercase tracking-[0.2em]">
                  EST. 2006
                </span>
              </div>
            </button>
          </div>

          {/* MIDDLE ROW: 4 Neatly Aligned Information Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-8 border-b border-white/15 text-xs">
            {/* Column 1: EXPLORE (3 cols) */}
            <div className="footer-col-reveal lg:col-span-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-white/70 mb-3">
                EXPLORE
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-semibold text-white/95">
                <button
                  type="button"
                  onClick={() => scrollToSection('menu-book')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Food menu
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('events')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Offers
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('drinks')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Drinks
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('dining-gallery')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Kitchen
                </button>
              </div>
            </div>

            {/* Column 2: RESERVATIONS (3 cols) */}
            <div className="footer-col-reveal lg:col-span-3">
              <h3 className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-white/70 mb-3">
                RESERVATIONS
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-semibold text-white/95">
                <button
                  type="button"
                  onClick={() => scrollToSection('book-table')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Book a table
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('dining-gallery')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Photo credits
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('set-table')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Book in 3D view
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('hero')}
                  className="text-left hover:text-[#FFC928] transition-colors cursor-pointer"
                >
                  Signature dishes
                </button>
              </div>
            </div>

            {/* Column 3: CONTACT & FIND US (4 cols) */}
            <div className="footer-col-reveal lg:col-span-4">
              <h3 className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-white/70 mb-3">
                CONTACT &amp; HOSPITALITY
              </h3>
              <div className="space-y-2 text-white/95 font-medium">
                <p className="inline-flex items-center gap-2 font-bold text-[#FFC928]">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span data-testid="footer-contact-name">Thuyavan</span>
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-x-4 gap-y-1.5 text-xs font-bold text-white">
                  <a
                    href="mailto:thuyavan85@gmail.com"
                    data-testid="footer-contact-email"
                    className="inline-flex items-center gap-1.5 hover:text-[#FFC928] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>thuyavan85@gmail.com</span>
                  </a>
                  <a
                    href="tel:+918072261386"
                    data-testid="footer-contact-phone"
                    className="inline-flex items-center gap-1.5 hover:text-[#FFC928] transition-colors tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#FFC928]" />
                    <span>+91 8072261386</span>
                  </a>
                </div>
                <div className="pt-1 flex items-center gap-3 text-[11px] text-white/80">
                  <span>Beach Road, Seafront Promenade</span>
                  <span>·</span>
                  <a
                    href="#hero"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('hero');
                    }}
                    className="inline-flex items-center gap-0.5 text-white hover:text-[#FFC928] transition-colors font-bold"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Column 4: OPENING HOURS (2 cols) */}
            <div className="footer-col-reveal lg:col-span-2 flex flex-col justify-end space-y-1 text-[11px] text-white/85 font-medium">
              <p>Mon · Closed</p>
              <p>Tue – Thu · 5:30 PM – 1 AM</p>
              <p>Fri – Sat · 5:30 PM – 2 AM</p>
              <p>Sun · 5 PM – 1 AM</p>
            </div>
          </div>

          {/* BOTTOM MINIMAL COPYRIGHT & DEVELOPER CREDIT ROW */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-semibold text-white/85">
            <span data-testid="footer-copyright">
              © {currentYear} The Wok — Est. 2006. All Rights Reserved.
            </span>
            <span
              data-testid="footer-developer-credit"
              className="text-[#FFC928] font-bold tracking-wide"
            >
              Designed &amp; Developed by Thuyavan
            </span>
          </div>
        </div>
      </div>

      {/* Narrow Animated Restaurant-Themed Typography Strip Beneath the Footer Card */}
      <MarqueeStrip
        phrases={[
          'LIVE WOK STATION EVERY EVENING',
          'DIM SUM BRUNCH · SATURDAY & SUNDAY',
          'SUNSET TABLES OPEN FROM 5:45 PM',
          'PRIVATE BEACH CABANAS FOR CELEBRATIONS',
          'TEA PAIRING MENU NOW POURING',
        ]}
      />
    </footer>
  );
};
