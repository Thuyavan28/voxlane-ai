import React, { useEffect, useRef, useState } from 'react';

interface MarqueeStripProps {
  phrases?: string[];
  variant?: 'burgundy' | 'espresso';
}

const DEFAULT_PHRASES = [
  'MASTERING THE BREATH OF THE WOK',
  'HAND-PLEATED TRUFFLE XIAO LONG BAO',
  '900°F CARBON STEEL WOK HEI',
  'CHENGDU RED OIL WONTONS',
  'SICHUAN PEPPERCORN & HIBISCUS ELIXIRS',
  'LATE NIGHT DIM SUM SALON',
];

export const MarqueeStrip: React.FC<MarqueeStripProps> = ({
  phrases = DEFAULT_PHRASES,
  variant = 'burgundy',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const bgClass =
    variant === 'burgundy'
      ? 'bg-[#65051F] border-y border-[#F5E7CD]/15 text-[#F5E7CD]'
      : 'bg-[#1B0D0B] border-y border-[#FFC928]/25 text-[#F5E7CD]';

  const repeated = [...phrases, ...phrases, ...phrases, ...phrases];

  return (
    <div
      ref={wrapRef}
      className={`w-full overflow-hidden py-2.5 select-none ${bgClass}`}
      aria-label="Restaurant Highlights Marquee"
    >
      <div
        style={{ animationPlayState: isVisible ? 'running' : 'paused' }}
        className="animate-wok-marquee flex items-center"
      >
        {repeated.map((phrase, idx) => (
          <div key={idx} className="flex items-center shrink-0">
            <span className="font-barlow font-bold uppercase tracking-[0.22em] text-xs md:text-[13px] px-5">
              {phrase}
            </span>
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-1.5 rotate-45 bg-[#FFC928]"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
