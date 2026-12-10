import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PaymentSuccessRevealProps {
  children: React.ReactNode;
  active?: boolean;
}

/** Draw one centered success mark before revealing the receipt. */
export function PaymentSuccessReveal({ children, active = true }: PaymentSuccessRevealProps) {
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<SVGSVGElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!active) {
      setReady(false);
      return;
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setReady(true);
      return;
    }
    let disposed = false;
    const finish = () => { if (!disposed) setReady(true); };
    // Never leave the confirmation hidden if the animation ticker stalls.
    const fallback = window.setTimeout(finish, 2200);
    const ctx = gsap.context(() => {
      const circle = circleRef.current;
      const check = checkRef.current;
      if (!circle || !check) { finish(); return; }
      const ringLength = circle.getTotalLength();
      const tickLength = check.getTotalLength();
      gsap.set(circle, { strokeDasharray: ringLength, strokeDashoffset: ringLength });
      gsap.set(check, { strokeDasharray: tickLength, strokeDashoffset: tickLength });
      gsap.timeline({ onComplete: () => { window.clearTimeout(fallback); finish(); } })
        .fromTo(iconRef.current, { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.5)', transformOrigin: '50% 50%' }, 0)
        .to(circle, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, 0.08)
        .to(check, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, 0.5)
        .to({}, { duration: 0.55 });
    }, rootRef);
    const handleMotionChange = () => { if (media.matches) { ctx.revert(); finish(); } };
    media.addEventListener('change', handleMotionChange);
    return () => {
      disposed = true;
      window.clearTimeout(fallback);
      media.removeEventListener('change', handleMotionChange);
      ctx.revert();
    };
  }, [active]);

  useLayoutEffect(() => {
    if (!active || !ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(detailsRef.current, { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,transform' });
    }, rootRef);
    return () => ctx.revert();
  }, [active, ready]);

  if (!active) return <>{children}</>;

  return (
    <div ref={rootRef} data-testid="payment-success-reveal" data-phase={ready ? 'confirmation' : 'checkmark'} className="w-full">
      <div className={ready ? 'flex flex-col items-center' : 'min-h-[340px] flex flex-col items-center justify-center gap-5'}>
        <div className={`relative isolate shrink-0 ${ready ? 'h-20 w-20 mb-4' : 'h-28 w-28'}`}>
          <div aria-hidden="true" className="absolute inset-2 -z-10 rounded-full bg-[#FFC928]/15 blur-xl" />
          <svg ref={iconRef} viewBox="0 0 100 100" aria-hidden="true" className="block h-full w-full text-[#FFC928]">
            <circle ref={circleRef} cx="50" cy="50" r="40" fill="rgba(255,201,40,0.08)" stroke="currentColor" strokeWidth="4" />
            <path ref={checkRef} d="M31 50 L44 63 L69 37" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {!ready && (
          <div role="status" className="text-center">
            <p className="font-display-condensed text-2xl font-extrabold uppercase tracking-wide text-[#FFC928]">Payment successful</p>
            <p className="mt-2 text-sm text-white/70">Your demo payment is confirmed.</p>
          </div>
        )}
      </div>
      {ready && <div ref={detailsRef} data-testid="payment-confirmation-details">{children}</div>}
    </div>
  );
}
