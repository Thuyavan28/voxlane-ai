import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { HERO_DISHES } from '../data/wokData';

interface PlatterIntroProps {
  active: boolean;
  onComplete: () => void;
}

export function PlatterIntro({ active, onComplete }: PlatterIntroProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const platterRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!active) return;
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      onComplete();
    };
    const timer = window.setTimeout(finish, 3200);
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
        return;
      }
      gsap.timeline({ onComplete: finish })
        .fromTo(platterRef.current,
          { scale: 0.82, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0)
        .fromTo(orbitRef.current,
          { rotation: -55 },
          { rotation: 125, duration: 2.4, ease: 'none' }, 0)
        // Counter-rotation keeps the food upright as every plate circles the center.
        .fromTo('[data-loader-dish]',
          { rotation: 55 },
          { rotation: -125, duration: 2.4, ease: 'none' }, 0)
        .to(platterRef.current, { scale: 1.08, duration: 0.4, ease: 'power2.in' }, 2)
        .to(screenRef.current, { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 2);
    }, screenRef);
    return () => {
      completed = true;
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [active, onComplete]);

  return (
    <div ref={screenRef} data-testid="centered-platter-intro"
      className="fixed inset-0 z-[95] flex items-center justify-center overflow-hidden bg-[#65051F]"
      aria-label="Welcome to The Wok">
      <div ref={platterRef}
        className="relative rounded-full border-[16px] border-[#D9C29A] bg-[#F0E2C5] shadow-[0_25px_90px_rgba(0,0,0,0.35)]"
        style={{ width: 'min(78vw, 78dvh, 700px)', aspectRatio: '1', opacity: 0 }}>
        <div className="absolute inset-[6%] rounded-full border border-[#B78B60]/30" />
        <div className="absolute inset-[37%] rounded-full border border-[#B78B60]/40 flex flex-col items-center justify-center text-[#65051F]">
          <span className="font-anton text-[clamp(14px,3vw,28px)]">THE WOK</span>
          <span className="text-[9px] tracking-[0.2em] uppercase mt-1">Made to share</span>
        </div>
        <div ref={orbitRef} className="absolute inset-0 will-change-transform">
        {HERO_DISHES.map((dish, index) => {
          const angle = -Math.PI / 2 + index * 2 * Math.PI / HERO_DISHES.length;
          return (
            <div key={dish.id} className="absolute w-[22%] aspect-square rounded-full border-4 border-white bg-white shadow-xl overflow-hidden"
              style={{ left: `${50 + 34 * Math.cos(angle)}%`, top: `${50 + 34 * Math.sin(angle)}%`, transform: 'translate(-50%, -50%)' }}>
              <img data-loader-dish src={dish.image} alt={`${dish.titleWhite} ${dish.titleYellow}`} className="w-full h-full object-cover" />
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
