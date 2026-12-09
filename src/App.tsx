/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplashScreen } from './components/SplashScreen';
import { PlatterIntro } from './components/PlatterIntro';
import { Header } from './components/Header';
import { CircularHero } from './components/CircularHero';
import { MarqueeStrip } from './components/MarqueeStrip';
import { SetYourOwnTable } from './components/SetYourOwnTable';
import { CinematicFoodSection } from './components/CinematicFoodSection';
import { DiningGallery } from './components/DiningGallery';
import { MenuBookSection } from './components/MenuBookSection';
import { BookATableSection } from './components/BookATableSection';
import { HorizontalDrinksSection } from './components/HorizontalDrinksSection';
import { PromotionalAndEventsSection } from './components/PromotionalAndEventsSection';
import { FireAndSteamSection } from './components/FireAndSteamSection';
import { Footer } from './components/Footer';
import { FlyingPlateOverlay } from './components/FlyingPlateOverlay';
import { CheckoutModal } from './components/CheckoutModal';
import { DemoPaymentPage } from './components/DemoPaymentPage';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [splashComplete, setSplashComplete] = useState(false);
  const [homeReady, setHomeReady] = useState(false);
  const [shouldAnimateEntrance, setShouldAnimateEntrance] = useState(false);
  const [paySessionId, setPaySessionId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('paySession');
  });

  const handleSplashComplete = useCallback((didAnimate: boolean) => {
    setShouldAnimateEntrance(didAnimate);
    setSplashComplete(true);
    if (!didAnimate) setHomeReady(true);
  }, []);

  const handlePlatterComplete = useCallback(() => setHomeReady(true), []);

  const handleReturnFromPaymentPage = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('paySession');
    window.history.replaceState({}, '', url.toString());
    setPaySessionId(null);
  }, []);

  // Synchronize Lenis smooth scrolling with GSAP ScrollTrigger
  useEffect(() => {
    if (paySessionId || !homeReady) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, [paySessionId, homeReady]);

  // Keep the page still while the intro covers it, including on reload mid-page.
  useEffect(() => {
    if (paySessionId || homeReady) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [paySessionId, homeReady]);

  // Asynchronously pre-decode all images during idle time so first scroll never stalls on JPEG decode
  useEffect(() => {
    if (!splashComplete || paySessionId) return;
    const timer = window.setTimeout(() => {
      const images = Array.from(document.querySelectorAll('img'));
      images.forEach((img) => {
        img.decoding = 'async';
        if (img.loading === 'lazy') {
          img.loading = 'eager';
        }
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    }, 150);

    return () => window.clearTimeout(timer);
  }, [splashComplete, paySessionId]);

  if (paySessionId) {
    return (
      <DemoPaymentPage
        sessionId={paySessionId}
        onReturnToWebsite={handleReturnFromPaymentPage}
      />
    );
  }

  return (
    <div
      data-state={homeReady ? 'ready' : splashComplete ? 'platter-intro' : 'splash'}
      className="min-h-screen w-full bg-[#1B0D0B] text-[#211A17] overflow-x-hidden"
    >
      <SplashScreen onComplete={handleSplashComplete} />
      {!homeReady && <PlatterIntro active={splashComplete} onComplete={handlePlatterComplete} />}

      <div inert={!homeReady}>
        <Header
          splashComplete={homeReady}
          shouldAnimateEntrance={shouldAnimateEntrance}
        />

        <FlyingPlateOverlay />
        <CheckoutModal />

        <main>
          {/* 1. Circular Animated Food Hero */}
          <CircularHero
            splashComplete={homeReady}
            shouldAnimateEntrance={false}
          />

          {/* 2. Narrow Burgundy Marquee Strip */}
          <MarqueeStrip />

          {/* 3. Set Your Own Table — Virtual Dining Table Builder */}
          <SetYourOwnTable />

          {/* 4. Cinematic Featured Wok Cooking Showcase & Overlapping Cream Cards */}
          <CinematicFoodSection />

          {/* 5. Dining at The WOK — Expandable Photographic Gallery */}
          <DiningGallery />

          {/* 6. Marquee Divider */}
          <MarqueeStrip
            variant="espresso"
            phrases={[
              'SEVEN CHAPTERS OF CULINARY CRAFT',
              'OPEN THE PHYSICAL MENU LEDGER',
              '48-HOUR JUJUBE WOOD PEKING DUCK',
              '18-FOLD TRUFFLE XIAO LONG BAO',
              'ROYAL DUM BIRYANIS & TANDOOR SIGNATURES',
            ]}
          />

          {/* 7. Interactive Physical Menu Book (3D Perspective Page Turns) */}
          <MenuBookSection />

          {/* 8. Book a Table — Burgundy Reservation System */}
          <BookATableSection />

          {/* 9. Horizontal Drinks Experience — Oversized Editorial Statements & Numbered Cards */}
          <HorizontalDrinksSection />

          {/* 10. Promotional Dim Sum Brunch Banner & Every Night Has a Mood Lifestyle Cards */}
          <PromotionalAndEventsSection />

          {/* 11. Fire & Steam Interactive Split-Screen Comparison */}
          <FireAndSteamSection />
        </main>

        {/* 12. Editorial Burgundy Footer */}
        <Footer />
      </div>
    </div>
  );
}
