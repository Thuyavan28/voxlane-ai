import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface SplashScreenProps {
  onComplete: (didAnimate: boolean) => void;
}

const SPLASH_DURATION_SECONDS = 3.5;
const SPLASH_EXIT_SECONDS = 0.6;
const SPLASH_FAILSAFE_MS = 4000;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const theCharsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const wokCharsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const wokBowlPathRef = useRef<SVGPathElement>(null);
  const wokHandlePathRef = useRef<SVGPathElement>(null);
  const flameGroupRef = useRef<SVGGElement>(null);
  const steamGroupRef = useRef<SVGGElement>(null);
  const subLabelRef = useRef<HTMLDivElement>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Only explicit test URLs and the separate QR payment view bypass the intro.
    // Every normal page load gets the full splash, including repeat visits.
    if (
      params.get('autostart') === '1' ||
      params.get('paySession')
    ) {
      setDismissed(true);
      onComplete(false);
      return;
    }

    let completed = false;
    let timeline: gsap.core.Timeline | null = null;
    let reducedMotionTimer: number | undefined;
    let failSafe: number | undefined;
    const complete = () => {
      if (completed) return;
      completed = true;
      window.clearTimeout(failSafe);
      window.clearTimeout(reducedMotionTimer);
      timeline?.kill();
      setDismissed(true);
      onComplete(!prefersReducedMotion);
    };

    // Release the page even if an animation fails or its ticker stops advancing.
    failSafe = window.setTimeout(complete, SPLASH_FAILSAFE_MS);

    if (prefersReducedMotion) {
      // Keep the complete logo visible for the same duration without movement.
      reducedMotionTimer = window.setTimeout(
        complete,
        SPLASH_DURATION_SECONDS * 1000
      );
      return () => {
        completed = true;
        window.clearTimeout(failSafe);
        window.clearTimeout(reducedMotionTimer);
      };
    }

    const ctx = gsap.context(() => {
      // Reveal the emblem, hold the finished logo, then exit at 3.5 seconds.
      const tl = gsap.timeline({
        onComplete: complete,
      });
      timeline = tl;

      if (wokBowlPathRef.current && wokHandlePathRef.current) {
        gsap.set([wokBowlPathRef.current, wokHandlePathRef.current], {
          strokeDasharray: 280,
          strokeDashoffset: 280,
        });
      }

      const validTheChars = theCharsRef.current.filter(Boolean);
      const validWokChars = wokCharsRef.current.filter(Boolean);

      gsap.set(validTheChars, { yPercent: 110, opacity: 0 });
      gsap.set(validWokChars, { yPercent: 115, opacity: 0 });
      gsap.set(flameGroupRef.current, {
        opacity: 0,
        scale: 0.55,
        y: 16,
        transformOrigin: '50% 90%',
      });
      gsap.set(steamGroupRef.current, {
        opacity: 0,
        y: 12,
      });
      gsap.set(subLabelRef.current, { opacity: 0, y: 10 });

      // Phase 1 (0.0s - 0.8s): Masked letter-by-letter "THE" reveal + draw curved wok stroke
      tl.to(
        validTheChars,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
        },
        0.1
      )
        .to(
          [wokBowlPathRef.current, wokHandlePathRef.current],
          {
            strokeDashoffset: 0,
            duration: 0.68,
            ease: 'power2.inOut',
            stagger: 0.1,
          },
          0.16
        )
        // Phase 2 (0.7s - 1.5s): Ignite rising flame + subtle rising steam wisps + masked letter-by-letter "WOK" reveal
        .to(
          flameGroupRef.current,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.52,
            ease: 'power3.out',
          },
          0.68
        )
        .to(
          steamGroupRef.current,
          {
            opacity: 0.65,
            y: -10,
            duration: 1.1,
            ease: 'sine.out',
          },
          0.72
        )
        .to(
          validWokChars,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.52,
            stagger: 0.08,
            ease: 'power3.out',
          },
          0.78
        )
        // Phase 3 (1.3s - 2.0s): Golden accent reveal of "CHINESE KITCHEN — EST. 2006"
        .to(
          subLabelRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
          },
          1.28
        )
        // Phase 4 (2.9s - 3.5s): Iris closes toward the top-left brand wordmark.
        // Start the homepage entrance only after the splash has fully finished.
        .to(
          containerRef.current,
          {
            clipPath: 'circle(0% at 12% 5%)',
            duration: SPLASH_EXIT_SECONDS,
            ease: 'expo.inOut',
          },
          SPLASH_DURATION_SECONDS - SPLASH_EXIT_SECONDS
        );
    }, containerRef);

    return () => {
      completed = true;
      window.clearTimeout(failSafe);
      window.clearTimeout(reducedMotionTimer);
      ctx.revert();
    };
  }, [onComplete]);

  if (dismissed) return null;

  return (
    <div
      ref={containerRef}
      data-testid="cinematic-splash-screen"
      style={{ clipPath: 'circle(150% at 50% 50%)' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#110504] py-10 px-6 overflow-hidden select-none"
      aria-label="THE WOK Intro Sequence"
    >
      {/* Deep Cinematic Black & Burgundy Lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(165, 0, 54, 0.38) 0%, rgba(102, 12, 24, 0.22) 38%, rgba(14, 5, 4, 0.98) 74%)',
        }}
      />

      {/* Controlled Golden Ember Particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '46%', top: '42%', size: 3.5, delay: '0s' },
          { left: '49%', top: '35%', size: 3, delay: '0.2s' },
          { left: '53%', top: '38%', size: 4, delay: '0.35s' },
          { left: '48%', top: '29%', size: 2.5, delay: '0.15s' },
          { left: '52%', top: '27%', size: 3, delay: '0.45s' },
        ].map((ember, idx) => (
          <span
            key={idx}
            style={{
              left: ember.left,
              top: ember.top,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              animationDelay: ember.delay,
            }}
            className="absolute rounded-full bg-[#FFC928] opacity-75 blur-[0.3px] motion-safe:animate-ping"
          />
        ))}
      </div>

      <div className="h-4" />

      {/* Center Animated Logo Lockup */}
      <div className="relative z-10 flex flex-col items-center">
        <div
          className="pointer-events-none absolute -top-10 w-56 h-56 rounded-full blur-3xl opacity-65"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 201, 40, 0.42) 0%, rgba(165, 0, 54, 0.25) 60%, transparent 100%)',
          }}
        />

        {/* Upper Lockup: Masked letter-by-letter "THE" + Tilted Curved Wok Pan with Fire & Steam */}
        <div className="relative flex items-end justify-center w-64 sm:w-72 h-28">
          <div className="inline-flex overflow-hidden mr-3 mb-2">
            {['T', 'H', 'E'].map((ch, idx) => (
              <span
                key={ch}
                ref={(el) => {
                  theCharsRef.current[idx] = el;
                }}
                className="inline-block font-anton uppercase text-2xl sm:text-3xl tracking-[0.06em] text-[#FFFFFF] leading-none"
              >
                {ch}
              </span>
            ))}
          </div>

          <svg
            viewBox="0 0 180 120"
            className="w-40 sm:w-44 h-28 overflow-visible"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Subtle Rising Steam Wisps */}
            <g ref={steamGroupRef} opacity="0.65">
              <path
                d="M52 24 C46 12, 58 2, 52 -10"
                stroke="#F5E7CD"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.45"
              />
              <path
                d="M74 18 C68 6, 80 -4, 74 -16"
                stroke="#FFC928"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.4"
              />
            </g>

            {/* Orange-Gold Flame Tongues Rising from Wok Bowl */}
            <g ref={flameGroupRef}>
              <path
                d="M68 6C74 22 92 32 86 52C82 65 70 72 64 72C54 72 44 62 46 46C48 30 62 20 68 6Z"
                fill="url(#splashFlameGrad)"
              />
              <path
                d="M46 28C50 38 60 44 56 58C54 66 47 69 43 67C37 64 35 54 39 43C41 36 44 32 46 28Z"
                fill="#FF9E2C"
                opacity="0.9"
              />
              <path
                d="M88 26C92 36 100 43 96 56C93 64 86 68 82 65C77 62 76 52 80 41C82 34 86 30 88 26Z"
                fill="#E03E1A"
                opacity="0.9"
              />
              <circle cx="58" cy="14" r="2.2" fill="#FFC928" />
              <circle cx="77" cy="10" r="1.8" fill="#FF7A18" />
            </g>

            {/* Curved Wok Bowl */}
            <path
              ref={wokBowlPathRef}
              d="M20 74C30 98 62 104 92 88C110 78 120 62 122 46"
              stroke="#FFFFFF"
              strokeWidth="6.5"
              strokeLinecap="round"
            />

            {/* Tilted Wok Handle */}
            <path
              ref={wokHandlePathRef}
              d="M120 48L152 24C157 20 163 24 159 30L132 52"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <defs>
              <linearGradient
                id="splashFlameGrad"
                x1="66"
                y1="6"
                x2="66"
                y2="72"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FFC928" />
                <stop offset="50%" stopColor="#FF6B1A" />
                <stop offset="100%" stopColor="#A50036" stopOpacity="0.2" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Lower Lockup: Masked letter-by-letter "W O K" */}
        <div className="flex items-center justify-center -mt-3 overflow-hidden py-1 select-none">
          <span
            ref={(el) => {
              wokCharsRef.current[0] = el;
            }}
            className="inline-block font-anton text-[68px] sm:text-[84px] text-[#FFFFFF] leading-none tracking-tight"
          >
            W
          </span>

          <span
            ref={(el) => {
              wokCharsRef.current[1] = el;
            }}
            className="relative inline-flex items-center justify-center w-14 h-14 sm:w-17 sm:h-17 mx-1 rounded-full bg-gradient-to-br from-[#FF7A18] via-[#C20A48] to-[#65051F] border-[5px] border-[#FFFFFF] shadow-lg"
          >
            <svg viewBox="0 0 40 40" className="w-8 h-8 sm:w-10 sm:h-10" fill="none">
              <path
                d="M20 6C12 10 10 20 16 26C21 31 29 27 28 19C27 14 21 13 18 17"
                stroke="#FFC928"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <span
            ref={(el) => {
              wokCharsRef.current[2] = el;
            }}
            className="inline-block font-anton text-[68px] sm:text-[84px] text-[#FFFFFF] leading-none tracking-tight"
          >
            K
          </span>
        </div>

        {/* "CHINESE KITCHEN — EST. 2006" Golden Accent Sub-label */}
        <div ref={subLabelRef} className="mt-3 flex flex-col items-center">
          <span className="font-barlow font-bold uppercase tracking-[0.34em] text-xs sm:text-sm text-[#FFC928]">
            CHINESE &amp; INDIAN KITCHEN
          </span>
          <div className="mt-2 flex items-center gap-3">
            <span className="w-10 h-[1px] bg-[#FFC928]/45" />
            <span className="font-dmsans text-[11px] font-bold uppercase tracking-[0.26em] text-[#FFC928]">
              EST. 2006
            </span>
            <span className="w-10 h-[1px] bg-[#FFC928]/45" />
          </div>
        </div>
      </div>

      {/* Bottom Status Text */}
      <div className="relative z-10 flex flex-col items-center gap-2">
        <p className="font-barlow font-bold uppercase tracking-[0.28em] text-[11px] text-[#F5E7CD]/60">
          FIRING UP THE WOK...
        </p>
      </div>
    </div>
  );
};
