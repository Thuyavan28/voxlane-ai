import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Utensils } from 'lucide-react';
import { FlyingPlateEvent, useWokStore } from '../store/useWokStore';
import { calculateTableSummary, formatINR } from '../utils/wokLogic';

gsap.registerPlugin(MotionPathPlugin);

interface SingleFlyingPlateProps {
  flight: FlyingPlateEvent;
  onFinish: (id: string) => void;
}

const SingleFlyingPlate: React.FC<SingleFlyingPlateProps> = ({
  flight,
  onFinish,
}) => {
  const plateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = plateRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onFinish(flight.id);
      return;
    }

    // Locate the circular wooden table surface (or fallback to #virtual-wooden-table / mini floating pill)
    const tableSurfaceEl =
      document.getElementById('virtual-wooden-table-surface') ||
      document.getElementById('virtual-wooden-table');
    const miniEl = document.getElementById('floating-table-indicator');
    const placedPlateEl = document.querySelector(
      `[data-testid="placed-table-plate-${flight.dishId}"]`
    ) as HTMLElement | null;

    let targetX = window.innerWidth * 0.25;
    let targetY = window.innerHeight * 0.55;
    let landingOnTable = false;

    if (tableSurfaceEl) {
      const rect = tableSurfaceEl.getBoundingClientRect();
      const isTableInViewport =
        rect.bottom > 40 &&
        rect.top < window.innerHeight - 40 &&
        rect.width > 0;

      if (isTableInViewport) {
        landingOnTable = true;
        // The table pauses its orbit during flights. Measure the actual rotated
        // plate instead of aiming at its original, unrotated placement slot.
        const plateRect = placedPlateEl?.getBoundingClientRect();
        targetX = plateRect
          ? plateRect.left + plateRect.width / 2
          : rect.left + (rect.width * flight.targetXPercent) / 100;
        targetY = plateRect
          ? plateRect.top + plateRect.height / 2
          : rect.top + (rect.height * flight.targetYPercent) / 100;
      } else if (miniEl) {
        const miniRect = miniEl.getBoundingClientRect();
        targetX = miniRect.left + miniRect.width / 2;
        targetY = miniRect.top + miniRect.height / 2;
      }
    } else if (miniEl) {
      const miniRect = miniEl.getBoundingClientRect();
      targetX = miniRect.left + miniRect.width / 2;
      targetY = miniRect.top + miniRect.height / 2;
    }

    const startX = flight.startX;
    const startY = flight.startY;

    // Elevated curved midpoint for an authentic arc trajectory onto the wooden table
    const dx = targetX - startX;
    const midX = startX + dx * 0.48;
    const arcLift = Math.min(165, Math.max(85, Math.abs(dx) * 0.28));
    const midY = Math.min(startY, targetY) - arcLift;

    // Temporarily soften the newly placed plate while its flying duplicate is in the air
    const landingTween = landingOnTable && placedPlateEl
      ? gsap.fromTo(
        placedPlateEl,
        { scale: 0.72, opacity: 0.35 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.26,
          delay: 0.45,
          ease: 'back.out(2)',
          clearProps: 'opacity,transform',
          overwrite: 'auto',
        }
      )
      : null;

    gsap.set(el, {
      x: startX,
      y: startY,
      scale: 0.92,
      rotation: -12,
      opacity: 1,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        if (landingOnTable && placedPlateEl) {
          const badgeEl = placedPlateEl.querySelector('[data-plate-qty-badge]');
          if (badgeEl) {
            gsap.fromTo(
              badgeEl,
              { scale: 1.45 },
              { scale: 1, duration: 0.34, ease: 'back.out(2.2)' }
            );
          }
        } else if (miniEl) {
          gsap.fromTo(
            miniEl,
            { scale: 1.06 },
            { scale: 1, duration: 0.36, ease: 'back.out(2)' }
          );
        }
        onFinish(flight.id);
      },
    });

    tl.to(
      el,
      {
        duration: 0.66,
        ease: 'power2.inOut',
        motionPath: {
          path: [
            { x: startX, y: startY },
            { x: midX, y: midY },
            { x: targetX, y: targetY },
          ],
          curviness: 1.3,
        },
        rotation: 160,
      },
      0
    )
      .to(
        el,
        {
          scale: 1.24,
          duration: 0.32,
          ease: 'power2.out',
        },
        0
      )
      .to(
        el,
        {
          scale: landingOnTable ? 1.02 : 0.45,
          duration: 0.34,
          ease: 'power2.inOut',
        },
        0.32
      )
      .to(
        el,
        {
          opacity: 0,
          scale: landingOnTable ? 0.92 : 0.3,
          duration: 0.12,
          ease: 'power2.in',
        },
        0.62
      );

    return () => {
      tl.kill();
      const landingWasIncomplete = landingTween && landingTween.totalProgress() < 1;
      landingTween?.kill();
      if (placedPlateEl && landingWasIncomplete) {
        gsap.set(placedPlateEl, { clearProps: 'opacity,transform' });
      }
    };
  }, [flight, onFinish]);

  return (
    <div
      ref={plateRef}
      data-testid="flying-plate-clone"
      style={{
        width: `${flight.startWidth}px`,
        height: `${flight.startHeight}px`,
        opacity: 0,
      }}
      className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 z-[90] pointer-events-none rounded-full p-1 bg-[#FFFCF7] border-[2.5px] border-[#FFC928] shadow-[0_22px_48px_rgba(20,7,5,0.62)] will-change-transform"
    >
      <img
        src={flight.image}
        alt={flight.name}
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  );
};

export const FlyingPlateOverlay: React.FC = () => {
  const {
    flyingPlates,
    completeDishFlight,
    tableItems,
    setCheckoutOpen,
  } = useWokStore();

  const summary = calculateTableSummary(tableItems);

  const scrollToTable = () => {
    const el = document.getElementById('set-table');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Active Flying Plate Duplicates */}
      {flyingPlates.map((flight) => (
        <SingleFlyingPlate
          key={flight.id}
          flight={flight}
          onFinish={completeDishFlight}
        />
      ))}

      {/* Floating Mini-Table Indicator Pill (Bottom-Right) for instant visual feedback & one-click access to table/checkout */}
      {summary.totalItems > 0 && (
        <div
          id="floating-table-indicator"
          data-testid="floating-table-indicator"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-[#1B0D0B]/95 text-[#FFFCF7] border border-[#FFC928]/45 pl-2.5 pr-3.5 py-2 shadow-[0_18px_42px_rgba(16,6,4,0.55)] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={scrollToTable}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="Jump to Virtual Dining Table"
          >
            {/* Mini circular wooden table icon with stacked dish thumbnails */}
            <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[#C89D6C] to-[#6E3B22] border-2 border-[#FFC928] flex items-center justify-center overflow-hidden shadow-inner">
              {tableItems[tableItems.length - 1]?.image ? (
                <img
                  src={tableItems[tableItems.length - 1].image}
                  alt=""
                  className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform"
                />
              ) : (
                <Utensils className="w-4 h-4 text-[#FFFCF7]" />
              )}
              <span className="absolute -bottom-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#A50036] text-[9px] font-extrabold text-white flex items-center justify-center">
                {summary.totalItems}
              </span>
            </div>

            <div className="text-left">
              <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#FFC928] leading-none">
                YOUR TABLE · {summary.distinctDishes} PLATES
              </span>
              <span className="block font-display-anton text-base text-white tracking-wide tabular-nums leading-tight mt-0.5">
                {formatINR(summary.total)}
              </span>
            </div>
          </button>

          <button
            type="button"
            data-testid="floating-checkout-trigger"
            onClick={() => setCheckoutOpen(true)}
            className="ml-1 px-3 py-1.5 rounded-full bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-[11px] font-extrabold uppercase tracking-[0.14em] transition-transform active:scale-95 cursor-pointer"
          >
            PAY QR
          </button>
        </div>
      )}
    </>
  );
};
