import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { HERO_DISHES, TABLE_MENU_DISHES } from '../data/wokData';
import { useWokStore } from '../store/useWokStore';
import { formatINR } from '../utils/wokLogic';
import { ResilientImage } from './ResilientImage';
import './MobileSignatureHero.css';

const MOBILE_DESCRIPTIONS: Record<string, string> = {
  'truffle-xlb': 'Hand-pleated soup dumplings, rich 12-hour pork broth and fragrant black truffle. Steamed to order.',
  'red-oil-wontons': 'Silky pork and prawn wontons in our house Sichuan chili oil, with garlic and toasted sesame.',
  'kung-pao-prawns': 'Tiger prawns tossed at full flame with dried chillies, roasted cashews and numbing Sichuan pepper.',
  'dan-dan-noodles': 'Springy noodles, roasted sesame sauce, chili oil and pork ragu. Finished with crushed peanuts.',
  'cantonese-roast-duck': 'Crisp, lacquered duck roasted over fragrant fruitwood, with five-spice glaze and warm pancakes.',
  'prawn-har-gow': 'Delicate crystal dumplings filled with sweet wild prawns. Hand-folded and steamed in bamboo.',
  'char-siu-pork-belly': 'Slow-roasted pork belly with a glossy Cantonese glaze, smoky edges and a tender, juicy centre.',
  'black-pepper-chicken': 'Wok-seared chicken with cracked black pepper, fresh aromatics and the unmistakable breath of the wok.',
};

const FLAVOURS = ['heat', 'umami', 'sweet', 'tang', 'smoke'] as const;

export const MobileSignatureHero: React.FC<{ splashComplete: boolean }> = ({ splashComplete }) => {
  const activeIndex = useWokStore((state) => state.activeHeroIndex);
  const setActiveIndex = useWokStore((state) => state.setActiveHeroIndex);
  const dish = HERO_DISHES[activeIndex] || HERO_DISHES[0];
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState('');
  const sectionRef = useRef<HTMLElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const exitRef = useRef<gsap.core.Timeline | null>(null);
  const changingRef = useRef(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeStart = useRef<{ x: number; y: number; id: number } | null>(null);
  const directionRef = useRef(1);

  useLayoutEffect(() => {
    if (!splashComplete) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.timeline({ onComplete: () => { changingRef.current = false; } })
          .fromTo('[data-mobile-heading]', { yPercent: 110, opacity: 1 }, { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.07, ease: 'power3.out' }, 0)
          .fromTo('[data-mobile-copy]', { opacity: 0, y: 7 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, clearProps: 'transform,opacity' }, 0.1)
          .fromTo(plateRef.current, { xPercent: directionRef.current * 24, rotation: directionRef.current * -24, scale: 0.88, opacity: 0 }, { xPercent: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.06)
          .fromTo('[data-mobile-ingredient]', { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.055, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.28);
      }, sectionRef);
      return () => ctx.revert();
    });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) changingRef.current = false;
    return () => media.revert();
  }, [activeIndex, splashComplete]);

  useEffect(() => {
    // Decode both neighbours before the next swipe, including the wraparound dishes.
    for (const offset of [-1, 1]) {
      const next = HERO_DISHES[(activeIndex + offset + HERO_DISHES.length) % HERO_DISHES.length];
      for (const src of [next.image, ...next.ingredients.map(item => item.cutoutImage)]) {
        const image = new Image();
        image.src = src;
        void image.decode().catch(() => {});
      }
    }
  }, [activeIndex]);

  useEffect(() => {
    if (!splashComplete || !sectionRef.current) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const spin = gsap.to(spinRef.current, { rotation: 360, duration: 90, repeat: -1, ease: 'none', paused: true });
      let inView = false;
      const syncPlayback = () => spin.paused(!inView || document.hidden);
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      }, { threshold: 0.05 });
      observer.observe(sectionRef.current!);
      document.addEventListener('visibilitychange', syncPlayback);
      return () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncPlayback);
        spin.revert();
      };
    });
    return () => media.revert();
  }, [splashComplete]);

  useEffect(() => () => {
    exitRef.current?.kill();
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
  }, []);

  const changeDish = (step: number) => {
    if (changingRef.current) return;
    changingRef.current = true;
    directionRef.current = step;
    const commit = () => {
      setQuantity(1);
      setFeedback('');
      setActiveIndex(activeIndex + step);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      commit();
      return;
    }
    const elements = sectionRef.current?.querySelectorAll('[data-mobile-heading], [data-mobile-copy], [data-mobile-ingredient]');
    exitRef.current = gsap.timeline({ onComplete: commit })
      .to(elements || [], { opacity: 0, duration: 0.15 }, 0)
      .to(plateRef.current, { xPercent: -step * 24, opacity: 0, scale: 0.92, rotation: step * 16, duration: 0.2, ease: 'power2.in' }, 0);
  };

  const orderDish = () => {
    const store = useWokStore.getState();
    const item = TABLE_MENU_DISHES.find((entry) => entry.id === dish.id);
    if (!item) return;
    const existing = store.tableItems.find((entry) => entry.dishId === dish.id)?.quantity || 0;
    if (existing + quantity > 12) {
      setFeedback('Maximum 12 portions per dish. Adjust your table below.');
      return;
    }
    const rect = plateRef.current?.getBoundingClientRect();
    const result = store.addDishToTable(item, rect);
    if (!result.ok) {
      setFeedback(result.reason || 'Please adjust your table before adding this dish.');
      return;
    }
    if (quantity > 1) store.updateDishQuantity(item.id, quantity - 1);
    setFeedback('Added to your table');
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(''), 2000);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="mobile-signature-hero"
      aria-label="Featured Culinary Dishes Carousel"
      aria-roledescription="carousel"
      aria-describedby="mobile-dish-swipe-hint"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) {
          swipeStart.current = null;
          return;
        }
        if ((event.target as Element).closest('button, a, input, select, textarea')) return;
        swipeStart.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = swipeStart.current;
        if (!start || start.id !== event.pointerId) return;
        // Once the gesture is vertical, leave it entirely to native scrolling.
        if (Math.abs(event.clientY - start.y) > 16 && Math.abs(event.clientY - start.y) > Math.abs(event.clientX - start.x)) swipeStart.current = null;
      }}
      onPointerUp={(event) => {
        const start = swipeStart.current;
        swipeStart.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) changeDish(dx < 0 ? 1 : -1);
      }}
      onPointerCancel={() => { swipeStart.current = null; }}
      onLostPointerCapture={() => { swipeStart.current = null; }}
      onDragStart={(event) => event.preventDefault()}
      style={{ '--dish-colour': dish.bgColor, '--plate-colour': dish.ringColor } as React.CSSProperties}
    >
      <div className="mobile-hero-copy">
        <div className="mobile-hero-topline">
          <p className="mobile-hero-kicker">SIGNATURE DISHES <span>· {dish.categoryKicker}</span></p>
          <nav className="mobile-dish-navigation" aria-label="Featured dish navigation">
            <button type="button" onClick={() => changeDish(-1)} aria-label="Previous featured dish"><ArrowLeft size={16} /></button>
            <span aria-label={`Dish ${activeIndex + 1} of ${HERO_DISHES.length}`}>{dish.indexLabel}<i> / 08</i></span>
            <button type="button" onClick={() => changeDish(1)} aria-label="Next featured dish"><ArrowRight size={16} /></button>
          </nav>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h1 className="mobile-hero-title">
            <span className="mobile-heading-mask"><span data-mobile-heading>{dish.titleWhite}</span></span>
            <span className="mobile-heading-mask"><span data-mobile-heading>{dish.titleYellow}</span></span>
          </h1>
          <p data-mobile-copy className="mobile-hero-description">{MOBILE_DESCRIPTIONS[dish.id] || dish.description}</p>
          <p data-mobile-copy className="mobile-hero-tagline">{dish.flavorProfile.tagline}</p>
          <div data-mobile-copy className="mobile-flavours" aria-label="Flavour profile">
            {FLAVOURS.map((flavour) => (
              <div key={flavour} aria-label={`${flavour}: ${dish.flavorProfile[flavour]} out of 5`}>
                <span>{flavour}</span>
                <div className="mobile-flavour-bars" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((level) => <i key={level} data-filled={level <= dish.flavorProfile[flavour]} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mobile-hero-order">
          <span className="mobile-hero-price" aria-label={`${formatINR(dish.price)} per portion`}>{formatINR(dish.price)}</span>
          <div className="mobile-hero-quantity" aria-label="Order quantity">
            <button type="button" aria-label="Decrease order quantity" disabled={quantity === 1} onClick={() => setQuantity((value) => value - 1)}><Minus size={13} /></button>
            <output aria-label="Portions">{quantity}</output>
            <button type="button" aria-label="Increase order quantity" disabled={quantity === 12} onClick={() => setQuantity((value) => value + 1)}><Plus size={13} /></button>
          </div>
          <button type="button" className="mobile-hero-order-button" onClick={orderDish}>
            {feedback === 'Added to your table' ? <><Check size={15} /> ADDED TO TABLE</> : <>ORDER TO YOUR TABLE <ArrowRight size={14} /></>}
          </button>
        </div>
        <div className="mobile-hero-table-link"><a href="#set-table">BUILD YOUR FEAST <ArrowRight size={12} /></a></div>
        <p role="status" className={feedback && feedback !== 'Added to your table' ? 'mobile-order-error' : 'sr-only'}>{feedback}</p>
      </div>

      <div className="mobile-ivory-surface">
        <div className="mobile-food-composition">
          <div
            className="mobile-featured-plate"
            ref={plateRef}
          >
            <div className="mobile-plate-spin" ref={spinRef}>
              <svg className="mobile-plate-border" viewBox="0 0 220 220" aria-hidden="true">
                <circle cx="110" cy="110" r="106" fill="#f6e7cc" stroke="var(--plate-colour)" strokeWidth="3" />
                <circle cx="110" cy="110" r="99" fill="none" stroke="var(--plate-colour)" strokeWidth="7" strokeDasharray="10 5" />
                <circle cx="110" cy="110" r="92" fill="none" stroke="var(--plate-colour)" strokeWidth="1.5" />
              </svg>
              <ResilientImage key={dish.id} src={dish.image} alt={`${dish.titleWhite} ${dish.titleYellow}`} className="mobile-plate-photo" />
            </div>
          </div>
          <p id="mobile-dish-swipe-hint" className="mobile-dish-swipe-hint"><ArrowLeft size={12} aria-hidden="true" /> SWIPE TO EXPLORE DISHES <ArrowRight size={12} aria-hidden="true" /></p>
          <ul className="mobile-ingredients" aria-label={`${dish.titleWhite} ${dish.titleYellow} ingredients`}>
            {dish.ingredients.map((ingredient) => (
              <li key={`${dish.id}-${ingredient.name}`} data-mobile-ingredient>
                <img src={ingredient.cutoutImage} alt="" width="72" height="56" decoding="async" style={{ rotate: `${ingredient.rotationDeg || 0}deg` }} />
                <span>{ingredient.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
