import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  activeSection?: string;
  splashComplete?: boolean;
  shouldAnimateEntrance?: boolean;
}

const NAV_LINKS = [
  { label: 'HOME', href: '#hero' },
  { label: 'EXPERIENCE', href: '#set-table' },
  { label: 'MENU', href: '#menu-book' },
  { label: 'KITCHEN', href: '#dining-gallery' },
  { label: 'DRINKS', href: '#drinks' },
];

export const Header: React.FC<HeaderProps> = ({
  splashComplete = true,
  shouldAnimateEntrance = false,
}) => {
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const sectionIds = [
      'hero',
      'set-table',
      'dining-gallery',
      'menu-book',
      'book-table',
      'drinks',
      'events',
      'fire-steam',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection((prev) =>
              prev === entry.target.id ? prev : entry.target.id
            );
          }
        }
      },
      { threshold: 0.25 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!splashComplete || !shouldAnimateEntrance || hasAnimatedRef.current) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !headerRef.current) return;

    hasAnimatedRef.current = true;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-header-reveal]',
        { y: -18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, headerRef);

    return () => ctx.revert();
  }, [splashComplete, shouldAnimateEntrance]);

  return (
    <header
      ref={headerRef}
      className="wok-site-header sticky top-0 z-40 w-full bg-[#5E061E]/95 backdrop-blur-sm border-b border-[#F5E7CD]/12 transition-colors"
    >
      <div className="wok-header-bar max-w-[1520px] mx-auto flex items-center justify-between gap-6 px-4 sm:px-8 lg:px-14 h-16">
        {/* Zone 1: Brand Wordmark matching video top-left */}
        <a
          data-header-reveal
          href="#hero"
          className="wok-wordmark font-anton text-2xl md:text-[25px] tracking-[0.06em] text-[#FFFFFF] uppercase whitespace-nowrap shrink-0 flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#FFC928]"
        >
          <span>THE W</span>
          <span className="inline-block w-4 h-4 rounded-full bg-gradient-to-br from-[#FFC928] to-[#C20A48] border-2 border-white -mx-1" />
          <span>K</span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          data-header-reveal
          aria-label="Primary Navigation"
          className="wok-desktop-nav hidden md:flex items-center gap-7 px-6 py-1.5 rounded-full bg-[#1B0D0B]/35 border border-[#F5E7CD]/15 text-[11px] font-dmsans font-bold uppercase tracking-[0.16em] text-[#F5E7CD]/90"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.replace('#', '');
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-0.5 whitespace-nowrap shrink-0 transition-colors hover:text-[#FFC928] ${
                  isActive ? 'text-[#FFC928]' : ''
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div data-header-reveal className="flex items-center gap-3 shrink-0">
          <a
            href="#book-table"
            className="wok-book-link px-4 sm:px-5 py-2 rounded-full bg-[#FFC928] text-[#1B0D0B] font-dmsans font-bold text-[11px] uppercase tracking-[0.12em] hover:bg-[#F5E7CD] transition-colors whitespace-nowrap shrink-0 shadow-md"
          >
            BOOK A TABLE
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            className="wok-mobile-toggle md:hidden flex items-center justify-center w-10 h-10 rounded-full border border-[#F5E7CD]/25 text-[#F5E7CD] hover:border-[#FFC928] hover:text-[#FFC928] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Touch Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="wok-mobile-drawer md:hidden bg-[#1B0D0B] border-b border-[#F5E7CD]/20 px-6 py-6">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 font-barlow font-extrabold text-2xl uppercase tracking-[0.08em] text-[#F5E7CD] hover:text-[#FFC928] border-b border-[#F5E7CD]/10 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#events"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 font-barlow font-extrabold text-2xl uppercase tracking-[0.08em] text-[#F5E7CD] hover:text-[#FFC928] border-b border-[#F5E7CD]/10 transition-colors"
            >
              NIGHT MOODS
            </a>
            <a
              href="#fire-steam"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 font-barlow font-extrabold text-2xl uppercase tracking-[0.08em] text-[#F5E7CD] hover:text-[#FFC928] transition-colors"
            >
              FIRE &amp; STEAM
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
